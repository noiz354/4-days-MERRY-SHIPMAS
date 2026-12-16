// SOURCE: written new — AI planner + multi-item AI brain-dump via run-agent + smart 3D icons.
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, members, trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { emit } from "@/lib/server/sse-hub";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { runAgent } from "@/lib/server/agent/run-agent";
import { recordFallbackTrace } from "@/lib/server/agent/telemetry";
import { matchCoreSlot } from "@/lib/core-six"; // alias-safe: server-only import chain
import { resolveIconKey, VALID_ICON_KEYS } from "@/lib/icon-keys";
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

const planItemSchema = z.object({
  name: z.string(),
  category: z.string().optional(),
  storageZone: z.string().optional(),
  offloadPolicy: z.string().optional(),
  priority: z.string().optional(),
  iconKey: z.string().optional(),
  isCoreMustHave: z.boolean().optional(),
  fromPastTrip: z.boolean().optional(),
  isPerishable: z.boolean().optional(),
  quantity: z.number().optional(),
  locationNote: z.string().nullable().optional(),
});

const planOutput = z.object({
  items: z.array(planItemSchema),
}).passthrough();

const ZONE_MAP: Record<string, Item["storageZone"]> = {
  cabin: "CABIN", kabin: "CABIN",
  trunk: "TRUNK", bagasi: "TRUNK",
  personal_bag: "PERSONAL_BAG", personalbag: "PERSONAL_BAG", tas_pribadi: "PERSONAL_BAG",
  room: "ROOM", kamar: "ROOM",
};

const POLICY_MAP: Record<string, Item["offloadPolicy"]> = {
  must_offload: "MUST_OFFLOAD", mustoffload: "MUST_OFFLOAD",
  stay_in_vehicle: "STAY_IN_VEHICLE", stayinvehicle: "STAY_IN_VEHICLE",
  checkout_only: "CHECKOUT_ONLY", checkoutonly: "CHECKOUT_ONLY",
  standard: "MUST_OFFLOAD",
};

const PRIO_MAP: Record<string, "CRITICAL" | "HIGH" | "NORMAL"> = {
  critical: "CRITICAL", high: "HIGH", normal: "NORMAL", standard: "NORMAL",
};

function normalizeZone(raw?: string): Item["storageZone"] {
  const key = String(raw ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  return ZONE_MAP[key] ?? "CABIN";
}

function normalizePolicy(raw?: string): Item["offloadPolicy"] {
  const key = String(raw ?? "").toLowerCase().trim().replace(/\s+/g, "_");
  return POLICY_MAP[key] ?? "MUST_OFFLOAD";
}

function normalizePriority(raw?: string): "CRITICAL" | "HIGH" | "NORMAL" {
  const key = String(raw ?? "").toLowerCase().trim();
  return PRIO_MAP[key] ?? "NORMAL";
}

function aiConfigured(): boolean {
  return hasGoogleKey() || hasOpenRouterKey();
}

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
        system: [
          "Buat daftar packing 10 item (6 core `isCoreMustHave: true`) untuk trip keluarga.",
          "Sesuaikan dengan cuaca, jenis kendaraan, specialNeeds roster, dan pelajaran dari memories.",
          `Pilih iconKey persis dari daftar ini: ${VALID_ICON_KEYS.join(", ")}.`,
          "Gunakan storageZone: CABIN | TRUNK | PERSONAL_BAG | ROOM dan offloadPolicy: MUST_OFFLOAD | STAY_IN_VEHICLE | CHECKOUT_ONLY.",
        ].join(" "),
        prompt: JSON.stringify({
          roster,
          weather,
          memories: memories.slice(0, 4),
          trip: { origin: trip.origin.name, destination: trip.destination.name, vehicleType: trip.vehicleType },
        }),
      });
      const aiItems = (result.output.items ?? []).filter((i) => i.name?.trim());
      if (aiItems.length >= 4) {
        specs = aiItems.map((i) => ({
          name: i.name.trim(),
          category: i.category || "ESSENTIAL",
          storageZone: normalizeZone(i.storageZone),
          offloadPolicy: normalizePolicy(i.offloadPolicy),
          priority: normalizePriority(i.priority),
          iconKey: resolveIconKey(i.iconKey, i.name),
          isCoreMustHave: Boolean(i.isCoreMustHave),
          fromPastTrip: Boolean(i.fromPastTrip),
          isPerishable: Boolean(i.isPerishable),
          quantity: Math.max(1, Math.min(99, Number(i.quantity) || 1)),
          locationNote: i.locationNote ?? null,
        }));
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
      } else {
        recordFallbackTrace("planner", "too-few-ai-items");
      }
    } catch {
      specs = [...PLAN_TEMPLATE];
      recordFallbackTrace("planner", "template-fallback-on-error");
    }
  } else {
    recordFallbackTrace("planner", "template-fallback-unconfigured");
  }

  const now = new Date();
  const hostId = by.id;
  const inserted = await db.insert(itemsTable).values(specs.slice(0, 12).map((s) => ({
    id: uid("item"),
    tripId,
    name: String(s.name),
    assignedTo: hostId,
    category: String(s.category || "ESSENTIAL"),
    storageZone: (s.storageZone || "CABIN") as Item["storageZone"],
    offloadPolicy: (s.offloadPolicy || "MUST_OFFLOAD") as Item["offloadPolicy"],
    priority: (s.priority || "NORMAL") as "CRITICAL" | "HIGH" | "NORMAL",
    iconKey: resolveIconKey(s.iconKey, String(s.name)),
    quantity: Number(s.quantity) || 1,
    isPerishable: Boolean(s.isPerishable),
    locationNote: s.locationNote ?? null,
    isCoreMustHave: Boolean(s.isCoreMustHave),
    fromPastTrip: Boolean(s.fromPastTrip),
    updatedAt: now,
  }))).returning();
  const items = inserted.map(wireItem);
  emit(tripId, "plan.generated", { tripId, count: items.length });
  return { items };
}

