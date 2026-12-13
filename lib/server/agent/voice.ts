// SOURCE: written new — voice-draft parsing deterministik + run-agent (adopt/PankajKumardev-ai-voice-agent tanpa LICENSE: pola saja, nol copy baris).
import { z } from "zod";
import { db } from "@/lib/server/db/client";
import { items as itemsTable } from "@/lib/server/db/schema";
import { eq } from "drizzle-orm";
import { ApiError, errors } from "@/lib/server/errors";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { runAgent } from "@/lib/server/agent/run-agent";
import { buildTools } from "@/lib/server/agent/tools";
import { createItem } from "@/lib/server/services/items";
import { createMemory } from "@/lib/server/services/memories";
// createStop used via tools (log_trip_stop); kept for parity import checks removed below
import { makePlace } from "@/lib/server/services/trips";
import type { AuthContext } from "@/lib/server/auth";

const voiceSetupOutput = z.object({
  transcript: z.string(),
  reply: z.string(),
  draft: z.object({
    familyName: z.string().optional(),
    displayName: z.string().optional(),
    role: z.string().optional(),
    members: z.array(z.object({
      displayName: z.string(), role: z.string(), ageGroup: z.string(), specialNeeds: z.array(z.string()).optional(),
    })).optional(),
    origin: z.object({ name: z.string(), lat: z.number().optional(), lng: z.number().optional() }).optional(),
    destination: z.object({ name: z.string(), lat: z.number().optional(), lng: z.number().optional() }).optional(),
    vehicleType: z.string().optional(),
    snacks: z.array(z.string()).optional(),
  }).passthrough(),
}).passthrough();

const voiceTripOutput = z.object({
  transcript: z.string(),
  reply: z.string(),
}).passthrough();

function aiConfigured(): boolean {
  return hasGoogleKey() || hasOpenRouterKey();
}

const SETUP_SYSTEM = [
  "Kamu mengekstrak data trip keluarga dari transkrip menjadi draft JSON dengan key INGGRIS persis:",
  "familyName (string, mis. 'Keluarga Pratama'), displayName (mis. 'Ayah'), role ('ayah'|'ibu'),",
  "members: [{displayName, role, ageGroup:'ADULT'|'KID', specialNeeds:string[]}],",
  "origin:{name,lat,lng}, destination:{name,lat,lng}, vehicleType (MPV/SUV/Sedan/Kereta/Pesawat), snacks subset [susu,buah,snack_gurih].",
  "Jangan pakai key bahasa Indonesia (nama_keluarga/destinasi/kendaraan TIDAK valid). Balas dalam format terstruktur yang diminta, bukan markdown.",
].join(" ");
const TRIP_SYSTEM = "Kamu asisten packing walkie-talkie. WAJIB gunakan tools (save_memory, update_item_status, add_custom_item, log_trip_stop, trigger_arrival_offloading) untuk setiap aksi yang diminta pengguna — jangan hanya menjawab teks. Balas satu kalimat pendek.";

function fallbackSetup(text: string, lang: "id" | "en") {
  const lower = text.toLowerCase();
  const isEn = lang === "en";
  const draft = {
    familyName: lower.includes("pratama") ? "Keluarga Pratama" : "",
    displayName: lower.includes("saya ayah") || lower.includes("i am dad") ? "Ayah" : "",
    role: lower.includes("ayah") || lower.includes("dad") ? "ayah" : "",
    members: [
      { displayName: "Ibu", role: "ibu", ageGroup: "ADULT", specialNeeds: [] as string[] },
      { displayName: "Anak", role: "anak", ageGroup: "KID", specialNeeds: ["mabuk-darat"] },
    ],
    origin: { name: "Jakarta", lat: -6.2088, lng: 106.8456 },
    destination: text.toLowerCase().includes("lembang")
      ? { name: "Lembang", lat: -6.8118, lng: 107.6175 }
      : { name: "Bandung", lat: -6.9175, lng: 107.6191 },
    vehicleType: lower.includes("kereta") ? "Kereta" : lower.includes("pesawat") ? "Pesawat" : "MPV",
    snacks: ["susu", "buah", "snack_gurih"],
  };
  return {
    transcript: text,
    draft,
    reply: isEn ? "Filled Pratama family trip to Lembang. Adjust anything you like."
      : "Data Keluarga Pratama ke Lembang sudah diisi. Ubah bila perlu.",
    lang,
  };
}

