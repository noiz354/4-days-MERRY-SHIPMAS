"use client";

import { api } from "@/lib/api";
import type { Item, Member, Trip } from "@/lib/types";

/**
 * Local trip cache + the offline action queue (clientActionId dedupe).
 * Replayed actions reuse their original clientActionId, so a sync after
 * reconnect can never double-apply a tap.
 */
export type QueuedAction = {
  clientActionId: string;
  tripId: string;
  itemId: string;
  action: "DONE" | "LATER";
  createdAt: string;
};

export type CachedTrip = {
  trip: Trip;
  items: Item[];
  cachedAt: string;
  /** Optional extras so `/plan` can rebuild offline; older caches still work. */
  members?: Member[];
  me?: Pick<Member, "id" | "displayName" | "role" | "ageGroup">;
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

export function readQueue(): QueuedAction[] {
  return readJson<QueuedAction[]>(QUEUE_KEY, []);
}

export function enqueueAction(action: QueuedAction) {
  const queue = readQueue();
  if (!queue.some((item) => item.clientActionId === action.clientActionId)) {
    writeJson(QUEUE_KEY, [...queue, action]);
  }
}

export function cacheTrip(cached: CachedTrip) {
  const cache = readJson<Record<string, CachedTrip>>(CACHE_KEY, {});
  writeJson(CACHE_KEY, { ...cache, [cached.trip.id]: cached });
}

export function readCachedTrip(tripId: string): CachedTrip | null {
  return readJson<Record<string, CachedTrip>>(CACHE_KEY, {})[tripId] ?? null;
}

let flushing = false;

/** Replays queued taps in order; stops at the first network failure. */
export async function flushQueue() {
  if (flushing || typeof window === "undefined") return;
  if (!window.navigator.onLine) return;
  flushing = true;
  try {
    for (const action of readQueue()) {
      try {
        await api.pushAction(action);
        writeJson(
          QUEUE_KEY,
          readQueue().filter(
            (queued) => queued.clientActionId !== action.clientActionId,
          ),
        );
      } catch {
        break;
      }
    }
  } finally {
    flushing = false;
  }
}

let installed = false;

export function installQueueAutoSync() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("online", () => {
    void flushQueue();
  });
}
