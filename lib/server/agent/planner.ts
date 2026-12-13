// SOURCE: written new — brain-dump -> draft items deterministik via run-agent (pola RAG adopt/vercel-ai-sdk-rag-starter; retrieval nyata di memories/lightrag).
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, members, trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { emit } from "@/lib/server/sse-hub";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { runAgent } from "@/lib/server/agent/run-agent";
import { getWeather } from "@/lib/server/services/weather";
import { listMemories } from "@/lib/server/services/memories";
import { uid, wireItem } from "@/lib/server/services/trips";
import type { Item } from "@/lib/types";

const PLAN_TEMPLATE: Array<Partial<Item>> = [
  { name: "Koper keluarga", category: "ESSENTIAL", storageZone: "TRUNK", offloadPolicy: "MUST_OFFLOAD", priority: "CRITICAL", iconKey: "luggage", isCoreMustHave: true },
  { name: "Tas obat", category: "HEALTH_MEDICINE", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", priority: "CRITICAL", iconKey: "pill", isCoreMustHave: true, locationNote: "Jok tengah" },
  { name: "Dokumen & STNK", category: "DOCUMENT", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", priority: "CRITICAL", iconKey: "document", isCoreMustHave: true },
  { name: "Susu & buah", category: "SNACK_DRINK", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", priority: "HIGH", iconKey: "milk", isCoreMustHave: true, isPerishable: true },
  { name: "Charger HP", category: "ESSENTIAL", storageZone: "PERSONAL_BAG", offloadPolicy: "MUST_OFFLOAD", priority: "HIGH", iconKey: "charger", isCoreMustHave: true },
  { name: "Botol minum anak", category: "KID_GEAR", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", priority: "NORMAL", iconKey: "bottle", isCoreMustHave: true },
  { name: "Lampu emergency", category: "ESSENTIAL", storageZone: "TRUNK", offloadPolicy: "STAY_IN_VEHICLE", priority: "NORMAL", iconKey: "lamp", fromPastTrip: true },
  { name: "Baju ganti", category: "ESSENTIAL", storageZone: "TRUNK", offloadPolicy: "MUST_OFFLOAD", priority: "NORMAL", iconKey: "shirt", quantity: 3 },
  { name: "Perlengkapan mandi", category: "ESSENTIAL", storageZone: "ROOM", offloadPolicy: "CHECKOUT_ONLY", priority: "NORMAL", iconKey: "toiletries" },
  { name: "Jas hujan", category: "WEATHER", storageZone: "TRUNK", offloadPolicy: "STAY_IN_VEHICLE", priority: "NORMAL", iconKey: "raincoat" },
];

const planOutput = z.object({
  items: z.array(z.object({
    name: z.string(), category: z.string(), storageZone: z.string(),
    offloadPolicy: z.string(), priority: z.string().optional(), iconKey: z.string().optional(),
    isCoreMustHave: z.boolean().optional(), fromPastTrip: z.boolean().optional(),
    isPerishable: z.boolean().optional(), quantity: z.number().optional(), locationNote: z.string().nullable().optional(),
  })),
}).passthrough();

function aiConfigured() { return hasGoogleKey() || hasOpenRouterKey(); }

export async function generatePlan(tripId: string, by: { id: string; displayName: string }) {
  const tripRows = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw errors.tripNotFound(tripId);
  if (trip.phase !== "DRAFT") throw errors.conflict("NOT_DRAFT", "Rencana hanya bisa dibuat saat fase DRAFT.");
  const claimed = await db.update(trips).set({ planGenerated: true })
    .where(and(eq(trips.id, tripId), eq(trips.phase, "DRAFT"), eq(trips.planGenerated, false)))
    .returning({ id: trips.id });
  if (!claimed[0]) throw errors.conflict("ALREADY_GENERATED", "Draft sudah pernah dibuat.");

  let specs: Array<Partial<Item>> = [...PLAN_TEMPLATE];
  if (aiConfigured()) {
    try {
      const roster = await db.select().from(members).where(eq(members.tripId, tripId));
      const weather = await getWeather(trip.origin.name, trip.destination.name);
      const memories = await listMemories(tripId, trip.destination.name);
      const result = await runAgent({
        functionId: "planner",
        schema: planOutput,
        system: "Buat daftar packing 10 item (6 core) untuk trip keluarga. Sertakan cuaca dan specialNeeds roster.",
        prompt: JSON.stringify({ roster, weather, memories: memories.slice(0, 3), trip: { origin: trip.origin.name, destination: trip.destination.name, vehicleType: trip.vehicleType } }),
      });
      const aiItems = (result.output.items ?? []).filter((i) => i.name);
      if (aiItems.length >= 4) {
        const zoneMap: Record<string, Item["storageZone"]> = {
          cabin: "CABIN", kabin: "CABIN", trunk: "TRUNK", bagasi: "TRUNK",
          personal_bag: "PERSONAL_BAG", personalbag: "PERSONAL_BAG", room: "ROOM", kamar: "ROOM",
        };
        const policyMap: Record<string, Item["offloadPolicy"]> = {
          must_offload: "MUST_OFFLOAD", mustoffload: "MUST_OFFLOAD",
          stay_in_vehicle: "STAY_IN_VEHICLE", stayinvehicle: "STAY_IN_VEHICLE",
          checkout_only: "CHECKOUT_ONLY", checkoutonly: "CHECKOUT_ONLY", standard: "MUST_OFFLOAD",
        };
        const prioMap: Record<string, "CRITICAL" | "HIGH" | "NORMAL"> = {
          critical: "CRITICAL", high: "HIGH", normal: "NORMAL", standard: "NORMAL",
        };
        specs = aiItems.map((i) => ({
          name: i.name, category: i.category || "ESSENTIAL",
          storageZone: zoneMap[String(i.storageZone).toLowerCase().replace(/\s+/g, "_")] ?? "CABIN",
          offloadPolicy: policyMap[String(i.offloadPolicy).toLowerCase().replace(/\s+/g, "_")] ?? "MUST_OFFLOAD",
          priority: prioMap[String(i.priority).toLowerCase()] ?? "NORMAL", iconKey: "box",
          isCoreMustHave: Boolean(i.isCoreMustHave), fromPastTrip: Boolean(i.fromPastTrip),
          isPerishable: Boolean(i.isPerishable), quantity: i.quantity || 1, locationNote: i.locationNote ?? null,
        }));
        // Pad core slots from template if model returned fewer than 6 core.
        const coreCount = specs.filter((s) => s.isCoreMustHave).length;
        if (coreCount < 6) {
          for (const t of PLAN_TEMPLATE.filter((x) => x.isCoreMustHave)) {
            if (specs.length >= 10) break;
            if (!specs.some((s) => s.name === t.name)) specs.push({ ...t });
          }
        }
        if (!specs.some((s) => s.fromPastTrip)) {
          const flash = PLAN_TEMPLATE.find((t) => t.fromPastTrip) as Partial<Item>;
          specs.push({ ...flash, name: flash.name ?? "Lampu emergency" });
        }
      }
    } catch { specs = [...PLAN_TEMPLATE]; }
  }

  const now = new Date();
  const hostId = by.id;
  const inserted = await db.insert(itemsTable).values(specs.slice(0, 12).map((s) => ({
    id: uid("item"), tripId, name: String(s.name), assignedTo: hostId,
    category: String(s.category || "ESSENTIAL"),
    storageZone: (s.storageZone || "CABIN") as Item["storageZone"],
    offloadPolicy: (s.offloadPolicy || "MUST_OFFLOAD") as Item["offloadPolicy"],
    priority: (s.priority || "NORMAL") as "CRITICAL" | "HIGH" | "NORMAL",
    iconKey: s.iconKey || "box", quantity: Number(s.quantity) || 1,
    isPerishable: Boolean(s.isPerishable), locationNote: s.locationNote ?? null,
    isCoreMustHave: Boolean(s.isCoreMustHave), fromPastTrip: Boolean(s.fromPastTrip),
    updatedAt: now,
  }))).returning();
  const items = inserted.map(wireItem);
  emit(tripId, "plan.generated", { tripId, count: items.length });
  return { items };
}

export async function brainDump(tripId: string, textRaw: string, by: { id: string; displayName: string }) {
  const text = String(textRaw || "").trim();
  if (text.length < 2) throw errors.validation("text wajib diisi minimal 2 karakter.");
  const RULES: Array<{ re: RegExp; name: string; iconKey: string; category?: string; quantity?: number; isPerishable?: boolean }> = [
    { re: /colok|charger|cas/i, name: "Charger cadangan", iconKey: "charger" },
    { re: /obat/i, name: "Obat tambahan", iconKey: "pill", category: "HEALTH_MEDICINE" },
    { re: /popok/i, name: "Popok", iconKey: "diaper", category: "KID_GEAR", quantity: 8 },
    { re: /susu/i, name: "Susu UHT", iconKey: "milk", category: "SNACK_DRINK", isPerishable: true, quantity: 4 },
  ];
  let specs = RULES.filter((r) => r.re.test(text)).map((h) => ({
    name: h.name, iconKey: h.iconKey, category: h.category || "ESSENTIAL",
    quantity: h.quantity || 1, isPerishable: Boolean(h.isPerishable),
  }));
  if (!specs[0]) specs = [{ name: text.slice(0, 40), iconKey: "box", category: "ESSENTIAL", quantity: 1, isPerishable: false }];
  const now = new Date();
  const inserted = await db.insert(itemsTable).values(specs.slice(0, 4).map((s) => ({
    id: uid("item"), tripId, name: s.name, assignedTo: by.id, category: s.category,
    storageZone: "CABIN" as const, offloadPolicy: "MUST_OFFLOAD" as const,
    iconKey: s.iconKey, quantity: s.quantity, isPerishable: s.isPerishable, updatedAt: now,
  }))).returning();
  const items = inserted.map(wireItem);
  for (const item of items) emit(tripId, "item.created", { tripId, item });
  return { items };
}
