// SOURCE: written new — HITL guardrail deterministik (clamp box_2d 0..1000, threshold 0.80/0.50) + multimodal run-agent.
import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, members as membersTable, visionScans } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { parseImageBase64 } from "@/lib/server/agent/media";
import { runAgent } from "@/lib/server/agent/run-agent";
import { recordFallbackTrace } from "@/lib/server/agent/telemetry";
import { uid } from "@/lib/server/services/trips";
import type { VisionDetection } from "@/lib/api";

const detectionOut = z.object({
  detections: z.array(z.object({
    label: z.string(),
    owner: z.string().optional(),
    confidence: z.number(),
    area: z.string().optional(),
    box_2d: z.array(z.number()),
  })),
}).passthrough();

export function hitlAction(confidence: number): "WARNING_FOUND" | "NEEDS_CONFIRMATION" | "DROP" {
  if (confidence >= 0.8) return "WARNING_FOUND";
  if (confidence >= 0.5) return "NEEDS_CONFIRMATION";
  return "DROP";
}

export function clampBox(box: number[]): [number, number, number, number] {
  const c = (v: number) => Math.min(1000, Math.max(0, v));
  return [c(box[0] ?? 0), c(box[1] ?? 0), c(box[2] ?? 0), c(box[3] ?? 0)];
}

export function shouldUseSampleVision(input: { sample?: boolean; imageBase64?: string }): boolean {
  if (input.sample === true) return true;
  if (input.sample === false) return false;
  return !input.imageBase64?.trim();
}

export function matchPendingItem<T extends { id: string; name: string }>(
  label: string,
  pending: T[],
): T | null {
  const norm = label.trim().toLowerCase();
  if (!norm) return null;
  const direct = pending.find(
    (item) => item.name.toLowerCase().includes(norm) || norm.includes(item.name.toLowerCase()),
  );
  if (direct) return direct;
  const tokens = norm.split(/\W+/).filter((t) => t.length >= 3);
  if (!tokens.length) return null;
  let best: { item: T; hits: number } | null = null;
  for (const item of pending) {
    const hay = item.name.toLowerCase();
    const hits = tokens.filter((t) => hay.includes(t)).length;
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { item, hits };
    }
  }
  return best?.item ?? null;
}

function sampleDetections(context: string): Array<{
  label: string; owner: string; confidence: number; area: string; box_2d: [number, number, number, number];
}> {
  const vehicle = context === "VEHICLE_OFFLOAD";
  return vehicle
    ? [
        { label: "Charger HP", owner: "Ayah", confidence: 0.86, area: "jok tengah", box_2d: [180, 300, 420, 610] },
        { label: "Botol susu anak", owner: "Anak", confidence: 0.62, area: "kolong kursi belakang", box_2d: [510, 90, 700, 340] },
      ]
    : [
        { label: "Kacamata", owner: "Ibu", confidence: 0.86, area: "dekat TV", box_2d: [240, 160, 380, 520] },
        { label: "Botol minum", owner: "Anak", confidence: 0.62, area: "meja nakas", box_2d: [600, 400, 760, 640] },
      ];
}

const VISION_SYSTEM = [
  "Kamu adalah agen Vision Sweep untuk perjalanan keluarga.",
  "Analisis foto yang dilampirkan secara jujur dan deteksi barang pribadi/perjalanan yang berisiko tertinggal",
  "(mis. charger, HP, dompet, kacamata, botol minum, tas obat, mainan, jaket, payung, kunci, koper, tas kecil).",
  "Jangan mengarang barang yang tidak terlihat di foto. Jika area bersih dari barang tertinggal, kembalikan detections: [].",
  "Untuk setiap barang yang terlihat, kembalikan:",
  "label (nama barang singkat bahasa Indonesia), owner (nama anggota keluarga jika cocok dengan daftar pending, atau '-'),",
  "confidence (0.0 sampai 1.0), area (posisi di foto, mis. 'jok tengah' / 'meja nakas'),",
  "box_2d ([ymin, xmin, ymax, xmax] dalam skala integer 0-1000).",
].join(" ");

