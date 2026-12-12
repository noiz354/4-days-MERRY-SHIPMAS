"use client";

import { useEffect, useRef } from "react";
import { api } from "@/lib/api";

/**
 * Adapted from `adopt/buildsense-ai-sumi/lib/use-ui-events.ts`.
 * One EventSource per trip: dedupe by event id, exponential-backoff reconnect,
 * and clean teardown. Callers decide what each event means.
 */
export type TripEvent = { id: string; event: string; data: unknown };

export type UseTripEventsOptions = {
  tripId: string | null;
  token: string | null;
  enabled?: boolean;
  onEvent: (event: TripEvent) => void;
};

const EVENT_NAMES = [
  "item.updated",
  "item.created",
  "item.deleted",
  "trip.phase",
  "trip.connect",
  "member.joined",
  "plan.generated",
  "memory.created",
  "stop.created",
  "stop.updated",
  "alert.triggered",
] as const;

function parseData(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export function useTripEvents({
  tripId,
  token,
  enabled = true,
  onEvent,
}: UseTripEventsOptions): void {
  const handler = useRef(onEvent);

  useEffect(() => {
    handler.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!enabled || !tripId || !token || typeof window === "undefined") return;

    let source: EventSource | null = null;
    let timer: number | null = null;
    let attempt = 0;
    let disposed = false;
    const seen = new Set<string>();
    const url = api.tripEventsUrl(tripId, token);

    const handle = (event: Event) => {
      if (!(event instanceof MessageEvent) || typeof event.data !== "string") {
        return;
      }
      if (event.lastEventId && seen.has(event.lastEventId)) return;
      if (event.lastEventId) seen.add(event.lastEventId);
      handler.current({
        id: event.lastEventId,
        event: event.type,
        data: parseData(event.data),
      });
    };

    const connect = () => {
      source = new EventSource(url);
      for (const name of EVENT_NAMES) source.addEventListener(name, handle);
      source.onopen = () => {
        attempt = 0;
      };
      source.onerror = () => {
        source?.close();
        source = null;
        if (disposed) return;
        attempt += 1;
        const delay = Math.min(3000 * 2 ** (attempt - 1), 30_000);
        timer = window.setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      disposed = true;
      if (timer !== null) window.clearTimeout(timer);
      source?.close();
    };
  }, [enabled, tripId, token]);
}
