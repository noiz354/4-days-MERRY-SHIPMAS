"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { cacheTrip, readCachedTrip, readQueue } from "@/lib/offline-queue";
import { clearSession, readSession, type Session } from "@/lib/session";
import type { Item } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { CommitKid, KidMe, KidReady, KidState } from "./kid-state";
import { useKidActions } from "./useKidActions";
import { useKidSync } from "./useKidSync";

export type { KidMe } from "./kid-state";

export type KidController = {
  status: "loading" | "error" | "ready";
  me: KidMe | null;
  items: Item[];
  busy: boolean;
  online: boolean;
  queuedCount: number;
  act: (action: "DONE" | "LATER") => void;
  retry: () => void;
};

/**
 * `/kid` controller: mount guards + the one initial GET. SSE/queue live in
 * `useKidSync`, optimistic taps in `useKidActions` (same split as `/trip`).
 * No session → 0 requests; ADULT/SENIOR → `/trip` with 0 writes.
 */
export function useKidMission(): KidController {
  const router = useRouter();
  const online = useOnlineStatus();
  const [session] = useState<Session | null>(() => readSession());
  const [state, setState] = useState<KidState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [queuedCount, setQueuedCount] = useState<number>(() =>
    readQueue().length,
  );

  const readyRef = useRef<KidReady | null>(null);

  const commit: CommitKid = useCallback((updater) => {
    const current = readyRef.current;
    if (current === null) return;
    const next = updater(current);
    readyRef.current = next;
    setState(next);
  }, []);

  // Mount guard + the one initial GET.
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
        if (bundle.me.ageGroup === "ADULT" || bundle.me.ageGroup === "SENIOR") {
          router.replace("/trip");
          return;
        }
        cacheTrip({
          trip: bundle.trip,
          items: bundle.items,
          members: bundle.members,
          me: bundle.me,
          cachedAt: new Date().toISOString(),
        });
        const ready: KidReady = {
          status: "ready",
          tripId: session.tripId,
          token: session.token,
          bundle,
          me: bundle.me,
          items: bundle.items,
        };
        readyRef.current = ready;
        setState(ready);
      } catch (error) {
        if (cancelled) return;
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 404)
        ) {
          clearSession();
          router.replace("/");
          return;
        }
        // Offline revisit: fall back to the trip cache instead of an error.
        const cached = readCachedTrip(session.tripId);
        if (cached?.me !== undefined) {
          if (cached.me.ageGroup === "ADULT" || cached.me.ageGroup === "SENIOR") {
            router.replace("/trip");
            return;
          }
          const ready: KidReady = {
            status: "ready",
            tripId: session.tripId,
            token: session.token,
            bundle: null,
            me: cached.me,
            items: cached.items,
          };
          readyRef.current = ready;
          setState(ready);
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

  useKidSync({ ready, readyRef, commit, setQueuedCount });
  const actions = useKidActions({ readyRef, commit, setQueuedCount });

  const retry = useCallback((): void => {
    readyRef.current = null;
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return {
    status: state.status,
    me: ready?.me ?? null,
    items: ready?.items ?? [],
    busy: actions.busy,
    online,
    queuedCount,
    act: actions.act,
    retry,
  };
}
