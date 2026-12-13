// SOURCE: written new — multimodal voice STT + trip context injection + tool-calling via run-agent.
import { z } from "zod";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, members as membersTable, trips as tripsTable } from "@/lib/server/db/schema";
import { eq } from "drizzle-orm";
import { ApiError, errors } from "@/lib/server/errors";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { parseAudioBase64 } from "@/lib/server/agent/media";
import { runAgent, type AgentAttachment } from "@/lib/server/agent/run-agent";
import { recordFallbackTrace } from "@/lib/server/agent/telemetry";
import { buildTools } from "@/lib/server/agent/tools";
import { resolveIconKey } from "@/lib/icon-keys";
import { createItem } from "@/lib/server/services/items";
import { createMemory } from "@/lib/server/services/memories";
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
      displayName: z.string(),
      role: z.string(),
      ageGroup: z.string(),
      specialNeeds: z.array(z.string()).optional(),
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
  "Kamu adalah asisten voice setup trip keluarga.",
  "Jika audio dilampirkan, transkripsikan ucapan pengguna secara akurat ke field `transcript` (jangan mengarang).",
  "Ekstrak data trip keluarga ke `draft` dengan key INGGRIS persis:",
  "familyName (string), displayName (mis. 'Ayah'/'Ibu'), role ('ayah'|'ibu'),",
  "members: [{displayName, role, ageGroup:'ADULT'|'KID', specialNeeds:string[]}],",
  "origin:{name,lat,lng}, destination:{name,lat,lng}, vehicleType (MPV/SUV/Sedan/Kereta/Pesawat),",
  "snacks subset ['susu','buah','snack_gurih'].",
  "Jangan pakai key bahasa Indonesia (nama_keluarga/destinasi/kendaraan TIDAK valid).",
  "Balas dalam format JSON terstruktur dengan `reply` singkat 1 kalimat ramah.",
].join(" ");

const TRIP_SYSTEM = [
  "Kamu adalah asisten packing walkie-talkie keluarga yang cerdas.",
  "Jika audio dilampirkan, transkripsikan ucapan pengguna apa adanya ke field `transcript`.",
  "WAJIB panggil tools nyata yang sesuai untuk setiap aksi yang diminta pengguna:",
  "- update_item_status (WAJIB pakai `itemId` persis dari daftar barang di konteks trip)",
  "- save_memory (menyimpan lokasi barang, mis. 'tas obat di jok tengah')",
  "- add_custom_item (menambah barang baru, ADULT only)",
  "- ask_memory / recall_past_trips (menjawab pertanyaan lokasi barang / pengalaman trip lalu)",
  "- log_trip_stop (mencatat rest area/SPBU, ADULT only)",
  "- trigger_arrival_offloading (pindah fase trip, ADULT only)",
  "- get_live_weather_and_geocode (cek cuaca rute)",
  "- dispatch_escalation_alert (picu alarm eskalasi, ADULT only)",
  "Kamu boleh memanggil beberapa tools sekaligus dalam satu perintah. Balas `reply` maksimal 1-2 kalimat singkat yang jelas untuk dibacakan TTS.",
].join(" ");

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
    destination: lower.includes("lembang")
      ? { name: "Lembang", lat: -6.8118, lng: 107.6175 }
      : { name: "Bandung", lat: -6.9175, lng: 107.6191 },
    vehicleType: lower.includes("kereta") ? "Kereta" : lower.includes("pesawat") ? "Pesawat" : "MPV",
    snacks: ["susu", "buah", "snack_gurih"],
  };
  return {
    transcript: text,
    draft,
    reply: isEn
      ? "Filled trip details from your note. Adjust anything you like."
      : "Data perjalanan sudah diisi. Silakan sesuaikan bila perlu.",
    lang,
  };
}

