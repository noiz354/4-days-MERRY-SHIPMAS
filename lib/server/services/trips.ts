// SOURCE: written new — trip lifecycle (create/join/phase/connect/dedupe) mengikuti semantik mock/server.mjs + DATABASE-SPEC; persistensi Postgres, nol kode adopt/* runtime.
import { randomBytes, randomUUID } from "node:crypto";
import { and, asc, eq, exists, sql } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items, members, sessions, tripStops, trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { emit } from "@/lib/server/sse-hub";
import type { AgeGroup, Item, Member, PhaseT, Place, Stop, Trip, TripBundle, TripProgress } from "@/lib/types";
import { PHASES } from "@/lib/types";

export const uid = (p: string) => `${p}_${randomUUID()}`;
export const newToken = () => randomBytes(24).toString("base64url");

const slugify = (s: string) => s.toLowerCase().replace(/^keluarga\s+/, "").replace(/[^a-z0-9]+/g, "");
const KNOWN: Record<string, [number, number]> = {
  jakarta: [-6.2088, 106.8456], lembang: [-6.8118, 107.6175], bandung: [-6.9175, 107.6191],
  garut: [-7.2279, 107.9087], bali: [-8.4095, 115.1889],
  restareakm57: [-6.7, 107.3], spbukm88: [-6.75, 107.4],
};
export function makePlace(input: unknown): Place {
  const obj = (input && typeof input === "object") ? input as Partial<Place> : null;
  const name = typeof input === "string" ? input.trim() : String(obj?.name ?? "").trim();
  const slug = slugify(name) || "unknown";
  const base = KNOWN[slug] ?? (() => { const s = [...slug].reduce((a, c) => a + c.charCodeAt(0), 0); return [-8 + (s % 300) / 100, 106 + (s % 400) / 100] as [number, number]; })();
  return { id: `plc_${slug}`, name, lat: Number.isFinite(obj?.lat) ? Number(obj?.lat) : base[0], lng: Number.isFinite(obj?.lng) ? Number(obj?.lng) : base[1] };
}
export const normName = slugify;

export type WireTrip = Omit<Trip, "departureAt" | "checkoutAt" | "createdAt" | "completedAt"> & {
  departureAt: string; checkoutAt: string; createdAt: string; completedAt?: string;
};

