// Seed Jury Demo Trip — deterministic ids + onConflictDoNothing (idempotent).
// SOURCE: written new from mock/server.mjs:202-294 seed parity + DATABASE-SPEC §7.
import { db } from "@/lib/server/db/client";
import { items, members, memories, sessions, tripDebriefs, trips, tripStops } from "@/lib/server/db/schema";
import { syncFamilyMemoriesToLightRag } from "@/lib/server/services/memories";
import { ensureJuryHistory } from "@/lib/server/services/jury-history";
import type { Place } from "@/lib/types";

const JAKARTA: Place = { id: "plc_jakarta", name: "Jakarta", lat: -6.2088, lng: 106.8456 };
const LEMBANG: Place = { id: "plc_lembang", name: "Lembang", lat: -6.8118, lng: 107.6175 };
const KM57: Place = { id: "plc_restareakm57", name: "Rest Area KM 57", lat: -6.7, lng: 107.3 };
const KM88: Place = { id: "plc_spbukm88", name: "SPBU KM 88", lat: -6.75, lng: 107.4 };
const CREATED = new Date("2026-12-12T07:00:00.000Z");

export const DEMO_TRIP_ID = "trip_demo_active_lembang";
export const DEMO_AYAH_ID = "mem_demo_ayah";
export const DEMO_IBU_ID = "mem_demo_ibu";
export const DEMO_ANAK_ID = "mem_demo_anak";

