"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { newClientActionId } from "@/lib/action-id";
import { api, ApiError } from "@/lib/api";
import { vibrateDone, vibrateLater } from "@/lib/haptics";
import { getLang, translate } from "@/lib/i18n";
import { selectKidMissions } from "@/lib/kid-missions";
import { enqueueAction } from "@/lib/offline-queue";
import { mergeItem } from "@/lib/trip-wire";
import type { Item } from "@/lib/types";
import type { CommitKid, KidReady } from "./kid-state";

export type KidActionsOptions = {
  readyRef: { current: KidReady | null };
  commit: CommitKid;
  setQueuedCount: (count: number) => void;
};

export type KidActions = {
  busy: boolean;
  act: (action: "DONE" | "LATER") => void;
};

/**
 * Optimistic kid DONE/LATER. TODDLER is read-only (0 writes). In-flight
 * lock: per-item pending set + 350 ms burst guard, so a rapid double-tap
 * sends exactly one POST. `404` drops the item without a star; `403`
 * reverts and stays on `/kid`; network/5xx enqueues for replay.
 */
export function useKidActions({
  readyRef,
  commit,
  setQueuedCount,
}: KidActionsOptions): KidActions {
  const [busy, setBusy] = useState(false);
  const pendingRef = useRef<Set<string>>(new Set());
  const lastActionAtRef = useRef(0);

  const act = useCallback(
    (action: "DONE" | "LATER"): void => {
      const current = readyRef.current;
      if (current === null) return;
      if (current.me.ageGroup === "TODDLER") return;
      if (performance.now() - lastActionAtRef.current < 350) return;
      const card = selectKidMissions(current.items, current.me.id).missions[0];
      if (card === undefined || pendingRef.current.has(card.id)) return;
      pendingRef.current.add(card.id);
      lastActionAtRef.current = performance.now();
      setBusy(true);

      if (action === "DONE") vibrateDone();
      else vibrateLater();

      const optimistic: Item = {
        ...card,
        status: action === "DONE" ? "PACKED" : "PENDING",
        remindCount:
          action === "LATER" ? card.remindCount + 1 : card.remindCount,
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
              item.id === result.item.id ? mergeItem(result.item, item) : item,
            ),
          }));
          if (action === "DONE") {
            toast.success(translate(getLang(), "kidPraise"));
          }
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
            if (action === "DONE") {
              toast.success(translate(getLang(), "kidPraise"));
            }
          } else {
            // 403 ROLE_LOCKED and other rejections: revert, stay on /kid.
            commit((prev) => ({
              ...prev,
              items: prev.items.map((item) =>
                item.id === optimistic.id ? card : item,
              ),
            }));
            toast.error(translate(getLang(), "actionError"));
          }
        } finally {
          pendingRef.current.delete(card.id);
          setBusy(false);
        }
      })();
    },
    [commit, readyRef, setQueuedCount],
  );

  return { busy, act };
}