export function wireTrip(row: typeof trips.$inferSelect): WireTrip {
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

export function wireItem(row: typeof items.$inferSelect): Item {
  return { ...row, updatedAt: row.updatedAt.toISOString() } as Item;
}

export function wireStop(row: typeof tripStops.$inferSelect): Stop {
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

export type MemberInput = { displayName?: string; role?: string; ageGroup?: string; roleTag?: string; specialNeeds?: string[] };
export type CreateTripInput = {
  familyName?: string; member?: MemberInput; members?: MemberInput[];
  origin?: unknown; destination?: unknown; departureAt?: string; checkoutAt?: string;
  vehicleType?: string; distanceKm?: number; telegram?: boolean; snacks?: string[];
};

const SNACKS: Record<string, { name: string; isPerishable: boolean }> = {
  susu: { name: "Susu & MPASI", isPerishable: true },
  buah: { name: "Buah potong", isPerishable: true },
  snack_gurih: { name: "Snack gurih", isPerishable: false },
};

function wireMember(row: typeof members.$inferSelect): Member {
  return {
    id: row.id, tripId: row.tripId, displayName: row.displayName, role: row.role,
    ageGroup: row.ageGroup as AgeGroup, roleTag: row.roleTag, specialNeeds: row.specialNeeds,
  };
}

export async function createTrip(input: CreateTripInput) {
  const host = input.member ?? {};
  const missing = ["familyName", "origin", "destination", "departureAt", "checkoutAt", "vehicleType"]
    .filter((k) => !input[k as keyof CreateTripInput]);
  if (missing.length || !host.displayName || !host.role || !host.ageGroup) {
    throw errors.validation(`Field wajib hilang/ kosong: ${missing.join(", ")}.`);
  }
  const origin = makePlace(input.origin);
  const destination = makePlace(input.destination);
  if (!origin.name || !destination.name) throw errors.validation("origin dan destination wajib punya name.");
  const extras = Array.isArray(input.members) ? input.members : [];
  if (extras.length > 7) throw errors.validation("TOO_MANY_MEMBERS");
  for (const m of extras) {
    if (!m.displayName || !m.role || !m.ageGroup) throw errors.validation("Setiap anggota butuh displayName, role, dan ageGroup.");
  }
  let code = "";
  for (let attempt = 0; attempt < 20; attempt++) {
    code = String(Math.floor(Math.random() * 1e6)).padStart(6, "0");
    const clash = await db.select({ id: trips.id }).from(trips).where(eq(trips.code, code)).limit(1);
    if (!clash[0]) break;
  }
  const tripId = uid("trip");
  const hostId = uid("mem");
  const token = newToken();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.insert(trips).values({
      id: tripId, familyKey: `family-${code}`, familyName: String(input.familyName),
      code, origin, destination,
      departureAt: new Date(String(input.departureAt)), checkoutAt: new Date(String(input.checkoutAt)),
      vehicleType: String(input.vehicleType), phase: "DRAFT",
      distanceKm: Number(input.distanceKm) || 0, createdAt: now,
      telegramConnected: Boolean(input.telegram),
    });
    const hostRow = { id: hostId, tripId, displayName: String(host.displayName), role: String(host.role), ageGroup: host.ageGroup as AgeGroup, roleTag: String(host.roleTag || "DRIVER"), specialNeeds: [] as string[] };
    await tx.insert(members).values(hostRow);
    const extraRows = extras.map((m) => ({
      id: uid("mem"), tripId, displayName: String(m.displayName), role: String(m.role),
      ageGroup: m.ageGroup as AgeGroup, roleTag: String(m.roleTag || "PASSENGER"),
      specialNeeds: Array.isArray(m.specialNeeds) ? m.specialNeeds.map(String) : [],
    }));
    if (extraRows[0]) await tx.insert(members).values(extraRows);
    await tx.insert(sessions).values({ token, tripId, memberId: hostId });
    const snackKeys = (Array.isArray(input.snacks) ? input.snacks : []).filter((k) => SNACKS[String(k)]);
    if (snackKeys[0]) {
      await tx.insert(items).values(snackKeys.map((k) => {
        const s = SNACKS[String(k)] as { name: string; isPerishable: boolean };
        return {
          id: uid("item"), tripId, name: s.name, assignedTo: hostId, category: "SNACK_DRINK",
          storageZone: "CABIN" as const, offloadPolicy: "MUST_OFFLOAD" as const,
          isPerishable: s.isPerishable, iconKey: "snack", updatedAt: now,
        };
      }));
    }
  });
  const memberRows = await db.select().from(members).where(eq(members.tripId, tripId)).orderBy(asc(members.createdAt));
  const itemRows = await db.select().from(items).where(eq(items.tripId, tripId));
  return {
    tripId, code, token,
    member: wireMember(memberRows[0] as typeof members.$inferSelect),
    members: memberRows.map(wireMember),
    items: itemRows.map(wireItem),
  };
}

