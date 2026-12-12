import type { PhaseT, Stop } from "@/lib/types";

const PHASES: readonly PhaseT[] = [
  "DRAFT",
  "PRE_DEPARTURE",
  "TRANSIT",
  "ARRIVAL_OFFLOADING",
  "STAY",
  "PRE_CHECKOUT",
  "FINAL_SWEEP",
  "COMPLETED",
];

function isPhaseValue(value: unknown): value is PhaseT {
  return PHASES.some((phase) => phase === value);
}

export const MAX_TRANSCRIPT_LENGTH = 2000;

/** Strip ASCII control chars, collapse whitespace, and cap at 2000 chars. */
export function sanitizeTranscript(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.slice(0, MAX_TRANSCRIPT_LENGTH);
}

/** Convert a recorded audio Blob into a raw base64 payload (no data-URL prefix). */
export function audioBlobToBase64(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("FileReader error"));
    reader.readAsDataURL(blob);
  });
}

export type OfflineVoiceCommand = {
  action: "DONE" | "LATER";
  needle: string | null;
};

/** Offline parser for basic DONE / LATER commands (`sudah`/`done`, `nanti`/`later`). */
export function parseOfflineVoiceCommand(
  raw: string,
): OfflineVoiceCommand | null {
  const text = sanitizeTranscript(raw);
  if (!text) return null;
  const doneMatch = text.match(/^(?:sudah|done|packed|beres)(?:\s+(.+))?$/i);
  if (doneMatch) {
    return { action: "DONE", needle: doneMatch[1]?.trim() || null };
  }
  const laterMatch = text.match(/^(?:nanti|later|tunda)(?:\s+(.+))?$/i);
  if (laterMatch) {
    return { action: "LATER", needle: laterMatch[1]?.trim() || null };
  }
  return null;
}

export type NarrowedVoiceAction =
  | { type: "item.updated"; itemId: string; status: "PENDING" | "PACKED" }
  | { type: "item.created"; itemId: string }
  | { type: "memory.created"; memoryId: string }
  | { type: "stop.created"; stop: Stop | null; stopId: string | null }
  | { type: "stop.updated"; stop: Stop | null; stopId: string | null }
  | { type: "phase"; phase: PhaseT };

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function asStop(value: unknown): Stop | null {
  const candidate = asRecord(value);
  if (candidate === null) return null;
  if (typeof candidate.id !== "string" || typeof candidate.tripId !== "string") {
    return null;
  }
  if (
    candidate.status !== "ACTIVE" &&
    candidate.status !== "COMPLETED" &&
    candidate.status !== "PLANNED"
  ) {
    return null;
  }
  return candidate as Stop;
}

/** Narrow untyped `actions[]` from `POST /voice`; unknown entries are ignored. */
export function narrowVoiceActions(raw: unknown): NarrowedVoiceAction[] {
  if (!Array.isArray(raw)) return [];
  const result: NarrowedVoiceAction[] = [];
  for (const entry of raw) {
    const rec = asRecord(entry);
    if (!rec || typeof rec.type !== "string") continue;
    if (
      rec.type === "item.updated" &&
      typeof rec.itemId === "string" &&
      (rec.status === "PACKED" || rec.status === "PENDING")
    ) {
      result.push({
        type: "item.updated",
        itemId: rec.itemId,
        status: rec.status,
      });
    } else if (rec.type === "item.created" && typeof rec.itemId === "string") {
      result.push({ type: "item.created", itemId: rec.itemId });
    } else if (rec.type === "memory.created") {
      result.push({
        type: "memory.created",
        memoryId: typeof rec.memoryId === "string" ? rec.memoryId : "",
      });
    } else if (rec.type === "stop.created" || rec.type === "stop.updated") {
      result.push({
        type: rec.type,
        stop: asStop(rec.stop),
        stopId: typeof rec.stopId === "string" ? rec.stopId : null,
      });
    } else if (rec.type === "phase" || rec.type === "trip.phase") {
      const next = isPhaseValue(rec.phase)
        ? rec.phase
        : isPhaseValue(rec.to)
          ? rec.to
          : null;
      if (next !== null) result.push({ type: "phase", phase: next });
    }
  }
  return result;
}