export async function runSetupVoice(input: {
  text?: string;
  audioBase64?: string;
  audioMimeType?: string;
  lang?: string;
}) {
  const lang = input.lang === "en" ? ("en" as const) : ("id" as const);
  const text = String(input.text || "").trim();
  const parsedAudio = input.audioBase64 ? parseAudioBase64(input.audioBase64, input.audioMimeType) : null;
  if (text.length < 2 && !parsedAudio) {
    throw errors.validation("text atau audioBase64 wajib diisi.");
  }

  if (!aiConfigured()) {
    if (!text) {
      recordFallbackTrace("voice-setup", "audio-only-unconfigured");
      throw new ApiError(
        503,
        "AI_NOT_CONFIGURED",
        lang === "en"
          ? "Server audio STT requires an AI provider key. Please type your trip details instead."
          : "Transkripsi audio server membutuhkan API key AI. Silakan isi detail perjalanan secara manual.",
      );
    }
    recordFallbackTrace("voice-setup", "text-fallback-unconfigured");
    return fallbackSetup(text, lang);
  }

  const attachments: AgentAttachment[] = parsedAudio && !text
    ? [{ kind: "file", data: parsedAudio.data, mediaType: parsedAudio.mediaType }]
    : [];

  try {
    const result = await runAgent({
      functionId: "voice-setup",
      schema: voiceSetupOutput,
      system: `${SETUP_SYSTEM} Bahasa: ${lang}.`,
      prompt: text || (lang === "en"
        ? "Transcribe the attached voice recording accurately and extract the family trip setup draft."
        : "Transkripsikan rekaman suara terlampir dengan akurat lalu ekstrak draft setup perjalanan keluarga."),
      attachments,
      hasMedia: attachments.length > 0,
    });
    const d = result.output.draft as Record<string, unknown>;
    const draftOut = {
      familyName: typeof d.familyName === "string" && d.familyName.trim()
        ? d.familyName.trim()
        : (typeof d.nama_keluarga === "string" ? `Keluarga ${String(d.nama_keluarga).replace(/^keluarga\s+/i, "")}` : undefined),
      displayName: typeof d.displayName === "string" && d.displayName.trim()
        ? d.displayName.trim()
        : (typeof d.sumber_informasi === "string" ? d.sumber_informasi : undefined),
      role: typeof d.role === "string" && d.role.trim() ? d.role.trim().toLowerCase() : undefined,
      members: ((Array.isArray(d.members) ? d.members : (Array.isArray(d.anggota_keluarga) ? d.anggota_keluarga : [])) as unknown[]).map((m: unknown) => {
        const mm = (m && typeof m === "object") ? m as Record<string, unknown> : {};
        const dn = String(mm.displayName ?? mm.peran ?? "").trim();
        const roleRaw = String(mm.role ?? mm.peran ?? "").toLowerCase().trim();
        const ageGroup = String(mm.ageGroup ?? (roleRaw.includes("anak") || roleRaw.includes("kid") ? "KID" : "ADULT"));
        return {
          displayName: dn,
          role: roleRaw || dn.toLowerCase(),
          ageGroup,
          specialNeeds: Array.isArray(mm.specialNeeds) ? mm.specialNeeds.map(String) : [],
        };
      }).filter((m: { displayName: string }) => m.displayName),
      origin: d.origin && typeof d.origin === "object" && "name" in d.origin
        ? d.origin
        : (typeof d.asal === "string" ? { name: d.asal } : undefined),
      destination: d.destination && typeof d.destination === "object" && "name" in d.destination
        ? d.destination
        : (typeof d.destinasi === "string" ? { name: d.destinasi } : undefined),
      vehicleType: typeof d.vehicleType === "string" && d.vehicleType.trim()
        ? d.vehicleType.trim()
        : (typeof d.kendaraan === "string" ? d.kendaraan : undefined),
      snacks: Array.isArray(d.snacks) && d.snacks.length > 0 ? d.snacks.map(String) : ["susu", "buah", "snack_gurih"],
    };

    const resolvedTranscript = (result.output.transcript || text).trim();
    const fb = fallbackSetup(resolvedTranscript, lang).draft as Record<string, unknown>;
    const merged = {
      familyName: draftOut.familyName ?? (typeof fb.familyName === "string" ? fb.familyName : ""),
      displayName: draftOut.displayName ?? (typeof fb.displayName === "string" ? fb.displayName : ""),
      role: draftOut.role ?? (typeof fb.role === "string" ? fb.role : ""),
      members: draftOut.members.length ? draftOut.members : fb.members,
      origin: draftOut.origin ?? fb.origin,
      destination: draftOut.destination ?? fb.destination,
      vehicleType: draftOut.vehicleType ?? fb.vehicleType,
      snacks: draftOut.snacks,
    };
    return {
      transcript: resolvedTranscript,
      draft: merged,
      reply: result.output.reply,
      lang,
    };
  } catch (err) {
    if (!text) {
      recordFallbackTrace("voice-setup", "audio-stt-failed");
      if (err instanceof ApiError) throw err;
      throw new ApiError(
        502,
        "AI_STT_FAILED",
        lang === "en"
          ? "Could not transcribe audio right now. Please try again or type your details."
          : "Gagal mentranskripsi audio saat ini. Coba ulangi atau ketik detail perjalanan.",
      );
    }
    recordFallbackTrace("voice-setup", "text-fallback-on-error");
    return fallbackSetup(text, lang);
  }
}