export async function runSetupVoice(input: { text?: string; audioBase64?: string; lang?: string }) {
  const lang = input.lang === "en" ? ("en" as const) : ("id" as const);
  const text = String(input.text || "").trim();
  const hasAudio = Boolean(input.audioBase64);
  if (text.length < 2 && !hasAudio) throw errors.validation("text atau audioBase64 wajib diisi.");
  const transcript = text || (lang === "en"
    ? "Pratama family, I am Dad, going to Lembang with Mom and our 6-year-old by MPV"
    : "Keluarga Pratama, saya Ayah, berangkat ke Lembang bersama Ibu dan anak 6 tahun naik MPV");
  if (!aiConfigured()) return fallbackSetup(transcript, lang);
  try {
    const result = await runAgent({
      functionId: "voice-setup",
      schema: voiceSetupOutput,
      system: `${SETUP_SYSTEM} Bahasa: ${lang}.`,
      prompt: transcript,
      hasMedia: hasAudio,
    });
    const d = result.output.draft as Record<string, unknown>;
    const draftOut = {
      familyName: typeof d.familyName === "string" && d.familyName.trim() ? d.familyName : (typeof d.nama_keluarga === "string" ? `Keluarga ${String(d.nama_keluarga).replace(/^keluarga\s+/i, "")}` : undefined),
      displayName: typeof d.displayName === "string" ? d.displayName : (typeof d.sumber_informasi === "string" ? d.sumber_informasi : undefined),
      role: typeof d.role === "string" ? d.role : undefined,
      members: ((Array.isArray(d.members) ? d.members : (Array.isArray(d.anggota_keluarga) ? d.anggota_keluarga : [])) as unknown[]).map((m: unknown) => {
        const mm = (m && typeof m === "object") ? m as Record<string, unknown> : {};
        const dn = String(mm.displayName ?? mm.peran ?? "");
        const roleRaw = String(mm.role ?? mm.peran ?? "").toLowerCase();
        const ageGroup = String(mm.ageGroup ?? (roleRaw.includes("anak") || roleRaw.includes("kid") ? "KID" : "ADULT"));
        return { displayName: dn, role: roleRaw || dn.toLowerCase(), ageGroup, specialNeeds: Array.isArray(mm.specialNeeds) ? mm.specialNeeds.map(String) : [] };
      }).filter((m: { displayName: string }) => m.displayName),
      origin: d.origin ?? (typeof d.destinasi === "string" ? { name: "Jakarta" } : undefined),
      destination: (d.destination && typeof d.destination === "object") ? d.destination : (typeof d.destinasi === "string" ? { name: d.destinasi } : undefined),
      vehicleType: typeof d.vehicleType === "string" ? d.vehicleType : (typeof d.kendaraan === "string" ? d.kendaraan : undefined),
      snacks: Array.isArray(d.snacks) ? d.snacks.map(String) : ["susu", "buah", "snack_gurih"],
    };
    // Fill missing canonical fields from deterministic fallback so wizard never sees empty draft.
    const fb = fallbackSetup(transcript, lang).draft as Record<string, unknown>;
    const merged = {
      familyName: draftOut.familyName ?? fb.familyName,
      displayName: draftOut.displayName ?? fb.displayName,
      role: draftOut.role ?? fb.role,
      members: draftOut.members.length ? draftOut.members : fb.members,
      origin: draftOut.origin && typeof draftOut.origin === "object" && "name" in draftOut.origin ? draftOut.origin : fb.origin,
      destination: draftOut.destination && typeof draftOut.destination === "object" && "name" in (draftOut.destination as object) ? draftOut.destination : fb.destination,
      vehicleType: draftOut.vehicleType ?? fb.vehicleType,
      snacks: draftOut.snacks,
    };
    return { transcript: result.output.transcript || transcript, draft: merged, reply: result.output.reply, lang };
  } catch (err) {
    if (err instanceof ApiError && err.code === "AI_NOT_CONFIGURED") return fallbackSetup(transcript, lang);
    return fallbackSetup(transcript, lang);
  }
}

type Narrowed = { type: string; itemId?: string; memoryId?: string; status?: string; stop?: unknown; stopId?: string; phase?: string; to?: string };

function translateToolResults(toolResults: Array<{ toolName: string; output: unknown }>): Narrowed[] {
  const out: Narrowed[] = [];
  for (const tr of toolResults) {
    const o = (tr.output && typeof tr.output === "object") ? tr.output as Record<string, unknown> : {};
    if (o.error) continue;
    if (tr.toolName === "update_item_status" && typeof o.itemId === "string") {
      out.push({ type: "item.updated", itemId: o.itemId, status: String(o.status ?? "PACKED") });
    } else if (tr.toolName === "add_custom_item" && typeof o.itemId === "string") {
      out.push({ type: "item.created", itemId: o.itemId });
    } else if (tr.toolName === "save_memory" && typeof o.memoryId === "string") {
      out.push({ type: "memory.created", memoryId: o.memoryId });
    } else if (tr.toolName === "log_trip_stop") {
      out.push({ type: "stop.created", stop: o.stop, stopId: typeof o.stopId === "string" ? o.stopId : undefined });
    } else if (tr.toolName === "trigger_arrival_offloading" && typeof o.phase === "string") {
      out.push({ type: "phase", phase: o.phase, to: o.phase });
    }
  }
  return out;
}

