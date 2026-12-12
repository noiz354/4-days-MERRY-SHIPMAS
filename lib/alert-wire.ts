import type { AlertLevel } from "@/lib/types";

/** What `Level3AlarmOverlay` / Level 2 banner need, narrowed from SSE `alert.triggered`. */
export type AlertPayload = {
  level: AlertLevel;
  title: string;
  message: string;
  itemId: string | null;
  itemName: string | null;
  ownerName: string | null;
  locationNote: string | null;
  alertKey: string;
  /** Set by a local trigger that wants `SAYA SADAR` to hand off to a Vision Sweep. */
  visionContext: "VEHICLE_OFFLOAD" | "ROOM_CHECKOUT" | null;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function level(value: unknown): AlertLevel | null {
  return value === 1 || value === 2 || value === 3 ? value : null;
}

/**
 * SSE `alert.triggered` carries `{ tripId, alert, at }`; a local trigger may pass
 * the bare `alert` object. Both shapes narrow to one `AlertPayload` or `null`.
 */
export function readAlertEvent(data: unknown): AlertPayload | null {
  const outer = record(data);
  if (outer === null) return null;
  const inner = record(outer.alert) ?? outer;
  const alertLevel = level(inner.level);
  if (alertLevel === null) return null;
  return {
    level: alertLevel,
    title: text(inner.title) ?? "",
    message: text(inner.message) ?? "",
    itemId: text(inner.itemId),
    itemName: text(inner.itemName),
    ownerName: text(inner.ownerName),
    locationNote: text(inner.locationNote),
    alertKey: text(inner.alertKey) ?? `alert_${alertLevel}`,
    visionContext: null,
  };
}

/** SSE replays the ring buffer on reconnect, so acknowledged keys persist. */
const SEEN_KEY = "pb.ackAlerts";
const SEEN_MAX = 60;

export function readSeen(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveSeen(keys: Set<string>): void {
  try {
    window.localStorage.setItem(
      SEEN_KEY,
      JSON.stringify([...keys].slice(-SEEN_MAX)),
    );
  } catch {
    /* storage unavailable: the in-memory set still dedupes this page view */
  }
}

/** Local trigger payload for `useAlertEscalation.trigger` (offline-capable). */export function buildLocalAlert(
  level: AlertLevel,
  copy: { title: string; message: string; item: string; owner: string; place: string },
  patch?: Partial<AlertPayload>,
): AlertPayload {
  return {
    level,
    title: copy.title,
    message: copy.message,
    itemId: null,
    itemName: copy.item,
    ownerName: copy.owner,
    locationNote: copy.place,
    alertKey: `local_l${level}_${Date.now()}`,
    visionContext: null,
    ...patch,
  };
}
