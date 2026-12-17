"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError, type ItemPatch, type NewItemInput } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { cacheTrip, readCachedTrip } from "@/lib/offline-queue";
import type { PlanTabKey } from "@/lib/plan-tabs";
import { clearSession, readSession, type Session } from "@/lib/session";
import { tripDebriefUrl, withTripId } from "@/lib/trip-url";
import { PHASES, type Item, type Member, type PhaseT, type Trip, type TripBundle } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useTripEvents, type TripEvent } from "@/lib/use-trip-events";

export type PlanReady = {
  status: "ready";
  trip: Trip;
  me: TripBundle["me"];
  members: Member[];
  items: Item[];
  offline: boolean;
};

export type PlanState =
  | { status: "loading" }
  | { status: "error" }
  | PlanReady;

export type PlanBusy = "generate" | "brainDump" | "start" | null;

export type UsePlanState = {
  state: PlanState;
  activeTab: PlanTabKey;
  setActiveTab: (tab: PlanTabKey) => void;
  busy: PlanBusy;
  pendingIds: string[];
  online: boolean;
  generate: () => void;
  brainDump: (text: string) => Promise<boolean>;
  addManual: (name: string) => Promise<boolean>;
  patchItem: (itemId: string, patch: ItemPatch) => void;
  removeItem: (itemId: string) => void;
  startPacking: () => void;
  retry: () => void;
};

type Actor = { id?: string; displayName?: string };

function recordOf(data: unknown): Record<string, unknown> | null {
  return typeof data === "object" && data !== null
    ? (data as Record<string, unknown>)
    : null;
}

function actorOf(data: unknown): Actor | null {
  const by = recordOf(recordOf(data)?.by);
  if (!by) return null;
  return {
    id: typeof by.id === "string" ? by.id : undefined,
    displayName:
      typeof by.displayName === "string" ? by.displayName : undefined,
  };
}

function phaseOf(data: unknown): PhaseT | null {
  const phase = recordOf(data)?.phase;
  return typeof phase === "string" && PHASES.includes(phase as PhaseT)
    ? (phase as PhaseT)
    : null;
}

function mergeItems(current: readonly Item[], incoming: readonly Item[]): Item[] {
  const byId = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) byId.set(item.id, item);
  return [...byId.values()];
}