export type BrainDumpSpec = {
  name: string;
  iconKey: string;
  category: string;
  storageZone: Item["storageZone"];
  offloadPolicy: Item["offloadPolicy"];
  priority: "CRITICAL" | "HIGH" | "NORMAL";
  quantity: number;
  isPerishable: boolean;
  locationNote: string | null;
};

/** Leading imperative verbs that make an item name a whole sentence ("Put the mini PC in the trunk"). */
const LEADING_VERB_RE = /^(?:put|place|keep|store|taruh|letakkan|masukkan|simpan)\s+/i;
/** Trailing destination phrase that belongs to storageZone, never to the item name. */
const TRAILING_ZONE_RE = /\s+(?:in|into|to|on|di|ke)\s+(?:the\s+|dalam\s+|di\s+)?(trunk|boot|bagasi|cabin|kabin|room|kamar)\s*\.?\s*$/i;

/** Strip placement phrasing from a spoken command so the name is just the thing. */
export function cleanItemName(text: string): string {
  return text.trim().replace(LEADING_VERB_RE, "").replace(TRAILING_ZONE_RE, "").replace(/^the\s+/i, "").trim();
}

function zoneFromText(text: string): Item["storageZone"] {
  const m = text.match(/\b(?:in|into|to|on|di|ke)\s+(?:the\s+|dalam\s+|di\s+)?(trunk|boot|bagasi|cabin|kabin|room|kamar)\b/i);
  if (!m) return "CABIN";
  const z = (m[1] ?? "").toLowerCase();
  if (z === "trunk" || z === "boot" || z === "bagasi") return "TRUNK";
  if (z === "room" || z === "kamar") return "ROOM";
  return "CABIN";
}

/**
 * Deterministic multi-item fallback parser when AI is unconfigured or offline.
 * Splits comma/conjunction-separated clauses and infers quantity, category, and 3D icon.
 */
export function fallbackBrainDumpSpecs(text: string): BrainDumpSpec[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const clauses = cleaned
    .split(/(?:[,;\n]+|\s+(?:sama|dan|serta|plus|&)\s+)/i)
    .map((part) => part.replace(/^(?:bawa|tambah|jangan lupa|ingat|ambil|bring|add)\s+/i, "").trim())
    .filter((part) => part.length >= 2);

  const unique = new Set<string>();
  const out: BrainDumpSpec[] = [];
  for (const clause of clauses.slice(0, 8)) {
    const qtyMatch = clause.match(/^(\d{1,2})\s*(?:buah|pcs|botol|kotak|pasang|lembar|x)?\s+(.+)$/i);
    const quantity = qtyMatch ? Math.max(1, Math.min(99, Number(qtyMatch[1]))) : 1;
    const rawName = cleanItemName((qtyMatch?.[2] ?? clause).trim()).slice(0, 50);
    const key = rawName.toLowerCase();
    if (!rawName || unique.has(key)) continue;
    unique.add(key);

    const isMed = /obat|p3k|vitamin|antimo|minyak/i.test(rawName);
    const isDrinkSnack = /susu|buah|snack|makan|air|kopi|roti|cooler/i.test(rawName);
    const isKid = /popok|mainan|stroller|anak|dot/i.test(rawName);
    const isWeather = /jas hujan|payung|jaket|sweater/i.test(rawName);
    const isDoc = /dokumen|stnk|ktp|sim|paspor|tiket/i.test(rawName);
    const isPerishable = /susu|buah|yogurt|es|makanan/i.test(rawName);

    out.push({
      name: rawName.charAt(0).toUpperCase() + rawName.slice(1),
      iconKey: resolveIconKey(undefined, rawName),
      category: isMed ? "HEALTH_MEDICINE" : isDrinkSnack ? "SNACK_DRINK" : isKid ? "KID_GEAR" : isWeather ? "WEATHER" : isDoc ? "DOCUMENT" : "ESSENTIAL",
      storageZone: zoneFromText(clause) !== "CABIN" ? zoneFromText(clause) : isWeather ? "TRUNK" : "CABIN",
      offloadPolicy: "MUST_OFFLOAD",
      priority: isMed || isDoc ? "CRITICAL" : isPerishable ? "HIGH" : "NORMAL",
      quantity,
      isPerishable,
      locationNote: null,
    });
  }
  if (!out.length) {
    const fallbackName = cleanItemName(cleaned).slice(0, 40);
    out.push({
      name: fallbackName,
      iconKey: resolveIconKey(undefined, fallbackName),
      category: "ESSENTIAL",
      storageZone: zoneFromText(cleaned),
      offloadPolicy: "MUST_OFFLOAD",
      priority: "NORMAL",
      quantity: 1,
      isPerishable: false,
      locationNote: null,
    });
  }
  return out;
}

