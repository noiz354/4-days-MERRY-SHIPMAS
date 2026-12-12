"use client";

import { useEffect, useRef } from "react";
import { api } from "@/lib/api";

/**
 * Adapted from `adopt/buildsense-ai-sumi/lib/use-ui-events.ts`.
 * One EventSource per trip: dedupe by event id, exponential-backoff reconnect,
 * a 5 s polling fallback while disconnected, and clean teardown.
 * Callers decide what each event means.
 */
export type TripEvent = { id: string; event: string; data: unknown };

export type TripEventStatus = "connecting" | "live" | "lost";

export type UseTripEventsOptions = {
  tripId: string | null;
  token: string | null;
  enabled?: boolean;
  onEvent: (event: TripEvent) => void;
  /** Fires on every successful open; `reconnected` is true after an error. */
  onOpen?: (info: { reconnected: boolean }) => void;
  onStatus?: (status: TripEventStatus) => void;
  /** Polling fallback invoked every 5 s while the stream is down. */
  onPoll?: () => void;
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

const POLL_MS = 5000;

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
  onOpen,
  onStatus,
  onPoll,
}: UseTripEventsOptions): void {
  const callbacks = useRef({ onEvent, onOpen, onStatus, onPoll });

  useEffect(() => {
    callbacks.current = { onEvent, onOpen, onStatus, onPoll };
  }, [onEvent, onOpen, onStatus, onPoll]);

  useEffect(() => {
    if (!enabled || !tripId || !token || typeof window === "undefined") return;

    let source: EventSource | null = null;
    let timer: number | null = null;
    let poll: number | null = null;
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
      callbacks.current.onEvent({
        id: event.lastEventId,
        event: event.type,
        data: parseData(event.data),
      });
    };

    const stopPolling = () => {
      if (poll !== null) window.clearInterval(poll);
      poll = null;
    };

    const startPolling = () => {
      const { onPoll } = callbacks.current;
      if (poll !== null || !onPoll) return;
      poll = window.setInterval(() => callbacks.current.onPoll?.(), POLL_MS);
    };

    const connect = () => {
      callbacks.current.onStatus?.("connecting");
      startPolling();
      source = new EventSource(url);
      for (const name of EVENT_NAMES) source.addEventListener(name, handle);
      source.onopen = () => {
        const reconnected = attempt > 0;
        attempt = 0;
        stopPolling();
        callbacks.current.onStatus?.("live");
        callbacks.current.onOpen?.({ reconnected });
      };
      source.onerror = () => {
        source?.close();
        source = null;
        if (disposed) return;
        callbacks.current.onStatus?.("lost");
        startPolling();
        attempt += 1;
        const delay = Math.min(3000 * 2 ** (attempt - 1), 30_000);
        timer = window.setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      disposed = true;
      if (timer !== null) window.clearTimeout(timer);
      stopPolling();
      source?.close();
    };
  }, [enabled, tripId, token]);
}