export async function getTripByCode(codeRaw: string) {
  const code = codeRaw.replace(/\D/g, "");
  const tripRows = await db.select().from(trips).where(eq(trips.code, code)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw errors.codeNotFound(codeRaw);
  const memberRows = await db.select().from(members).where(eq(members.tripId, trip.id)).orderBy(asc(members.createdAt));
  return {
    tripId: trip.id, code: trip.code, phase: trip.phase, origin: trip.origin, destination: trip.destination,
    members: memberRows.map((m) => ({ id: m.id, displayName: m.displayName, role: m.role, ageGroup: m.ageGroup })),
  };
}

const AGE_GROUPS = ["ADULT", "KID", "TODDLER", "SENIOR"] as const;

export async function joinTrip(codeRaw: string, body?: { memberId?: string; displayName?: string; role?: string; ageGroup?: string }) {
  if (!codeRaw) throw errors.validation("Field code wajib diisi.");
  const code = String(codeRaw).replace(/\D/g, "");
  const tripRows = await db.select().from(trips).where(eq(trips.code, code)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw errors.codeNotFound(codeRaw);
  let member: typeof members.$inferSelect | undefined;
  const memberId = body?.memberId ? String(body.memberId) : "";
  if (memberId) {
    const memberRows = await db.select().from(members).where(eq(members.id, memberId)).limit(1);
    member = memberRows[0];
    if (!member || member.tripId !== trip.id) throw errors.memberNotFound();
  } else {
    // Self-onboarding: a guest opening /join?join=<code> is not in the roster yet.
    const displayName = String(body?.displayName ?? "").trim();
    if (displayName.length < 2 || displayName.length > 40) throw errors.validation("Nama wajib 2–40 karakter.");
    const ageGroup = (AGE_GROUPS as readonly string[]).includes(String(body?.ageGroup)) ? (body!.ageGroup as AgeGroup) : "ADULT";
    const role = String(body?.role ?? "").trim() || "lainnya";
    const created: typeof members.$inferSelect = {
      id: uid("mem"), tripId: trip.id, displayName, role, ageGroup,
      roleTag: "PASSENGER", specialNeeds: [], createdAt: new Date(),
    };
    await db.insert(members).values(created);
    member = created;
  }
  const token = newToken();
  await db.insert(sessions).values({ token, tripId: trip.id, memberId: member.id });
  emit(trip.id, "member.joined", { tripId: trip.id, member: wireMember(member), at: new Date().toISOString() });
  return { tripId: trip.id, token, member: wireMember(member), phase: trip.phase };
}

export async function advancePhase(tripId: string, toRaw: string, by: { id: string; displayName: string }) {
  const to = toRaw as PhaseT;
  const tripRows = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw errors.tripNotFound(tripId);
  const idx = (PHASES as readonly string[]).indexOf(to);
  const cur = (PHASES as readonly string[]).indexOf(trip.phase);
  if (idx < 0 || idx <= cur) {
    throw errors.invalidTransition(`Tidak bisa pindah dari ${trip.phase} ke ${toRaw || "(kosong)"}; fase hanya maju satu arah.`);
  }
  const history = [...(trip.phaseHistory ?? []), { phase: trip.phase, completedAt: new Date().toISOString() }];
  const updated = await db.update(trips)
    .set({ phase: to, phaseHistory: history, ...(to === "COMPLETED" ? { completedAt: new Date() } : {}) })
    .where(and(eq(trips.id, tripId), eq(trips.phase, trip.phase)))
    .returning({ id: trips.id });
  if (!updated[0]) throw errors.invalidTransition("Transisi fase konflik, coba lagi.");
  emit(tripId, "trip.phase", { tripId, phase: to, previous: trip.phase, by, at: new Date().toISOString() });
  return { phase: to };
}

export async function updateConnect(tripId: string, patch: { telegram?: boolean; miband?: boolean }) {
  const set: Partial<{ telegramConnected: boolean; mibandEnabled: boolean }> = {};
  if (typeof patch.telegram === "boolean") set.telegramConnected = patch.telegram;
  if (typeof patch.miband === "boolean") set.mibandEnabled = patch.miband;
  const rows = await db.update(trips).set(set).where(eq(trips.id, tripId))
    .returning({ telegramConnected: trips.telegramConnected, mibandEnabled: trips.mibandEnabled });
  const row = rows[0];
  if (!row) throw errors.tripNotFound(tripId);
  emit(tripId, "trip.connect", { tripId, telegram: Boolean(row.telegramConnected), miband: Boolean(row.mibandEnabled) });
  return { telegram: Boolean(row.telegramConnected), miband: Boolean(row.mibandEnabled) };
}