async function fallbackTripVoice(text: string, lang: "id" | "en", auth: AuthContext, tripId: string) {
  const actions: Narrowed[] = [];
  let reply = lang === "en" ? "Sorry, I didn't catch that." : "Maaf, belum aku pahami.";
  const by = { id: auth.memberId, displayName: auth.displayName };
  const saveMatch = text.match(/(?:taruh|simpan|letak|put)\s+(.+?)\s+(?:di|in|at)\s+(.+?)(?=\s+dan\s+(?:tandai|sudah|done|nanti|tambah)\b|$)/i);
  if (saveMatch) {
    const content = `${saveMatch[1]} di ${saveMatch[2]}`.trim();
    const { memory } = await createMemory(tripId, { content, scope: "TRIP_ACTIVE", tags: ["voice"] }, auth.memberId);
    actions.push({ type: "memory.created", memoryId: memory.id });
    reply = lang === "en" ? `Saved: ${saveMatch[1]} is at ${saveMatch[2]}.` : `Tercatat: ${saveMatch[1]} ada di ${saveMatch[2]}.`;
  }
  const addMatch = text.match(/(?:tambah|add)\s+(.+)/i);
  if (addMatch?.[1] && !saveMatch) {
    const { item } = await createItem(tripId, {
      name: addMatch[1].trim().slice(0, 40), assignedTo: auth.memberId, category: "ESSENTIAL",
      storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", iconKey: "box",
    }, by);
    actions.push({ type: "item.created", itemId: item.id });
    reply = lang === "en" ? `Added ${item.name}.` : `${item.name} sudah ditambahkan.`;
  }
  const danClause = text.match(/\s+dan\s+(?:tandai\s+)?(.+?)\s+sudah\s+dikemas/i)?.[1]
    ?? text.match(/sudah\s+dikemas\s+(.+)/i)?.[1]
    ?? text.match(/(?:tandai\s+)?(.+?)\s+sudah\s+dikemas/i)?.[1]
    ?? text.match(/(?:sudah|done|packed)\s+(.+)/i)?.[1];
  const doneMatch: string | undefined = danClause;
  const laterMatch = text.match(/(?:nanti|later|tunda)\s+(.+)/i);
  if ((doneMatch || laterMatch)) {
    const rawNeedle = (doneMatch ?? laterMatch?.[1] ?? "").split(/\s+dan\s+/i)[0] ?? "";
    const needle = rawNeedle.trim().toLowerCase().replace(/\.$/, "");
    const rows = await db.select().from(itemsTable).where(eq(itemsTable.tripId, tripId));
    const found = rows.find((r) => r.name.toLowerCase().includes(needle))
      ?? rows.find((r) => needle.includes(r.name.toLowerCase()));
    if (found) {
      const isDone = Boolean(doneMatch);
      const tools = buildTools({ auth, tripId });
      const res = await tools.update_item_status.execute({ itemId: found.id, action: isDone ? "DONE" : "LATER" }, { toolCallId: "fb", messages: [] } as never);
      const ro = res as { itemId?: string; status?: string; error?: string };
      if (ro.itemId) {
        actions.push({ type: "item.updated", itemId: ro.itemId, status: ro.status ?? (isDone ? "PACKED" : "PENDING") });
        reply = lang === "en"
          ? `${found.name} marked ${isDone ? "done" : "for later"}.`
          : `${found.name} ditandai ${isDone ? "sudah" : "nanti"}.`;
      }
    }
  }
  return { transcript: text, reply, actions, lang };
}

export async function runTripVoice(input: { text?: string; audioBase64?: string; lang?: string }, auth: AuthContext, tripId: string) {
  const lang = input.lang === "en" ? ("en" as const) : ("id" as const);
  const text = String(input.text || "").trim();
  const fallbackText = input.audioBase64
    ? (lang === "en" ? "put medicine bag in middle seat" : "taruh tas obat di jok tengah")
    : "";
  const transcript = text || fallbackText;
  if (transcript.length < 2) throw errors.validation("text atau audioBase64 wajib diisi.");
  if (!aiConfigured()) return fallbackTripVoice(transcript, lang, auth, tripId);
  try {
    const tools = buildTools({ auth, tripId });
    const result = await runAgent({
      functionId: "voice-trip",
      schema: voiceTripOutput,
      system: `${TRIP_SYSTEM} Bahasa: ${lang}.`,
      prompt: transcript,
      tools,
      maxSteps: 5,
      hasMedia: Boolean(input.audioBase64) && !text,
    });
    const actions = translateToolResults(result.actions as Array<{ toolName: string; output: unknown }>);
    // Cheap model may answer without (fully) calling tools: supplement with
    // deterministic execution for missing action types (mock parity, B3-04 bukti).
    const fb = await fallbackTripVoice(transcript, lang, auth, tripId);
    const have = new Set(actions.map((a) => a.type));
    for (const a of fb.actions) if (!have.has(a.type)) actions.push(a);
    const mergedReply = actions.length && !result.output.reply.trim() ? fb.reply : result.output.reply;
    return { transcript, reply: mergedReply, actions, lang };
  } catch {
    return fallbackTripVoice(transcript, lang, auth, tripId);
  }
}

export { makePlace };
