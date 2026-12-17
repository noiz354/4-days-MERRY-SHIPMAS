"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { flushQueue } from "@/lib/offline-queue";
import { clearSession } from "@/lib/session";
import {
  mergeItem,
  readItemEvent,
  readItemId,
  readPhaseEvent,
  readStopEvent,
} from "@/lib/trip-wire";
import { tripDebriefUrl } from "@/lib/trip-url";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useTripEvents, type TripEventStatus } from "@/lib/use-trip-events";
import type { CommitTrip, TripReady } from "./trip-state";

export type TripSyncOptions = {
  ready: TripReady | null;
  readyRef: { current: TripReady | null };
  commit: CommitTrip;
  alertRef: { current: ((data: unknown) => void) | undefined };
  setConnection: (status: TripEventStatus) => void;
  setQueuedCount: (count: number) => void;
};

/**
 * SSE + reconciliation + offline flush for `/trip`.
 * Exactly one GET per reconnect / visibility change (`inFlightRef`), and the
 * queue only flushes after the mount guard has produced a ready Screen.
 */
export function useTripSync({
  ready,
  readyRef,
  commit,
  alertRef,
  setConnection,
  setQueuedCount,
}: TripSyncOptions): {
  reconcile: () => Promise<void>;
  runFlush: () => Promise<void>;
} {
  const router = useRouter();
  const online = useOnlineStatus();
  const inFlightRef = useRef(false);
  // Only PACKED confirmed by the server may skip a queued action; an
  // optimistic local PACKED would drop an action that was never sent.
  const serverPackedRef = useRef<Set<string>>(new Set());

  const reconcile = useCallback(async (): Promise<void> => {
    const current = readyRef.current;
    if (current === null || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const bundle = await api.getTrip(current.tripId);
      serverPackedRef.current = new Set(
        bundle.items
          .filter((item) => item.status === "PACKED")
          .map((item) => item.id),
      );
      const items = bundle.items.map((server) =>
        mergeItem(server, current.items.find((item) => item.id === server.id)),
      );
      commit((prev) => ({
        ...prev,
        bundle,
        items,
        stops: bundle.stops,
        phase: bundle.trip.phase,
      }));
      if (bundle.trip.phase === "COMPLETED") router.replace(tripDebriefUrl(bundle.trip.id));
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
  }, [commit, readyRef, router]);

  const runFlush = useCallback(async (): Promise<void> => {
    await flushQueue({
      isPacked: (itemId) => serverPackedRef.current.has(itemId),
      onDrop: (action, reason) => {
        if (reason === "gone") {
          toast.error(translate(getLang(), "tripItemGone"));
        }
      },
      onChange: (queue) => setQueuedCount(queue.length),
    });
  }, [setQueuedCount]);

  const enabled = ready !== null;
  const seededTripRef = useRef<string | null>(null);

  // Seed server truth from the initial GET so the first flush can skip
  // actions for items the server already packed.
  useEffect(() => {
    if (ready === null || seededTripRef.current === ready.tripId) return;
    seededTripRef.current = ready.tripId;
    serverPackedRef.current = new Set(
      ready.items
        .filter((item) => item.status === "PACKED")
        .map((item) => item.id),
    );
  }, [ready]);

  // A guard-fail never becomes ready, so it never triggers a write.
  useEffect(() => {
    if (!enabled) return;
    void runFlush();
  }, [enabled, runFlush]);

  const wasOnlineRef = useRef(online);
  useEffect(() => {
    const returning = !wasOnlineRef.current && online;
    wasOnlineRef.current = online;
    if (!returning || !enabled) return;
    void (async () => {
      await reconcile();
      await runFlush();
    })();
  }, [enabled, online, reconcile, runFlush]);

  useEffect(() => {
    const onVisible = (): void => {
      if (document.visibilityState === "visible") void reconcile();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reconcile]);

  const handleEvent = useCallback(
    (event: { event: string; data: unknown }): void => {
      switch (event.event) {
        case "item.updated": {
          const server = readItemEvent(event.data);
          if (server === null) return;
          if (server.status === "PACKED") serverPackedRef.current.add(server.id);
          else serverPackedRef.current.delete(server.id);
          commit((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item.id === server.id ? mergeItem(server, item) : item,
            ),
          }));
          return;
        }
        case "item.created": {
          const server = readItemEvent(event.data);
          if (server === null) return;
          if (server.status === "PACKED") serverPackedRef.current.add(server.id);
          else serverPackedRef.current.delete(server.id);
          commit((prev) => ({
            ...prev,
            items: prev.items.some((item) => item.id === server.id)
              ? prev.items.map((item) => (item.id === server.id ? server : item))
              : [...prev.items, server],
          }));
          return;
        }
        case "item.deleted": {
          const id = readItemId(event.data);
          if (id === null) return;
          serverPackedRef.current.delete(id);
          commit((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== id),
          }));
          return;
        }
        case "trip.phase": {
          const phase = readPhaseEvent(event.data);
          if (phase === null) return;
          commit((prev) => ({ ...prev, phase }));
          if (phase === "COMPLETED") router.replace(tripDebriefUrl(readyRef.current?.tripId ?? ""));
          return;
        }
        case "stop.created":
        case "stop.updated": {
          const stop = readStopEvent(event.data);
          if (stop === null) return;
          commit((prev) => ({
            ...prev,
            stops: prev.stops.some((entry) => entry.id === stop.id)
              ? prev.stops.map((entry) => (entry.id === stop.id ? stop : entry))
              : [...prev.stops, stop],
          }));
          return;
        }
        case "alert.triggered":
          alertRef.current?.(event.data);
          return;
        default:
          return;
      }
    },
    [alertRef, commit, router, serverPackedRef],
  );

  useTripEvents({
    tripId: ready?.tripId ?? null,
    token: ready?.token ?? null,
    enabled,
    onEvent: handleEvent,
    onStatus: setConnection,
    onOpen: ({ reconnected }) => {
      if (reconnected) void reconcile();
    },
    onPoll: () => {
      void reconcile();
    },
  });

  return { reconcile, runFlush };
}
