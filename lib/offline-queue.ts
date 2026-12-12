"use client";

import { api, ApiError } from "@/lib/api";
import type { Item, Member, Stop, Trip } from "@/lib/types";

/**
 * Local trip cache + the offline action queue (clientActionId dedupe).
 * Queue behaviour adapted from
 * `adopt/smarts-uz-js-next-pwa-serwist/.../BackgroundSyncExample.tsx` L272–339:
 * one sequential flush, per-item outcomes, and a hard stop on network failure.
 */
export type QueuedAction = {
  clientActionId: string;
  tripId: string;
  itemId: string;
  action: "DONE" | "LATER";
  at: string;
};

export type CachedTrip = {
  trip: Trip;
  items: Item[];
  cachedAt: string;
  /** Optional extras so `/plan` and `/family` can rebuild offline; older caches still work. */
  members?: Member[];
  me?: Pick<Member, "id" | "displayName" | "role" | "ageGroup">;
  /** Brief 12: stops render from cache offline (older caches default to []). */
  stops?: Stop[];
};

export type FlushOptions = {
  /** Skip (and drop) an action whose item is already PACKED locally. */
  isPacked?: (itemId: string) => boolean;
  /** An action was dropped instead of sent (`gone` = 404 ITEM_NOT_FOUND). */
  onDrop?: (action: QueuedAction, reason: "gone" | "packed") => void;
  /** Fires after every persistence change, with the current queue. */
  onChange?: (queue: QueuedAction[]) => void;
};

const QUEUE_KEY = "pb.queue";
const CACHE_KEY = "pb.tripCache";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: callers keep working from memory */
  }
}

function isQueuedAction(value: unknown): value is QueuedAction {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.clientActionId === "string" &&
    typeof candidate.tripId === "string" &&
    typeof candidate.itemId === "string" &&
    (candidate.action === "DONE" || candidate.action === "LATER")
  );
}

/** Corrupt or non-array storage resets to `[]`. */
export function readQueue(): QueuedAction[] {
  if (typeof window === "undefined") return [];
  const raw = readJson<unknown>(QUEUE_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isQueuedAction);
}

function writeQueue(queue: QueuedAction[]) {
  writeJson(QUEUE_KEY, queue);
}

/** Last-wins per `itemId`, so a DONE after a LATER cannot replay the LATER. */
export function enqueueAction(action: QueuedAction): QueuedAction[] {
  const next = [
    ...readQueue().filter((queued) => queued.itemId !== action.itemId),
    action,
  ];
  writeQueue(next);
  return next;
}

export function cacheTrip(cached: CachedTrip) {
  const cache = readJson<Record<string, CachedTrip>>(CACHE_KEY, {});
  writeJson(CACHE_KEY, { ...cache, [cached.trip.id]: cached });
}

export function readCachedTrip(tripId: string): CachedTrip | null {
  return readJson<Record<string, CachedTrip>>(CACHE_KEY, {})[tripId] ?? null;
}

let flushing = false;

/**
 * Replays queued taps in order with their original `clientActionId`.
 * `deduped: true` counts as success; `404 ITEM_NOT_FOUND` drops and continues;
 * network / 5xx stops the loop so nothing is lost.
 */
export async function flushQueue(options: FlushOptions = {}): Promise<number> {
  if (flushing || typeof window === "undefined") return 0;
  if (!window.navigator.onLine) return 0;
  flushing = true;
  let sent = 0;
  let queue = readQueue();
  const remove = (action: QueuedAction) => {
    queue = queue.filter(
      (queued) => queued.clientActionId !== action.clientActionId,
    );
    writeQueue(queue);
    options.onChange?.(queue);
  };
  const drop = (action: QueuedAction, reason: "gone" | "packed") => {
    remove(action);
    options.onDrop?.(action, reason);
  };

  try {
    for (const action of queue) {
      if (options.isPacked?.(action.itemId)) {
        drop(action, "packed");
        continue;
      }
      try {
        await api.pushAction(action);
        sent += 1;
        remove(action);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          drop(action, "gone");
          continue;
        }
        break;
      }
    }
  } finally {
    flushing = false;
    options.onChange?.(readQueue());
  }
  return sent;
}

let installed = false;

export function installQueueAutoSync() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("online", () => {
    void flushQueue();
  });
}