/** `/plan` side effects: guard chain, draft mutations, SSE sync, offline cache. */
export function usePlanState(): UsePlanState {
  const router = useRouter();
  const online = useOnlineStatus();
  const [session] = useState<Session | null>(() => readSession());
  const [state, setState] = useState<PlanState>({ status: "loading" });
  const [activeTab, setActiveTab] = useState<PlanTabKey>("CORE");
  const [busy, setBusy] = useState<PlanBusy>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);
  const stateRef = useRef<PlanState>({ status: "loading" });
  const meRef = useRef<TripBundle["me"] | null>(null);
  const generateRef = useRef(false);
  const queueRef = useRef<{ itemId: string; patch: ItemPatch }[]>([]);
  const createsRef = useRef<NewItemInput[]>([]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const apply = useCallback((bundle: TripBundle) => {
    meRef.current = bundle.me;
    setState({
      status: "ready",
      trip: bundle.trip,
      me: bundle.me,
      members: bundle.members,
      items: bundle.items,
      offline: false,
    });
  }, []);

  /** 403 → `/kid`, dead token → `/`. Returns true when it already navigated. */
  const guard = useCallback(
    (error: unknown): boolean => {
      if (error instanceof ApiError) {
        if (error.status === 401 || error.status === 404) {
          clearSession();
          router.replace("/");
          return true;
        }
        if (error.status === 403) {
          router.replace("/kid");
          return true;
        }
      }
      return false;
    },
    [router],
  );

  useEffect(() => {
    if (!session) {
      router.replace("/");
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const bundle = await api.getTrip(session.tripId);
        if (cancelled) return;
        if (
          bundle.me.ageGroup === "KID" ||
          bundle.me.ageGroup === "TODDLER"
        ) {
          router.replace("/kid");
          return;
        }
        if (bundle.trip.phase !== "DRAFT") {
          router.replace(
            bundle.trip.phase === "COMPLETED"
              ? tripDebriefUrl(bundle.trip.id)
              : withTripId("/trip", bundle.trip.id),
          );
          return;
        }
        apply(bundle);
      } catch (error: unknown) {
        if (cancelled || guard(error)) return;
        const cached = readCachedTrip(session.tripId);
        if (!window.navigator.onLine && cached) {
          meRef.current = cached.me ?? null;
          setState({
            status: "ready",
            trip: cached.trip,
            me: cached.me ?? {
              id: "",
              displayName: "",
              role: "",
              ageGroup: "ADULT",
            },
            members: cached.members ?? [],
            items: cached.items,
            offline: true,
          });
          return;
        }
        setState({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apply, attempt, guard, router, session]);

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      const bundle = await api.getTrip(session.tripId);
      if (bundle.trip.phase !== "DRAFT") {
        router.replace(
          bundle.trip.phase === "COMPLETED"
            ? tripDebriefUrl(bundle.trip.id)
            : withTripId("/trip", bundle.trip.id),
        );
        return;
      }
      apply(bundle);
    } catch {
      /* keep the last good screen; the next SSE event retries */
    }
  }, [apply, router, session]);

  useEffect(() => {
    if (state.status !== "ready") return;
    cacheTrip({
      trip: state.trip,
      items: state.items,
      members: state.members,
      me: state.me,
      cachedAt: new Date().toISOString(),
    });
  }, [state]);

  const markPending = useCallback((itemId: string, patch: ItemPatch) => {
    const existing = queueRef.current.find((entry) => entry.itemId === itemId);
    if (existing) existing.patch = { ...existing.patch, ...patch };
    else queueRef.current.push({ itemId, patch });
    setPendingIds((ids) => (ids.includes(itemId) ? ids : [...ids, itemId]));
  }, []);

  const showCachedDraft = state.status === "ready" && state.offline;

  /** Replays offline edits once, then reloads the server copy. */
  useEffect(() => {
    if (!online || !session) return;
    if (
      !showCachedDraft &&
      queueRef.current.length === 0 &&
      createsRef.current.length === 0
    ) {
      return;
    }
    let cancelled = false;
    void (async () => {
      const creates = createsRef.current;
      createsRef.current = [];
      for (const input of creates) {
        try {
          await api.createItem(session.tripId, input);
        } catch {
          createsRef.current.push(input);
          break;
        }
      }
      const patches = queueRef.current;
      queueRef.current = [];
      for (const entry of patches) {
        try {
          await api.updateItem(session.tripId, entry.itemId, entry.patch);
        } catch {
          queueRef.current.push(entry);
          break;
        }
      }
      if (cancelled) return;
      setPendingIds([]);
      await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [online, refresh, session, showCachedDraft]);

  const onEvent = useCallback(
    (event: TripEvent) => {
      const actor = actorOf(event.data);
      const me = meRef.current;
      if (actor?.displayName && actor.id !== me?.id) {
        toast(translate(getLang(), "planHandoff", { name: actor.displayName }));
      }
      const phase = phaseOf(event.data);
      if (phase && phase !== "DRAFT") {
        router.replace(
          phase === "COMPLETED"
            ? tripDebriefUrl(session?.tripId ?? "")
            : withTripId("/trip", session?.tripId),
        );
        return;
      }
      void refresh();
    },
    [refresh, router],
  );

  useTripEvents({
    tripId: session?.tripId ?? null,
    token: session?.token ?? null,
    enabled: online && state.status === "ready" && !state.offline,
    onEvent,
  });

  const generate = useCallback(() => {
    if (!session || generateRef.current) return;
    generateRef.current = true;
    setBusy("generate");
    void (async () => {
      try {
        const { items } = await api.generatePlan(session.tripId);
        setState((current) =>
          current.status === "ready"
            ? { ...current, items: mergeItems(current.items, items) }
            : current,
        );
      } catch (error: unknown) {
        if (error instanceof ApiError && error.code === "ALREADY_GENERATED") {
          await refresh();
        } else if (error instanceof ApiError && error.code === "NOT_DRAFT") {
          router.replace(withTripId("/trip", session.tripId));
        } else if (!guard(error)) {
          toast.error(translate(getLang(), "actionError"));
        }
      } finally {
        generateRef.current = false;
        setBusy(null);
      }
    })();
  }, [guard, refresh, router, session]);

  const brainDump = useCallback(
    async (text: string): Promise<boolean> => {
      const value = text.trim();
      if (!session || value.length < 2) return false;
      setBusy("brainDump");
      try {
        const { items } = await api.brainDumpPlan(session.tripId, value);
        setState((current) =>
          current.status === "ready"
            ? { ...current, items: mergeItems(current.items, items) }
            : current,
        );
        return true;
      } catch (error: unknown) {
        if (!guard(error)) {
          toast.error(translate(getLang(), "planBrainDumpFailed"));
        }
        return false;
      } finally {
        setBusy(null);
      }
    },
    [guard, session],
  );

  const addManual = useCallback(
    async (name: string): Promise<boolean> => {
      const value = name.trim();
      const current = stateRef.current;
      if (!session || !value || current.status !== "ready") return false;
      const input: NewItemInput = {
        name: value,
        assignedTo: current.me.id,
        category: "ESSENTIAL",
        storageZone: "CABIN",
        offloadPolicy: "MUST_OFFLOAD",
        quantity: 1,
      };

      if (!window.navigator.onLine) {
        const temp: Item = {
          ...input,
          id: `local_${Date.now()}`,
          tripId: current.trip.id,
          quantity: 1,
          isPerishable: false,
          priority: "NORMAL",
          iconKey: "box",
          status: "PENDING",
          locationNote: null,
          remindCount: 0,
          updatedAt: new Date().toISOString(),
        };
        createsRef.current.push(input);
        setState((valueNow) =>
          valueNow.status === "ready"
            ? { ...valueNow, items: [...valueNow.items, temp] }
            : valueNow,
        );
        setPendingIds((ids) => [...ids, temp.id]);
        return true;
      }

      setBusy("brainDump");
      try {
        const { item } = await api.createItem(session.tripId, input);
        setState((valueNow) =>
          valueNow.status === "ready"
            ? { ...valueNow, items: [...valueNow.items, item] }
            : valueNow,
        );
        return true;
      } catch (error: unknown) {
        if (!guard(error)) {
          toast.error(translate(getLang(), "actionError"));
        }
        return false;
      } finally {
        setBusy(null);
      }
    },
    [guard, session],
  );

  const patchItem = useCallback(
    (itemId: string, patch: ItemPatch) => {
      const current = stateRef.current;
      if (!session || current.status !== "ready") return;
      const previous = current.items.find((item) => item.id === itemId);
      if (!previous) return;

      setState((value) =>
        value.status === "ready"
          ? {
              ...value,
              items: value.items.map((item) =>
                item.id === itemId ? { ...item, ...patch } : item,
              ),
            }
          : value,
      );

      void (async () => {
        if (!window.navigator.onLine) {
          markPending(itemId, patch);
          return;
        }
        try {
          const { item } = await api.updateItem(session.tripId, itemId, patch);
          setState((value) =>
            value.status === "ready"
              ? {
                  ...value,
                  items: value.items.map((entry) =>
                    entry.id === itemId ? item : entry,
                  ),
                }
              : value,
          );
        } catch (error: unknown) {
          setState((value) =>
            value.status === "ready"
              ? {
                  ...value,
                  items: value.items.map((entry) =>
                    entry.id === itemId ? previous : entry,
                  ),
                }
              : value,
          );
          if (!guard(error)) {
            toast.error(translate(getLang(), "planUpdateFailed"));
          }
        }
      })();
    },
    [guard, markPending, session],
  );

  const removeItem = useCallback(
    (itemId: string) => {
      if (!session) return;
      void (async () => {
        try {
          await api.deleteItem(session.tripId, itemId);
          queueRef.current = queueRef.current.filter(
            (entry) => entry.itemId !== itemId,
          );
          setPendingIds((ids) => ids.filter((id) => id !== itemId));
          setState((value) =>
            value.status === "ready"
              ? {
                  ...value,
                  items: value.items.filter((item) => item.id !== itemId),
                }
              : value,
          );
        } catch (error: unknown) {
          if (!guard(error)) {
            toast.error(translate(getLang(), "actionError"));
          }
        }
      })();
    },
    [guard, session],
  );

  const startPacking = useCallback(() => {
    if (!session) return;
    setBusy("start");
    void (async () => {
      try {
        await api.advancePhase(session.tripId, "PRE_DEPARTURE");
        router.push(withTripId("/trip", session.tripId));
      } catch (error: unknown) {
        if (!guard(error)) {
          toast.error(translate(getLang(), "actionError"));
        }
        setBusy(null);
      }
    })();
  }, [guard, router, session]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return {
    state,
    activeTab,
    setActiveTab,
    busy,
    pendingIds,
    online,
    generate,
    brainDump,
    addManual,
    patchItem,
    removeItem,
    startPacking,
    retry,
  };
}