type Narrowed = {
  type: string;
  itemId?: string;
  memoryId?: string;
  status?: string;
  stop?: unknown;
  stopId?: string;
  phase?: string;
  to?: string;
};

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

export function buildTripVoiceContextPrompt(input: {
  phase: string;
  origin: string;
  destination: string;
  speaker: { displayName: string; ageGroup: string };
  items: Array<{ id: string; name: string; status: string; storageZone: string; owner: string; locationNote?: string | null }>;
}): string {
  const itemLines = input.items
    .slice(0, 25)
    .map((i) => `- ${i.id}: "${i.name}" [${i.status}, ${i.storageZone}, milik ${i.owner}${i.locationNote ? `, catatan: ${i.locationNote}` : ""}]`)
    .join("\n");
  return [
    `Konteks trip saat ini:`,
    `- Rute: ${input.origin} → ${input.destination} | Fase: ${input.phase}`,
    `- Pembicara: ${input.speaker.displayName} (${input.speaker.ageGroup})`,
    `- Daftar barang (WAJIB gunakan itemId persis saat memanggil update_item_status):`,
    itemLines || "(belum ada barang)",
  ].join("\n");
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
    const itemName = addMatch[1].trim().slice(0, 40);
    const { item } = await createItem(tripId, {
      name: itemName,
      assignedTo: auth.memberId,
      category: "ESSENTIAL",
      storageZone: "CABIN",
      offloadPolicy: "MUST_OFFLOAD",
      iconKey: resolveIconKey(undefined, itemName),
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
  if (doneMatch || laterMatch) {
    const rawNeedle = (doneMatch ?? laterMatch?.[1] ?? "").split(/\s+dan\s+/i)[0] ?? "";
    const needle = rawNeedle.trim().toLowerCase().replace(/\.$/, "");
    const rows = await db.select().from(itemsTable).where(eq(itemsTable.tripId, tripId));
    const found = rows.find((r) => r.name.toLowerCase().includes(needle))
      ?? rows.find((r) => needle.includes(r.name.toLowerCase()));
    if (found) {
      const isDone = Boolean(doneMatch);
      const tools = buildTools({ auth, tripId });
      const res = await tools.update_item_status.execute(
        { itemId: found.id, action: isDone ? "DONE" : "LATER" },
        { toolCallId: "fb", messages: [] } as never,
      );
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

export async function runTripVoice(
  input: { text?: string; audioBase64?: string; audioMimeType?: string; lang?: string },
  auth: AuthContext,
  tripId: string,
) {
  const lang = input.lang === "en" ? ("en" as const) : ("id" as const);
  const text = String(input.text || "").trim();
  const parsedAudio = input.audioBase64 ? parseAudioBase64(input.audioBase64, input.audioMimeType) : null;
  if (text.length < 2 && !parsedAudio) {
    throw errors.validation("text atau audioBase64 wajib diisi.");
  }

  if (!aiConfigured()) {
    if (!text) {
      recordFallbackTrace("voice-trip", "audio-only-unconfigured");
      return {
        transcript: "",
        reply: lang === "en"
          ? "Audio transcription needs a configured AI provider. Please type your command."
          : "Transkripsi audio membutuhkan API key AI. Silakan ketik perintahmu.",
        actions: [] as Narrowed[],
        lang,
      };
    }
    recordFallbackTrace("voice-trip", "text-fallback-unconfigured");
    return fallbackTripVoice(text, lang, auth, tripId);
  }

  // Load real trip context so the LLM knows exact itemIds, phase, and owners for tool-calling.
  const [tripRows, itemRows, memberRows] = await Promise.all([
    db.select().from(tripsTable).where(eq(tripsTable.id, tripId)).limit(1),
    db.select().from(itemsTable).where(eq(itemsTable.tripId, tripId)),
    db.select().from(membersTable).where(eq(membersTable.tripId, tripId)),
  ]);
  const trip = tripRows[0];
  const ownerById = new Map(memberRows.map((m) => [m.id, m.displayName]));
  const contextBlock = buildTripVoiceContextPrompt({
    phase: trip?.phase ?? "PRE_DEPARTURE",
    origin: trip?.origin?.name ?? "Origin",
    destination: trip?.destination?.name ?? "Destination",
    speaker: { displayName: auth.displayName, ageGroup: auth.ageGroup },
    items: itemRows.map((i) => ({
      id: i.id,
      name: i.name,
      status: i.status,
      storageZone: i.storageZone,
      owner: ownerById.get(i.assignedTo) ?? "—",
      locationNote: i.locationNote,
    })),
  });

  const attachments: AgentAttachment[] = parsedAudio && !text
    ? [{ kind: "file", data: parsedAudio.data, mediaType: parsedAudio.mediaType }]
    : [];

  try {
    const tools = buildTools({ auth, tripId });
    const result = await runAgent({
      functionId: "voice-trip",
      schema: voiceTripOutput,
      system: `${TRIP_SYSTEM}\nBahasa respons: ${lang}.\n\n${contextBlock}`,
      prompt: text || (lang === "en"
        ? "Listen to the attached voice command, transcribe it into `transcript`, invoke the matching trip tools, and reply briefly."
        : "Dengarkan perintah suara terlampir, transkripsikan ke `transcript`, panggil tool trip yang sesuai, dan balas singkat."),
      attachments,
      tools,
      maxSteps: 5,
      hasMedia: attachments.length > 0,
    });
    const transcript = (result.output.transcript || text).trim();
    const actions = translateToolResults(result.actions as Array<{ toolName: string; output: unknown }>);
    // Supplement deterministic execution only if the LLM returned zero actions on a recognizable command.
    if (actions.length === 0 && transcript.length >= 2) {
      const fb = await fallbackTripVoice(transcript, lang, auth, tripId);
      for (const a of fb.actions) actions.push(a);
      const mergedReply = result.output.reply.trim() || fb.reply;
      return { transcript, reply: mergedReply, actions, lang };
    }
    return {
      transcript,
      reply: result.output.reply.trim() || (lang === "en" ? "Done." : "Siap, sudah dicatat."),
      actions,
      lang,
    };
  } catch {
    if (!text) {
      recordFallbackTrace("voice-trip", "audio-stt-failed");
      return {
        transcript: "",
        reply: lang === "en"
          ? "Could not process the audio right now. Please try again or type your command."
          : "Maaf, suara belum bisa diproses saat ini. Coba ulangi atau ketik perintah.",
        actions: [] as Narrowed[],
        lang,
      };
    }
    recordFallbackTrace("voice-trip", "text-fallback-on-error");
    return fallbackTripVoice(text, lang, auth, tripId);
  }
}

export { makePlace };
