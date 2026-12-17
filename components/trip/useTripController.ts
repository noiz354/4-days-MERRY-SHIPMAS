"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { readQueue } from "@/lib/offline-queue";
import { clearSession, readSession, type Session } from "@/lib/session";
import { tripDebriefUrl, withTripId } from "@/lib/trip-url";
import { buildFocusQueue, isPhaseComplete, type FocusCard } from "@/lib/trip-queue";
import type { Stop } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { TripEventStatus } from "@/lib/use-trip-events";
import type { NarrowedVoiceAction } from "@/lib/voice-utils";
import {
  applyTripVoiceActions,
  queueOfflineTripVoiceAction,
} from "./trip-voice-actions";
import { useTripActions } from "./useTripActions";
import { useTripSync } from "./useTripSync";
import type { CommitTrip, TripReady, TripState } from "./trip-state";

export type { TripReady, TripState } from "./trip-state";

/**
 * `/family` handoff seam: `/trip?member=<id>` pre-filters on mount.
 * An id that is not in the roster falls back to `"all"` (no empty trap).
 */
function initialRoleFilter(): string | "all" {
  if (typeof window === "undefined") return "all";
  return new URLSearchParams(window.location.search).get("member") ?? "all";
}

function rosterFilter(
  requested: string | "all",
  memberIds: readonly string[],
): string | "all" {
  if (requested === "all") return "all";
  return memberIds.some((id) => id === requested) ? requested : "all";
}

export type TripController = {
  state: TripState;
  connection: TripEventStatus;
  online: boolean;
  queuedCount: number;
  roleFilter: string | "all";
  setRoleFilter: (value: string | "all") => void;
  queue: FocusCard[];
  phaseComplete: boolean;
  advancing: boolean;
  stopBusy: boolean;
  activeStop: Stop | null;
  progress: { done: number; total: number };
  act: (action: "DONE" | "LATER") => void;
  advance: () => void;
  retry: () => void;
  addStop: () => void;
  resumeStop: () => void;
  applyVoiceActions: (rawActions: unknown) => Promise<NarrowedVoiceAction[]>;
  queueOfflineVoiceCommand: (
    action: "DONE" | "LATER",
    needle: string | null,
  ) => boolean;
};

/**
 * `/trip` controller: mount guards, optimistic taps, SSE reconciliation,
 * offline queue and Stops. Every side effect lives in `useTripSync` /
 * `useTripActions`; this file only owns state and the resume gate.
 */
export function useTripController({
  onAlert,
}: { onAlert?: (data: unknown) => void } = {}): TripController {
  const router = useRouter();
  const online = useOnlineStatus();
  const [session] = useState<Session | null>(() => readSession());
  const [state, setState] = useState<TripState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [connection, setConnection] = useState<TripEventStatus>("connecting");
  const [queuedCount, setQueuedCount] = useState<number>(() =>
    readQueue().length,
  );
  const [roleFilter, setRoleFilter] = useState<string | "all">(initialRoleFilter);
  const [cabinChecked, setCabinChecked] = useState(false);

  const readyRef = useRef<TripReady | null>(null);
  const pendingRef = useRef<Set<string>>(new Set());
  const alertRef = useRef(onAlert);

  useEffect(() => {
    alertRef.current = onAlert;
  }, [onAlert]);

  const commit: CommitTrip = useCallback((updater) => {
    const current = readyRef.current;
    if (current === null) return;
    const next = updater(current);
    readyRef.current = next;
    setState(next);
  }, []);

  // Mount guard + the one initial GET. A missing session makes zero requests.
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
        if (bundle.me.ageGroup === "KID" || bundle.me.ageGroup === "TODDLER") {
          router.replace("/kid");
          return;
        }
        if (bundle.trip.phase === "DRAFT") {
          router.replace(withTripId("/plan", session.tripId));
          return;
        }
        if (bundle.trip.phase === "COMPLETED") {
          router.replace(tripDebriefUrl(session.tripId));
          return;
        }
        const ready: TripReady = {
          status: "ready",
          tripId: session.tripId,
          token: session.token,
          bundle,
          items: bundle.items,
          stops: bundle.stops,
          phase: bundle.trip.phase,
        };
        readyRef.current = ready;
        setRoleFilter((current) =>
          rosterFilter(current, bundle.members.map((member) => member.id)),
        );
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
        setState({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt, router, session]);

  const ready = state.status === "ready" ? state : null;

  useTripSync({
    ready,
    readyRef,
    commit,
    alertRef,
    setConnection,
    setQueuedCount,
  });

  const actions = useTripActions({
    readyRef,
    commit,
    pendingRef,
    roleFilter,
    cabinChecked,
    setCabinChecked,
    setQueuedCount,
  });

  const queue = useMemo(
    () =>
      ready === null
        ? []
        : buildFocusQueue(ready.items, ready.phase, roleFilter, cabinChecked),
    [cabinChecked, ready, roleFilter],
  );

  const doneCount =
    ready === null
      ? 0
      : ready.items.filter((item) => item.status === "PACKED").length;

  const applyVoiceActions = useCallback(
    (rawActions: unknown): Promise<NarrowedVoiceAction[]> =>
      applyTripVoiceActions(rawActions, {
        readyRef,
        commit,
        roleFilter,
        setQueuedCount,
        onCompleted: () => router.replace(tripDebriefUrl(session?.tripId ?? readyRef.current?.tripId ?? "")),
      }),
    [commit, roleFilter, router],
  );

  const queueOfflineVoiceCommand = useCallback(
    (action: "DONE" | "LATER", needle: string | null): boolean =>
      queueOfflineTripVoiceAction(action, needle, {
        readyRef,
        commit,
        roleFilter,
        setQueuedCount,
        onCompleted: () => router.replace(tripDebriefUrl(session?.tripId ?? readyRef.current?.tripId ?? "")),
      }),
    [commit, roleFilter, router],
  );

  return {
    state,
    connection,
    online,
    queuedCount,
    roleFilter,
    setRoleFilter,
    queue,
    phaseComplete: ready !== null && isPhaseComplete(ready.items, ready.phase),
    advancing: actions.advancing,
    stopBusy: actions.stopBusy,
    activeStop: ready?.stops.find((stop) => stop.status === "ACTIVE") ?? null,
    progress: { done: doneCount, total: ready?.items.length ?? 0 },
    act: actions.act,
    advance: actions.advance,
    retry: () => {
      setState({ status: "loading" });
      setAttempt((value) => value + 1);
    },
    addStop: actions.addStop,
    resumeStop: actions.resumeStop,
    applyVoiceActions,
    queueOfflineVoiceCommand,
  };
}
