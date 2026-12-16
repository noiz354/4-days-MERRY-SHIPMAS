// Demo sessions: clone-per-click of the jury template (seed.ts) into an
// isolated trip per visitor. Route handlers map HTTP -> this module only.
import { and, asc, eq, inArray, lt, ne } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items, members, sessions, tripStops, trips } from "@/lib/server/db/schema";
import { DEMO_TRIP_ID, ensureDemoSeed } from "@/lib/server/db/seed";
import { env } from "@/lib/server/env";
import { errors } from "@/lib/server/errors";
import { newToken, uid } from "@/lib/server/services/trips";
import type { Member } from "@/lib/types";

/** Template/sessions share the seed family key; real trips use `family-<code>`. */
export const DEMO_FAMILY_KEY = "demo-family";
// shortcut: expired trips are swept only after a 7d grace so an expired
// token can still call POST /api/demo/reset; upgrade when a real TTL job exists.
const SWEEP_GRACE_MS = 7 * 24 * 3600_000;

export type DemoSessionResult = {
  tripId: string;
  code: string;
  token: string;
  member: Member;
  expiresAt: string;
};

function wireMember(row: typeof members.$inferSelect): Member {
  return {
    id: row.id, tripId: row.tripId, displayName: row.displayName, role: row.role,
    ageGroup: row.ageGroup, roleTag: row.roleTag, specialNeeds: row.specialNeeds,
  };
}

async function sweepExpiredDemoTrips(now: Date): Promise<void> {
  const stale = await db.select({ tripId: sessions.tripId }).from(sessions)
    .where(and(lt(sessions.expiresAt, now), ne(sessions.tripId, DEMO_TRIP_ID)));
  const tripIds = [...new Set(stale.map((s) => s.tripId))];
  if (!tripIds[0]) return;
  const old = await db.select({ id: trips.id }).from(trips)
    .where(and(eq(trips.familyKey, DEMO_FAMILY_KEY), lt(trips.createdAt, new Date(now.getTime() - SWEEP_GRACE_MS))));
  const doomed = old.map((t) => t.id).filter((id) => tripIds.includes(id));
  if (doomed[0]) await db.delete(trips).where(inArray(trips.id, doomed));
}

export async function startDemoSession(): Promise<DemoSessionResult> {
  await ensureDemoSeed();
  const now = new Date();
  await sweepExpiredDemoTrips(now);
  const [tpl] = await db.select().from(trips).where(eq(trips.id, DEMO_TRIP_ID)).limit(1);
  if (!tpl) throw errors.tripNotFound(DEMO_TRIP_ID);
  const [tplMembers, tplItems, tplStops] = await Promise.all([
    db.select().from(members).where(eq(members.tripId, DEMO_TRIP_ID)).orderBy(asc(members.createdAt)),
    db.select().from(items).where(eq(items.tripId, DEMO_TRIP_ID)),
    db.select().from(tripStops).where(eq(tripStops.tripId, DEMO_TRIP_ID)),
  ]);
  const hostOld = tplMembers.find((m) => m.id === "mem_demo_ayah") ?? tplMembers[0];
  if (!hostOld) throw errors.memberNotFound();

  let code = "";
  for (let attempt = 0; attempt < 20; attempt++) {
    code = String(Math.floor(Math.random() * 1e6)).padStart(6, "0");
    const clash = await db.select({ id: trips.id }).from(trips).where(eq(trips.code, code)).limit(1);
    if (!clash[0]) break;
  }
  if (!code) throw errors.conflict("CODE_EXHAUSTED", "Kode sesi demo habis, coba lagi.");

  const tripId = uid("trip");
  const token = newToken();
  const expiresAt = new Date(now.getTime() + env.DEMO_SESSION_TTL_HOURS * 3600_000);
  const memberIdOf = new Map(tplMembers.map((m) => [m.id, uid("mem")]));

  await db.transaction(async (tx) => {
    await tx.insert(trips).values({
      id: tripId, familyKey: DEMO_FAMILY_KEY, familyName: tpl.familyName, code,
      origin: tpl.origin, destination: tpl.destination,
      departureAt: tpl.departureAt, checkoutAt: tpl.checkoutAt,
      vehicleType: tpl.vehicleType, phase: tpl.phase, distanceKm: tpl.distanceKm,
      telegramConnected: tpl.telegramConnected, mibandEnabled: tpl.mibandEnabled,
      planGenerated: tpl.planGenerated, phaseHistory: tpl.phaseHistory, createdAt: now,
    });
    await tx.insert(members).values(tplMembers.map((m) => ({
      id: memberIdOf.get(m.id) as string, tripId, displayName: m.displayName, role: m.role,
      ageGroup: m.ageGroup, roleTag: m.roleTag, specialNeeds: m.specialNeeds, createdAt: now,
    })));
    if (tplItems[0]) {
      await tx.insert(items).values(tplItems.map((i) => ({
        id: uid("item"), tripId, assignedTo: memberIdOf.get(i.assignedTo) ?? (memberIdOf.get(hostOld.id) as string),
        name: i.name, category: i.category, storageZone: i.storageZone, offloadPolicy: i.offloadPolicy,
        isPerishable: i.isPerishable, priority: i.priority, iconKey: i.iconKey, quantity: i.quantity,
        status: i.status, locationNote: i.locationNote, remindCount: i.remindCount,
        isCoreMustHave: i.isCoreMustHave, fromPastTrip: i.fromPastTrip, updatedAt: now,
      })));
    }
    if (tplStops[0]) {
      await tx.insert(tripStops).values(tplStops.map((s) => ({
        id: uid("stop"), tripId, place: s.place, stopType: s.stopType,
        plannedDurationMin: s.plannedDurationMin, startedAt: s.startedAt,
        completedAt: s.completedAt, status: s.status, createdAt: now,
      })));
    }
    await tx.insert(sessions).values({
      token, tripId, memberId: memberIdOf.get(hostOld.id) as string, expiresAt,
    });
  });

  const [hostRow] = await db.select().from(members)
    .where(eq(members.id, memberIdOf.get(hostOld.id) as string)).limit(1);
  return {
    tripId, code, token,
    member: wireMember(hostRow as typeof members.$inferSelect),
    expiresAt: expiresAt.toISOString(),
  };
}

/** Expired tokens still resolve here on purpose: presenter recovery path. */
export async function resetDemoSession(token: string): Promise<DemoSessionResult> {
  if (!token) throw errors.noToken();
  const rows = await db
    .select({ tripId: sessions.tripId, familyKey: trips.familyKey })
    .from(sessions)
    .innerJoin(trips, eq(trips.id, sessions.tripId))
    .where(eq(sessions.token, token))
    .limit(1);
  const row = rows[0];
  if (!row || row.familyKey !== DEMO_FAMILY_KEY || row.tripId === DEMO_TRIP_ID) {
    throw errors.forbidden();
  }
  await db.delete(trips).where(eq(trips.id, row.tripId));
  return startDemoSession();
}