export async function ensureDemoSeed(): Promise<void> {
  await db.insert(trips).values([
    {
      id: "trip_demo_past_lembang", familyKey: "demo-family", familyName: "Keluarga Pratama",
      code: "771204", origin: JAKARTA, destination: LEMBANG,
      departureAt: new Date("2026-11-14T05:00:00.000Z"), checkoutAt: new Date("2026-11-16T04:00:00.000Z"),
      vehicleType: "MPV", phase: "COMPLETED", distanceKm: 154,
      createdAt: new Date("2026-11-10T10:00:00.000Z"), completedAt: new Date("2026-11-16T05:30:00.000Z"),
      planGenerated: true,
    },
    {
      id: DEMO_TRIP_ID, familyKey: "demo-family", familyName: "Keluarga Pratama",
      code: "482910", origin: JAKARTA, destination: LEMBANG,
      departureAt: new Date("2026-12-12T06:00:00.000Z"), checkoutAt: new Date("2026-12-13T04:00:00.000Z"),
      vehicleType: "MPV", phase: "ARRIVAL_OFFLOADING", distanceKm: 154, createdAt: CREATED,
      telegramConnected: false, mibandEnabled: false, planGenerated: true,
    },
  ]).onConflictDoNothing();

  await db.insert(members).values([
    { id: DEMO_AYAH_ID, tripId: DEMO_TRIP_ID, displayName: "Ayah", role: "ayah", ageGroup: "ADULT", roleTag: "DRIVER" },
    { id: DEMO_IBU_ID, tripId: DEMO_TRIP_ID, displayName: "Ibu", role: "ibu", ageGroup: "ADULT", roleTag: "COPILOT" },
    { id: DEMO_ANAK_ID, tripId: DEMO_TRIP_ID, displayName: "Anak", role: "anak", ageGroup: "KID", roleTag: "PASSENGER" },
    { id: "mem_demo_past_ayah", tripId: "trip_demo_past_lembang", displayName: "Ayah", role: "ayah", ageGroup: "ADULT", roleTag: "DRIVER" },
  ]).onConflictDoNothing();

  await db.insert(sessions).values([
    { token: "demo-ayah-token", tripId: DEMO_TRIP_ID, memberId: DEMO_AYAH_ID },
  ]).onConflictDoNothing();

  const itemRows = [
    { id: "item_demo_koper", name: "Koper keluarga", assignedTo: DEMO_AYAH_ID, category: "ESSENTIAL", storageZone: "TRUNK", offloadPolicy: "MUST_OFFLOAD", priority: "HIGH", iconKey: "luggage" },
    { id: "item_demo_obat", name: "Tas obat", assignedTo: DEMO_IBU_ID, category: "HEALTH_MEDICINE", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", priority: "CRITICAL", iconKey: "pill", locationNote: "Jok tengah" },
    { id: "item_demo_susu", name: "Susu kotak & buah", assignedTo: DEMO_IBU_ID, category: "SNACK_DRINK", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", priority: "HIGH", iconKey: "milk", isPerishable: true },
    { id: "item_demo_charger", name: "Charger HP", assignedTo: DEMO_AYAH_ID, category: "ESSENTIAL", storageZone: "PERSONAL_BAG", offloadPolicy: "MUST_OFFLOAD", iconKey: "charger" },
    { id: "item_demo_botol", name: "Botol minum anak", assignedTo: DEMO_ANAK_ID, category: "KID_GEAR", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", iconKey: "bottle" },
    { id: "item_demo_jas", name: "Jas hujan", assignedTo: DEMO_AYAH_ID, category: "WEATHER", storageZone: "TRUNK", offloadPolicy: "STAY_IN_VEHICLE", iconKey: "raincoat" },
    { id: "item_demo_dokumen", name: "Dokumen & STNK", assignedTo: DEMO_AYAH_ID, category: "DOCUMENT", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", priority: "CRITICAL", iconKey: "document", status: "PACKED" },
    { id: "item_demo_mandi", name: "Perlengkapan mandi", assignedTo: DEMO_IBU_ID, category: "ESSENTIAL", storageZone: "ROOM", offloadPolicy: "CHECKOUT_ONLY", iconKey: "toiletries", status: "PACKED" },
  ] as const;
  await db.insert(items).values(itemRows.map((r) => ({ tripId: DEMO_TRIP_ID, updatedAt: CREATED, ...r })))
    .onConflictDoNothing();

  await db.insert(tripStops).values([
    { id: "stop_demo_km57", tripId: DEMO_TRIP_ID, place: KM57, stopType: "REST_AREA", status: "COMPLETED", plannedDurationMin: 25, startedAt: new Date("2026-12-12T07:15:00.000Z"), completedAt: new Date("2026-12-12T07:40:00.000Z"), createdAt: CREATED },
    { id: "stop_demo_km88", tripId: DEMO_TRIP_ID, place: KM88, stopType: "FUEL", status: "ACTIVE", plannedDurationMin: 15, startedAt: new Date("2026-12-12T08:30:00.000Z"), createdAt: CREATED },
  ]).onConflictDoNothing();

  await db.insert(memories).values([
    { id: "memory_demo_obat", familyKey: "demo-family", tripId: DEMO_TRIP_ID, memberId: DEMO_IBU_ID, scope: "TRIP_ACTIVE", content: "Tas obat ada di jok tengah, di samping botol minum anak.", tags: ["obat", "jok tengah"], similarity: 0.88, createdAt: CREATED },
    { id: "memory_demo_charger", familyKey: "demo-family", tripId: DEMO_TRIP_ID, memberId: DEMO_AYAH_ID, scope: "TRIP_ACTIVE", content: "Charger HP Ayah di tas selempang hitam, bukan di koper.", tags: ["charger", "tas"], similarity: 0.84, createdAt: CREATED },
    {
      id: "memory_demo_episode", familyKey: "demo-family", tripId: "trip_demo_past_lembang", memberId: "mem_demo_past_ayah", scope: "FAMILY_EPISODE",
      content: "Trip Lembang Nov 2026: hujan deras turun di KM 88 dan kami lupa jas hujan di bagasi, jadi berhenti 20 menit di SPBU. Susu anak sempat basi karena tertinggal di kabin semalaman. Pelajaran: taruh jas hujan di kabin, bawa cooler kecil untuk susu, dan cek jok tengah sebelum check-out.",
      tags: ["lembang", "gunung", "hujan", "susu"], similarity: 0.81, createdAt: CREATED,
    },
  ]).onConflictDoNothing();

  await db.insert(tripDebriefs).values({
    id: "debrief_demo_active", tripId: DEMO_TRIP_ID, distanceKm: 154, durationMin: 210,
    stopsCount: 2, readinessScore: 87,
    savedItems: ["Tas obat", "Susu kotak & buah", "Charger HP"],
    learnings: [
      "Simpan susu di cooler, bukan kabin belakang.",
      "Jas hujan lebih sering dipakai kalau disimpan di kabin.",
      "Cek jok tengah sebelum check-out.",
    ],
    route: { origin: JAKARTA, destination: LEMBANG, stops: [KM57, KM88] },
    phases: [
      { phase: "DRAFT", completedAt: "2026-12-12T07:00:00.000Z" },
      { phase: "PRE_DEPARTURE", completedAt: "2026-12-12T08:00:00.000Z" },
      { phase: "TRANSIT", completedAt: "2026-12-12T09:00:00.000Z" },
      { phase: "ARRIVAL_OFFLOADING", completedAt: "2026-12-12T10:00:00.000Z" },
    ] as const,
    createdAt: CREATED,
  }).onConflictDoNothing();

  // Jury history: >= 200 past trips (Jakarta -> random destinations) so the
  // Step-4 flashback always has a believable history to show. Idempotent.
  const juryCount = await ensureJuryHistory("demo-family", "Keluarga Pratama").catch(() => 0);
  if (juryCount > 0) console.log(`[seed] jury past trips ensured: ${juryCount}`);

  // Best-effort LightRAG backfill for seeded family episodes when configured.
  void syncFamilyMemoriesToLightRag(DEMO_TRIP_ID).catch(() => undefined);
}

async function main(): Promise<void> {
  await ensureDemoSeed();
  console.log("[seed] demo trip ensured (482910)");
  process.exit(0);
}

const isEntry = process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");
if (isEntry) {
  void main().catch((err) => { console.error(err); process.exit(1); });
}
