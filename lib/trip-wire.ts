import type { Item, PhaseT, Stop } from "@/lib/types";

/** Narrow the untyped SSE payloads without `any`. Trusted after these checks. */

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

const STATUSES: readonly Stop["status"][] = ["ACTIVE", "COMPLETED", "PLANNED"];

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

export function isPhaseValue(value: unknown): value is PhaseT {
  return PHASES.some((phase) => phase === value);
}

export function readItemEvent(data: unknown): Item | null {
  const body = record(data);
  const item = record(body?.item);
  if (item === null) return null;
  if (typeof item.id !== "string" || typeof item.tripId !== "string") return null;
  if (item.status !== "PENDING" && item.status !== "PACKED") return null;
  return item as Item;
}

export function readStopEvent(data: unknown): Stop | null {
  const body = record(data);
  const stop = record(body?.stop);
  if (stop === null) return null;
  if (typeof stop.id !== "string" || typeof stop.tripId !== "string") return null;
  if (!STATUSES.some((status) => status === stop.status)) return null;
  // Wire shape (brief 12 audit): name/coords live under `place`. Validate it
  // here so a malformed payload cannot crash renderers at `stop.place.name`.
  const place = record(stop.place);
  if (place === null || typeof place.name !== "string") return null;
  if (typeof stop.plannedDurationMin !== "number") return null;
  return stop as Stop;
}

export function readItemId(data: unknown): string | null {
  const body = record(data);
  return typeof body?.itemId === "string" ? body.itemId : null;
}

export function readPhaseEvent(data: unknown): PhaseT | null {
  const body = record(data);
  return isPhaseValue(body?.phase) ? body.phase : null;
}

/**
 * SSE race rule: while a local action is in flight, an older `item.updated`
 * must not roll the optimistic card back.
 */
export function mergeItem(server: Item, local: Item | undefined): Item {
  if (local !== undefined && server.updatedAt < local.updatedAt) return local;
  return server;
}
