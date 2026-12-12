"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { clearSession, readSession, type Session } from "@/lib/session";
import { mergeItem } from "@/lib/trip-wire";
import type { Item, Stop, TripBundle } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import {
  useTripEvents,
  type TripEvent,
  type TripEventStatus,
} from "@/lib/use-trip-events";
import { applyFamilyEvent, type FamilyBundleState } from "./family-event-handler";
import { persistFamilyTrip, readFamilyCache } from "./family-trip-cache";

export type FamilyReady = {
  status: "ready";
  tripId: string;
  token: string;
  bundle: TripBundle;
  items: Item[];
  stops: Stop[];
};

export type FamilyState = { status: "loading" } | { status: "error" } | FamilyReady;

export type FamilyTrip = {
  state: FamilyState;
  connection: TripEventStatus;
  online: boolean;
  retry: () => void;
};

function toReady(bundle: TripBundle, token: string): FamilyReady {
  return {
    status: "ready",
    tripId: bundle.trip.id,
    token,
    bundle,
    items: bundle.items,
    stops: bundle.stops,
  };
}

/**
 * `/family` data seam: one GET (offline cache fallback), SSE reconciliation.
 * `setState` inside the online-effect is deferred with `queueMicrotask`:
 * the React-compiler `set-state-in-effect` rule cannot distinguish an
 * external-system sync (the offline cache) from effect-mirrored state, and
 * the microtask keeps the sync out of the effect body without changing
 * ordering. Metrics are derived during render from `state.items`.
 */
export function useFamilyTrip(): FamilyTrip {
  const router = useRouter();
  const online = useOnlineStatus();
  const [session] = useState<Session | null>(() => readSession());
  const [state, setState] = useState<FamilyState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [connection, setConnection] = useState<TripEventStatus>("connecting");

  const readyRef = useRef<FamilyReady | null>(null);
  const inFlightRef = useRef(false);
  const seededRef = useRef(false);

  const commit = useCallback(
    (apply: (prev: FamilyBundleState) => FamilyBundleState): void => {
      const current = readyRef.current;
      if (current === null) return;
      const nextState = apply({
        bundle: current.bundle,
        items: current.items,
        stops: current.stops,
      });
      const next: FamilyReady = {
        ...current,
        bundle: nextState.bundle,
        items: nextState.items,
        stops: nextState.stops,
      };
      readyRef.current = next;
      setState(next);
    },
    [],
  );

  const reconcile = useCallback(async (): Promise<void> => {
    const current = readyRef.current;
    if (current === null || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const bundle = await api.getTrip(current.tripId);
      persistFamilyTrip(bundle);
      const items = bundle.items.map((server) =>
        mergeItem(server, current.items.find((item) => item.id === server.id)),
      );
      const next = toReady(bundle, current.token);
      next.items = items;
      readyRef.current = next;
      setState(next);
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 404)
      ) {
        clearSession();
        router.replace("/");
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [router]);

  useEffect(() => {
    if (session === null) {
      router.replace("/");
      return;
    }
    let cancelled = false;

    void (async () => {
      try {
        const bundle = await api.getTrip(session.tripId);
        if (cancelled) return;
        persistFamilyTrip(bundle);
        const ready = toReady(bundle, session.token);
        readyRef.current = ready;
        seededRef.current = true;
        setState(ready);
      } catch (error) {
        if (cancelled) return;
        // Offline-first: a warm cache renders instantly, never a blank screen.
        const cached = readFamilyCache(session.tripId);
        if (cached !== null) {
          const ready = toReady(cached, session.token);
          readyRef.current = ready;
          seededRef.current = true;
          setState(ready);
          return;
        }
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 404)
        ) {
          clearSession();
          router.replace("/");
          return;
        }
        setState({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt, router, session]);

  const ready = state.status === "ready" ? state : null;

  const handleEvent = useCallback(
    (event: TripEvent): void => {
      // Ignore SSE until the first GET seeded the canonical list; a racing
      // event must not regress the percentage.
      if (!seededRef.current) return;
      commit((prev) => applyFamilyEvent(prev, event));
    },
    [commit],
  );

  useTripEvents({
    tripId: ready?.tripId ?? null,
    token: ready?.token ?? null,
    enabled: ready !== null,
    onEvent: handleEvent,
    onStatus: setConnection,
    onOpen: ({ reconnected }) => {
      if (reconnected) void reconcile();
    },
    onPoll: () => {
      void reconcile();
    },
  });

  // Returning online: one reconcile. Going offline: keep the ready state;
  // if nothing is ready yet and the cache is warm, seed from it instead of
  // leaving the loading skeleton forever.
  const wasOnlineRef = useRef(online);
  useEffect(() => {
    const returning = !wasOnlineRef.current && online;
    const goingOffline = wasOnlineRef.current && !online;
    wasOnlineRef.current = online;
    if (returning && readyRef.current !== null) void reconcile();
    if (!(goingOffline && readyRef.current === null && session !== null)) return;
    const cached = readFamilyCache(session.tripId);
    if (cached === null) return;
    const readyFromCache = toReady(cached, session.token);
    readyRef.current = readyFromCache;
    seededRef.current = true;
    // Deferred one microtask: see hook docblock (external-system sync).
    queueMicrotask(() => setState(readyFromCache));
  }, [online, reconcile, session]);

  return {
    state,
    connection,
    online,
    retry: () => {
      setState({ status: "loading" });
      seededRef.current = false;
      readyRef.current = null;
      setAttempt((value) => value + 1);
    },
  };
}