export async function analyzeVision(input: {
  tripId: string;
  context: string;
  imageBase64?: string;
  sample?: boolean;
}): Promise<{
  scanId: string;
  status: "WARNING" | "NEEDS_CONFIRMATION" | "CLEAN";
  detections: VisionDetection[];
  source: "vlm" | "sample" | "empty";
}> {
  if (!["VEHICLE_OFFLOAD", "ROOM_CHECKOUT"].includes(input.context)) {
    throw errors.validation("context harus VEHICLE_OFFLOAD atau ROOM_CHECKOUT.");
  }

  const pending = await db.select().from(itemsTable)
    .where(and(eq(itemsTable.tripId, input.tripId), ne(itemsTable.status, "PACKED")));
  const roster = await db.select({ id: membersTable.id, displayName: membersTable.displayName })
    .from(membersTable)
    .where(eq(membersTable.tripId, input.tripId));
  const ownerById = new Map(roster.map((m) => [m.id, m.displayName]));

  const isSample = shouldUseSampleVision(input);
  let raw: Array<{ label: string; owner?: string; confidence: number; area?: string; box_2d: number[] }> = [];
  let source: "vlm" | "sample" | "empty" = "empty";

  if (isSample) {
    raw = sampleDetections(input.context).map((d) => ({
      label: d.label, owner: d.owner, confidence: d.confidence, area: d.area, box_2d: [...d.box_2d],
    }));
    source = "sample";
    recordFallbackTrace("vision", `sample-photo (${input.context})`);
  } else {
    const parsedImage = input.imageBase64 ? parseImageBase64(input.imageBase64) : null;
    if (parsedImage && (hasGoogleKey() || hasOpenRouterKey())) {
      const pendingSummary = pending.slice(0, 15).map((item) => ({
        name: item.name,
        owner: ownerById.get(item.assignedTo) ?? "—",
        zone: item.storageZone,
        note: item.locationNote ?? "",
      }));
      try {
        const result = await runAgent({
          functionId: "vision",
          schema: detectionOut,
          system: VISION_SYSTEM,
          prompt: [
            `Context pemindaian: ${input.context}.`,
            `Daftar barang belum dikemas (referensi untuk mencocokkan label & owner): ${JSON.stringify(pendingSummary)}.`,
            "Periksa foto terlampir dengan cermat dan kembalikan hanya barang yang benar-benar tampak di foto.",
          ].join("\n"),
          attachments: [{ kind: "image", data: parsedImage.data, mediaType: parsedImage.mediaType }],
          vision: true,
          hasMedia: true,
        });
        const parsed = result.output.detections ?? [];
        raw = parsed.map((d) => ({
          label: d.label, owner: d.owner, confidence: d.confidence, area: d.area, box_2d: d.box_2d,
        }));
        source = "vlm";
      } catch {
        raw = [];
        source = "empty";
        recordFallbackTrace("vision", "vlm-error-empty");
      }
    } else {
      raw = [];
      source = "empty";
      recordFallbackTrace("vision", parsedImage ? "ai-unconfigured" : "no-image");
    }
  }

  const detections: VisionDetection[] = raw
    .filter((d) => hitlAction(d.confidence) !== "DROP")
    .map((d) => {
      const hit = matchPendingItem(d.label, pending);
      const ownerFromHit = hit ? ownerById.get(hit.assignedTo) : undefined;
      return {
        label: d.label,
        owner: (d.owner && d.owner !== "-" ? d.owner : ownerFromHit) ?? "—",
        confidence: d.confidence,
        area: d.area ?? "",
        box_2d: clampBox(d.box_2d),
        action: hitlAction(d.confidence) as VisionDetection["action"],
        matchedItemId: hit?.id ?? null,
      };
    });

  const max = detections.length ? Math.max(...detections.map((d) => d.confidence)) : 0;
  const status: "WARNING" | "NEEDS_CONFIRMATION" | "CLEAN" =
    max >= 0.8 ? "WARNING" : max >= 0.5 ? "NEEDS_CONFIRMATION" : "CLEAN";
  const scanId = uid("scan");
  await db.insert(visionScans).values({
    id: scanId,
    tripId: input.tripId,
    scanContext: input.context as "VEHICLE_OFFLOAD",
    status: status as "WARNING",
    detections,
    isSample,
  });
  return { scanId, status, detections, source };
}
