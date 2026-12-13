import { and, asc, eq, exists, sql } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items, members, sessions, tripStops, trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { frame } from "@/lib/server/sse-hub";
import type { Item, Member, PhaseT, Stop, Trip, TripBundle, TripProgress } from "@/lib/types";

export type WireTrip = Omit<Trip, "departureAt" | "checkoutAt" | "createdAt" | "completedAt"> & {
  departureAt: string; checkoutAt: string; createdAt: string; completedAt?: string;
};

function wireTrip(row: typeof trips.$inferSelect): WireTrip {
  const base: WireTrip = {
    id: row.id, familyKey: row.familyKey, familyName: row.familyName, code: row.code,
    origin: row.origin, destination: row.destination,
    departureAt: row.departureAt.toISOString(), checkoutAt: row.checkoutAt.toISOString(),
    vehicleType: row.vehicleType, phase: row.phase as PhaseT, distanceKm: row.distanceKm,
    createdAt: row.createdAt.toISOString(),
    telegramConnected: row.telegramConnected, mibandEnabled: row.mibandEnabled,
  };
  if (row.completedAt) base.completedAt = row.completedAt.toISOString();
  return base;
}

function wireDate(d: Date | null): string | null { return d ? d.toISOString() : null; }

function wireItem(row: typeof items.$inferSelect): Item {
  return { ...row, updatedAt: row.updatedAt.toISOString() } as Item;
}

function wireStop(row: typeof tripStops.$inferSelect): Stop {
  return {
    id: row.id, tripId: row.tripId, place: row.place, stopType: row.stopType,
    plannedDurationMin: row.plannedDurationMin, startedAt: wireDate(row.startedAt),
    completedAt: wireDate(row.completedAt), status: row.status,
  };
}

export async function getTripBundle(tripId: string, meId: string, me: { id: string; displayName: string; role: string; ageGroup: Member["ageGroup"] }): Promise<TripBundle> {
  const [tripRows, memberRows, itemRows, stopRows] = await Promise.all([
    db.select().from(trips).where(eq(trips.id, tripId)).limit(1),
    db.select({
      id: members.id, tripId: members.tripId, displayName: members.displayName,
      role: members.role, ageGroup: members.ageGroup, roleTag: members.roleTag,
      specialNeeds: members.specialNeeds,
      joined: exists(db.select({ one: sql`1` }).from(sessions)
        .where(and(eq(sessions.tripId, members.tripId), eq(sessions.memberId, members.id)))),
    }).from(members).where(eq(members.tripId, tripId)).orderBy(asc(members.createdAt)),
    db.select().from(items).where(eq(items.tripId, tripId)),
    db.select().from(tripStops).where(eq(tripStops.tripId, tripId)).orderBy(asc(tripStops.startedAt)),
  ]);
  const tripRow = tripRows[0];
  if (!tripRow) throw errors.tripNotFound(tripId);
  const wireItems = itemRows.map(wireItem);
  const done = wireItems.filter((i) => i.status === "PACKED").length;
  const progress: TripProgress = {
    done, total: wireItems.length,
    percent: wireItems.length ? Math.round((done / wireItems.length) * 100) : 0,
  };
  void meId;
  return {
    trip: wireTrip(tripRow) as Trip,
    me,
    members: memberRows as Member[],
    items: wireItems,
    stops: stopRows.map(wireStop),
    progress,
  };
}

export function stopWireFrame(stop: Stop): string {
  return frame({ id: 0, event: "stop.created", data: { tripId: stop.tripId, stop } });
}
