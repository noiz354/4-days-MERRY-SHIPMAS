// Jury-mode past-trip history: a deterministic, idempotent seed of
// >= 200 COMPLETED trips (Jakarta -> random Indonesian destination)
// for the demo family, so the Step-4 flashback always has a real
// history to show. Deterministic PRNG (mulberry32) keeps the same
// rows across restarts; random-ish but stable.
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { members, trips } from "@/lib/server/db/schema";
import type { Place } from "@/lib/types";

const JAKARTA: Place = { id: "plc_jakarta", name: "Jakarta", lat: -6.2088, lng: 106.8456 };

const DESTINATIONS: Array<{ name: string; lat: number; lng: number }> = [
  { name: "Lembang", lat: -6.8118, lng: 107.6175 },
  { name: "Bandung", lat: -6.9175, lng: 107.6191 },
  { name: "Bogor", lat: -6.5971, lng: 106.806 },
  { name: "Puncak", lat: -6.7042, lng: 107.0056 },
  { name: "Cikole", lat: -6.8047, lng: 107.6206 },
  { name: "Cianjur", lat: -6.8089, lng: 107.1358 },
  { name: "Sukabumi", lat: -6.9237, lng: 106.9296 },
  { name: "Garut", lat: -7.2279, lng: 107.9087 },
  { name: "Tasikmalaya", lat: -7.3518, lng: 108.2207 },
  { name: "Cirebon", lat: -6.732, lng: 108.5523 },
  { name: "Semarang", lat: -6.9667, lng: 110.4167 },
  { name: "Yogyakarta", lat: -7.7956, lng: 110.3695 },
  { name: "Solo", lat: -7.5755, lng: 110.8249 },
  { name: "Malang", lat: -7.9666, lng: 112.6326 },
  { name: "Surabaya", lat: -7.2575, lng: 112.7521 },
  { name: "Bromo", lat: -7.9425, lng: 112.953 },
  { name: "Bali", lat: -8.4095, lng: 115.1889 },
  { name: "Palembang", lat: -2.9761, lng: 104.7754 },
  { name: "Lampung", lat: -5.4515, lng: 105.2679 },
  { name: "Anyer", lat: -6.065, lng: 105.885 },
  { name: "Carita", lat: -6.305, lng: 105.835 },
  { name: "Dieng", lat: -7.205, lng: 109.915 },
  { name: "Baturaden", lat: -7.303, lng: 109.22 },
  { name: "Sarangan", lat: -7.555, lng: 111.325 },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

export const JURY_HISTORY_COUNT = 200;
export const JURY_HISTORY_PREFIX = "trip_jury_past_";

/** (Re)create up to 200 deterministic past trips for the demo family. Idempotent. */
export async function ensureJuryHistory(familyKey: string, familyName: string): Promise<number> {
  const existing = await db
    .select({ id: trips.id })
    .from(trips)
    .where(eq(trips.familyKey, familyKey))
    .orderBy(asc(trips.createdAt));
  const already = existing.filter((t) => t.id.startsWith(JURY_HISTORY_PREFIX)).length;
  if (already >= JURY_HISTORY_COUNT) return already;

  const rand = mulberry32(20261216);
  const rows: Array<typeof trips.$inferInsert> = [];
  const memberRows: Array<typeof members.$inferInsert> = [];
  // Spread 200 trips over ~3 years ending last week, newest first ids.
  const newest = new Date("2026-12-05T00:00:00.000Z").getTime();
  for (let i = already; i < JURY_HISTORY_COUNT; i++) {
    const dest = DESTINATIONS[Math.floor(rand() * DESTINATIONS.length)] as (typeof DESTINATIONS)[number];
    const destPlace: Place = { id: `plc_${dest.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`, name: dest.name, lat: dest.lat, lng: dest.lng };
    const depart = new Date(newest - Math.floor(rand() * 1000 * 86400_000) - i * 5 * 86400_000);
    const checkout = new Date(depart.getTime() + (1 + Math.floor(rand() * 3)) * 86400_000);
    const tripId = `${JURY_HISTORY_PREFIX}${String(JURY_HISTORY_COUNT - i).padStart(3, "0")}_${dest.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    rows.push({
      id: tripId,
      familyKey,
      familyName,
      code: String(100000 + ((i * 7919) % 899999)).padStart(6, "0"),
      origin: JAKARTA,
      destination: destPlace,
      departureAt: depart,
      checkoutAt: checkout,
      vehicleType: rand() > 0.5 ? "MPV" : "SUV",
      phase: "COMPLETED",
      distanceKm: haversineKm(JAKARTA.lat, JAKARTA.lng, dest.lat, dest.lng),
      createdAt: new Date(depart.getTime() - 86400_000),
      completedAt: checkout,
      planGenerated: true,
    });
    memberRows.push({
      id: `mem_jury_past_${i}`,
      tripId,
      displayName: "Ayah",
      role: "ayah",
      ageGroup: "ADULT",
      roleTag: "DRIVER",
      specialNeeds: [],
      createdAt: depart,
    });
  }
  if (rows[0]) await db.insert(trips).values(rows).onConflictDoNothing();
  if (memberRows[0]) await db.insert(members).values(memberRows).onConflictDoNothing();
  return JURY_HISTORY_COUNT;
}

export type PastTripRow = {
  tripId: string;
  destinationName: string;
  originName: string;
  departureAt: string;
  distanceKm: number;
  vehicleType: string;
};

/** Newest-first past trips for a family (all completed jury history + real ones). */
export async function listPastTrips(familyKey: string, limit = 220): Promise<PastTripRow[]> {
  const rows = await db
    .select({
      id: trips.id,
      origin: trips.origin,
      destination: trips.destination,
      departureAt: trips.departureAt,
      distanceKm: trips.distanceKm,
      vehicleType: trips.vehicleType,
      phase: trips.phase,
    })
    .from(trips)
    .where(eq(trips.familyKey, familyKey))
    .orderBy(desc(trips.departureAt));
  const past = rows
    .filter((r) => r.phase === "COMPLETED" || r.id.startsWith(JURY_HISTORY_PREFIX))
    .slice(0, limit);
  return past.map((r) => ({
    tripId: r.id,
    destinationName: r.destination.name,
    originName: r.origin.name,
    departureAt: r.departureAt.toISOString(),
    distanceKm: r.distanceKm,
    vehicleType: r.vehicleType,
  }));
}