const BRAIN_DUMP_SYSTEM = [
  "Kamu mengekstrak SEMUA barang dari teks brain-dump bebas pengguna menjadi daftar item packing terstruktur (maksimal 8 item).",
  "Input adalah perintah suara: buang kata kerja/keterangan tempat dari nama item — hanya nama barangnya (\"Put the mini PC in the trunk\" → nama \"Mini PC\", storageZone TRUNK).",
  "Pisahkan setiap barang menjadi item tersendiri dengan nama singkat rapi (bahasa sesuai input), jumlah (`quantity`),",
  "kategori (ESSENTIAL | HEALTH_MEDICINE | DOCUMENT | SNACK_DRINK | KID_GEAR | WEATHER),",
  "storageZone (CABIN | TRUNK | PERSONAL_BAG | ROOM),",
  "offloadPolicy (MUST_OFFLOAD | STAY_IN_VEHICLE | CHECKOUT_ONLY),",
  "priority (CRITICAL | HIGH | NORMAL), isPerishable (boolean), locationNote (string atau null),",
  `dan iconKey persis dari daftar ini: ${VALID_ICON_KEYS.join(", ")}.`,
].join(" ");

export async function brainDump(tripId: string, textRaw: string, by: { id: string; displayName: string }) {
  const text = String(textRaw || "").trim();
  if (text.length < 2) throw errors.validation("text wajib diisi minimal 2 karakter.");

  let specs: BrainDumpSpec[] = [];
  if (aiConfigured()) {
    try {
      const [tripRows, existingRows, memberRows] = await Promise.all([
        db.select().from(trips).where(eq(trips.id, tripId)).limit(1),
        db.select({ name: itemsTable.name }).from(itemsTable).where(eq(itemsTable.tripId, tripId)),
        db.select({ displayName: members.displayName, ageGroup: members.ageGroup, specialNeeds: members.specialNeeds })
          .from(members)
          .where(eq(members.tripId, tripId)),
      ]);
      const trip = tripRows[0];
      const result = await runAgent({
        functionId: "brain-dump",
        schema: planOutput,
        system: BRAIN_DUMP_SYSTEM,
        prompt: JSON.stringify({
          input: text,
          destination: trip?.destination?.name ?? "",
          vehicleType: trip?.vehicleType ?? "",
          roster: memberRows,
          existingItems: existingRows.map((e) => e.name).slice(0, 20),
        }),
      });
      const aiItems = (result.output.items ?? []).filter((i) => i.name?.trim());
      if (aiItems.length > 0) {
        specs = aiItems.slice(0, 8).map((i) => ({
          // Even the LLM sometimes returns the whole command as the name; strip it the same way.
          name: cleanItemName(i.name.trim()).slice(0, 60),
          iconKey: resolveIconKey(i.iconKey, i.name),
          category: i.category || "ESSENTIAL",
          storageZone: normalizeZone(i.storageZone) !== "CABIN" ? normalizeZone(i.storageZone) : zoneFromText(text),
          offloadPolicy: normalizePolicy(i.offloadPolicy),
          priority: normalizePriority(i.priority),
          quantity: Math.max(1, Math.min(99, Number(i.quantity) || 1)),
          isPerishable: Boolean(i.isPerishable),
          locationNote: i.locationNote ?? null,
        }));
      } else {
        specs = fallbackBrainDumpSpecs(text);
        recordFallbackTrace("brain-dump", "empty-ai-output");
      }
    } catch {
      specs = fallbackBrainDumpSpecs(text);
      recordFallbackTrace("brain-dump", "fallback-on-error");
    }
  } else {
    specs = fallbackBrainDumpSpecs(text);
    recordFallbackTrace("brain-dump", "fallback-unconfigured");
  }

  const now = new Date();
  const inserted = await db.insert(itemsTable).values(specs.slice(0, 8).map((s) => ({
    id: uid("item"),
    tripId,
    name: s.name,
    assignedTo: by.id,
    category: s.category,
    storageZone: s.storageZone,
    offloadPolicy: s.offloadPolicy,
    priority: s.priority,
    iconKey: s.iconKey,
    quantity: s.quantity,
    isPerishable: s.isPerishable,
    // Keyword-matched core slots persist the flag too, so the gate,
// tabs and footer all agree even without re-running the matcher.
    isCoreMustHave: matchCoreSlot(s.name) !== null,
    locationNote: s.locationNote,
    updatedAt: now,
  }))).returning();
  const items = inserted.map(wireItem);
  for (const item of items) emit(tripId, "item.created", { tripId, item });
  return { items };
}
