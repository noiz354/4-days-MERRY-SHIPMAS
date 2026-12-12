"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { cacheTrip, flushQueue } from "@/lib/offline-queue";
import { clearSession } from "@/lib/session";
import { mergeItem, readItemEvent, readItemId } from "@/lib/trip-wire";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useTripEvents } from "@/lib/use-trip-events";
import type { CommitKid, KidReady } from "./kid-state";

export type KidSyncOptions = {
  ready: KidReady | null;
  readyRef: { current: KidReady | null };
  commit: CommitKid;
  setQueuedCount: (count: number) => void;
};

/**
 * SSE + reconciliation + offline flush for `/kid`. Mirrors `useTripSync`:
 * exactly one GET per reconnect, queue flushes only after the mount guard
 * produced a ready Screen, optimistic local PACKED never skips a replay.
 */
export function useKidSync({
  ready,
  readyRef,
  commit,
  setQueuedCount,
}: KidSyncOptions): {
  reconcile: () => Promise<void>;
  runFlush: () => Promise<void>;
} {
  const router = useRouter();
  const online = useOnlineStatus();
  const inFlightRef = useRef(false);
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
      cacheTrip({
        trip: bundle.trip,
        items: bundle.items,
        members: bundle.members,
        me: bundle.me,
        cachedAt: new Date().toISOString(),
      });
      commit((prev) => ({ ...prev, bundle, items, me: bundle.me }));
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
          commit((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== action.itemId),
          }));
        }
      },
      onChange: (queue) => setQueuedCount(queue.length),
    });
  }, [commit, setQueuedCount]);

  const enabled = ready !== null;
  const seededTripRef = useRef<string | null>(null);

  useEffect(() => {
    if (ready === null || seededTripRef.current === ready.tripId) return;
    seededTripRef.current = ready.tripId;
    serverPackedRef.current = new Set(
      ready.items
        .filter((item) => item.status === "PACKED")
        .map((item) => item.id),
    );
  }, [ready]);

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
      if (event.event === "item.deleted") {
        const id = readItemId(event.data);
        if (id === null) return;
        serverPackedRef.current.delete(id);
        commit((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== id),
        }));
        return;
      }
      if (event.event !== "item.updated" && event.event !== "item.created") {
        return;
      }
      const server = readItemEvent(event.data);
      if (server === null) return;
      if (server.status === "PACKED") serverPackedRef.current.add(server.id);
      else serverPackedRef.current.delete(server.id);
      commit((prev) => ({
        ...prev,
        items:
          event.event === "item.created" &&
          !prev.items.some((item) => item.id === server.id)
            ? [...prev.items, server]
            : prev.items.map((item) =>
                item.id === server.id ? mergeItem(server, item) : item,
              ),
      }));
    },
    [commit],
  );

  useTripEvents({
    tripId: ready?.tripId ?? null,
    token: ready?.token ?? null,
    enabled,
    onEvent: handleEvent,
    onOpen: ({ reconnected }) => {
      if (reconnected) void reconcile();
    },
    onPoll: () => {
      void reconcile();
    },
  });

  return { reconcile, runFlush };
}
