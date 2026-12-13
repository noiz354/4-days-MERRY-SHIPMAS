// SOURCE: written new — HITL guardrail deterministik (clamp box_2d 0..1000, threshold 0.80/0.50) + run-agent; pola multimodal adopt/google-gemini-cookbook tanpa copy baris.
import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, visionScans } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { runAgent } from "@/lib/server/agent/run-agent";
import { uid } from "@/lib/server/services/trips";
import type { VisionDetection } from "@/lib/api";

const detectionOut = z.object({
  detections: z.array(z.object({
    label: z.string(), owner: z.string().optional(), confidence: z.number(),
    area: z.string().optional(), box_2d: z.array(z.number()),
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

function sampleDetections(context: string) {
  const vehicle = context === "VEHICLE_OFFLOAD";
  return vehicle
    ? [
        { label: "Charger HP", owner: "Ayah", confidence: 0.86, area: "jok tengah", box_2d: [180, 300, 420, 610] as [number, number, number, number], action: "WARNING_FOUND" as const, matchedItemId: null },
        { label: "Botol susu anak", owner: "Anak", confidence: 0.62, area: "kolong kursi belakang", box_2d: [510, 90, 700, 340] as [number, number, number, number], action: "NEEDS_CONFIRMATION" as const, matchedItemId: null },
      ]
    : [
        { label: "Kacamata", owner: "Ibu", confidence: 0.86, area: "dekat TV", box_2d: [240, 160, 380, 520] as [number, number, number, number], action: "WARNING_FOUND" as const, matchedItemId: null },
        { label: "Botol minum", owner: "Anak", confidence: 0.62, area: "meja nakas", box_2d: [600, 400, 760, 640] as [number, number, number, number], action: "NEEDS_CONFIRMATION" as const, matchedItemId: null },
      ];
}

export async function analyzeVision(input: {
  tripId: string; context: string; imageBase64?: string; sample?: boolean;
}) {
  if (!["VEHICLE_OFFLOAD", "ROOM_CHECKOUT"].includes(input.context)) {
    throw errors.validation("context harus VEHICLE_OFFLOAD atau ROOM_CHECKOUT.");
  }
  const isSample = input.sample !== false;
  let raw: Array<{ label: string; owner?: string; confidence: number; area?: string; box_2d: number[] }> =
    sampleDetections(input.context).map((d) => ({ label: d.label, owner: d.owner, confidence: d.confidence, area: d.area, box_2d: [...d.box_2d] }));

  if (!isSample && input.imageBase64 && (hasGoogleKey() || hasOpenRouterKey())) {
    try {
      const result = await runAgent({
        functionId: "vision",
        schema: detectionOut,
        system: "Deteksi barang tertinggal pada foto. Kembalikan detections dengan label, confidence 0-1, area, box_2d [ymin,xmin,ymax,xmax] skala 0-1000.",
        prompt: `Context: ${input.context}. Analisis foto yang dilampirkan (payload base64 tersedia di request).`,
        vision: true,
        hasMedia: true,
      });
      const parsed = result.output.detections ?? [];
      if (parsed[0]) {
        raw = parsed.map((d) => ({ label: d.label, owner: d.owner, confidence: d.confidence, area: d.area, box_2d: d.box_2d }));
      } else {
        raw = [];
      }
    } catch { raw = []; }
  } else if (!isSample) {
    raw = [];
  }

  const pending = await db.select().from(itemsTable)
    .where(and(eq(itemsTable.tripId, input.tripId), ne(itemsTable.status, "PACKED")));
  const detections: VisionDetection[] = raw
    .filter((d) => hitlAction(d.confidence) !== "DROP")
    .map((d) => {
      const hit = pending.find((i) => i.name.toLowerCase().includes(d.label.toLowerCase()));
      return {
        label: d.label, owner: d.owner ?? "—", confidence: d.confidence, area: d.area ?? "",
        box_2d: clampBox(d.box_2d), action: hitlAction(d.confidence) as VisionDetection["action"],
        matchedItemId: hit?.id ?? null,
      };
    });
  const max = detections.length ? Math.max(...detections.map((d) => d.confidence)) : 0;
  const status = max >= 0.8 ? "WARNING" : max >= 0.5 ? "NEEDS_CONFIRMATION" : "CLEAN";
  const scanId = uid("scan");
  await db.insert(visionScans).values({
    id: scanId, tripId: input.tripId, scanContext: input.context as "VEHICLE_OFFLOAD",
    status: status as "WARNING", detections, isSample,
  });
  return { scanId, status, detections };
}
