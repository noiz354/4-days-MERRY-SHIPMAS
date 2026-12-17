"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { newClientActionId } from "@/lib/action-id";
import { api, ApiError } from "@/lib/api";
import { vibrateDone, vibrateLater } from "@/lib/haptics";
import { getLang, translate } from "@/lib/i18n";
import { enqueueAction } from "@/lib/offline-queue";
import { buildFocusQueue, nextPhase } from "@/lib/trip-queue";
import { mergeItem } from "@/lib/trip-wire";
import { tripDebriefUrl } from "@/lib/trip-url";
import type { Item } from "@/lib/types";
import type { CommitTrip, TripReady } from "./trip-state";

export type TripActionsOptions = {
  readyRef: { current: TripReady | null };
  commit: CommitTrip;
  pendingRef: { current: Set<string> };
  roleFilter: string | "all";
  cabinChecked: boolean;
  setCabinChecked: (value: boolean) => void;
  setQueuedCount: (count: number) => void;
};

export type TripActions = {
  advancing: boolean;
  stopBusy: boolean;
  act: (action: "DONE" | "LATER") => void;
  advance: () => void;
  addStop: () => void;
  resumeStop: () => void;
};

/** Optimistic DONE/LATER, 1-tap Phase advance, and Stop add/finish. */
export function useTripActions({
  readyRef,
  commit,
  pendingRef,
  roleFilter,
  cabinChecked,
  setCabinChecked,
  setQueuedCount,
}: TripActionsOptions): TripActions {
  const router = useRouter();
  const [advancing, setAdvancing] = useState(false);
  const [stopBusy, setStopBusy] = useState(false);
  const advancingRef = useRef(false);
  const stopBusyRef = useRef(false);
  const lastActionAtRef = useRef(0);

  const act = useCallback(
    (action: "DONE" | "LATER"): void => {
      const current = readyRef.current;
      if (current === null) return;
      // A rapid double-tap lands on the freshly promoted card; hold the deck
      // briefly so one physical tap burst sends exactly one POST.
      if (performance.now() - lastActionAtRef.current < 350) return;
      const card = buildFocusQueue(
        current.items,
        current.phase,
        roleFilter,
        cabinChecked,
      )[0];
      if (card === undefined) return;
      const focusId = card.kind === "item" ? card.item.id : card.id;
      if (pendingRef.current.has(focusId)) return;
      pendingRef.current.add(focusId);
      lastActionAtRef.current = performance.now();

      if (action === "DONE") vibrateDone();
      else vibrateLater();

      if (card.kind === "cabin") {
        setCabinChecked(true);
        pendingRef.current.delete(focusId);
        return;
      }

      const optimistic: Item = {
        ...card.item,
        status: action === "DONE" ? "PACKED" : "PENDING",
        remindCount:
          action === "LATER" ? card.item.remindCount + 1 : card.item.remindCount,
        updatedAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === optimistic.id ? optimistic : item,
        ),
      }));

      const payload = {
        tripId: current.tripId,
        itemId: optimistic.id,
        action,
        clientActionId: newClientActionId(),
      };

      void (async () => {
        try {
          const result = await api.pushAction(payload);
          commit((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item.id === result.item.id
                ? mergeItem(result.item, item)
                : item,
            ),
          }));
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) {
            commit((prev) => ({
              ...prev,
              items: prev.items.filter((item) => item.id !== optimistic.id),
            }));
            toast.error(translate(getLang(), "tripItemGone"));
          } else if (
            error instanceof ApiError &&
            (error.status === 0 || error.status >= 500)
          ) {
            const queue = enqueueAction({
              ...payload,
              at: new Date().toISOString(),
            });
            setQueuedCount(queue.length);
          } else {
            commit((prev) => ({
              ...prev,
              items: prev.items.map((item) =>
                item.id === optimistic.id ? card.item : item,
              ),
            }));
            toast.error(translate(getLang(), "actionError"));
          }
        } finally {
          pendingRef.current.delete(focusId);
        }
      })();
    },
    [
      cabinChecked,
      commit,
      pendingRef,
      readyRef,
      roleFilter,
      setCabinChecked,
      setQueuedCount,
    ],
  );

  const advance = useCallback((): void => {
    const current = readyRef.current;
    if (current === null || advancingRef.current) return;
    const to = nextPhase(current.phase);
    if (to === null) return;
    advancingRef.current = true;
    setAdvancing(true);

    void (async () => {
      try {
        const result = await api.advancePhase(current.tripId, to);
        commit((prev) => ({ ...prev, phase: result.phase }));
        if (result.phase === "COMPLETED") router.replace(tripDebriefUrl(current.tripId));
      } catch (error) {
        if (error instanceof ApiError && error.code === "ROLE_LOCKED") {
          router.replace("/kid");
          return;
        }
        toast.error(translate(getLang(), "tripPhaseFailed"));
      } finally {
        advancingRef.current = false;
        setAdvancing(false);
      }
    })();
  }, [commit, readyRef, router]);

  const addStop = useCallback((): void => {
    const current = readyRef.current;
    if (current === null || stopBusyRef.current) return;
    stopBusyRef.current = true;
    setStopBusy(true);

    void (async () => {
      try {
        const { stop } = await api.addStop(current.tripId, {
          name: translate(getLang(), "tripQuickStop"),
          stopType: "OTHER",
          plannedDurationMin: 15,
          status: "ACTIVE",
        });
        commit((prev) => ({ ...prev, stops: [...prev.stops, stop] }));
      } catch {
        toast.error(translate(getLang(), "actionError"));
      } finally {
        stopBusyRef.current = false;
        setStopBusy(false);
      }
    })();
  }, [commit, readyRef]);

  const resumeStop = useCallback((): void => {
    const current = readyRef.current;
    const active = current?.stops.find((stop) => stop.status === "ACTIVE");
    if (current === null || active === undefined || stopBusyRef.current) {
      return;
    }
    stopBusyRef.current = true;
    setStopBusy(true);

    void (async () => {
      try {
        const { stop } = await api.updateStop(current.tripId, active.id, {
          status: "COMPLETED",
        });
        commit((prev) => ({
          ...prev,
          stops: prev.stops.map((entry) => (entry.id === stop.id ? stop : entry)),
        }));
      } catch {
        toast.error(translate(getLang(), "actionError"));
      } finally {
        stopBusyRef.current = false;
        setStopBusy(false);
      }
    })();
  }, [commit, readyRef]);

  return { advancing, stopBusy, act, advance, addStop, resumeStop };
}
