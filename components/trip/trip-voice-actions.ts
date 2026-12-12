"use client";

import { toast } from "sonner";
import { newClientActionId } from "@/lib/action-id";
import { api } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { enqueueAction } from "@/lib/offline-queue";
import { buildFocusQueue } from "@/lib/trip-queue";
import { mergeItem } from "@/lib/trip-wire";
import type { Item } from "@/lib/types";
import {
  narrowVoiceActions,
  type NarrowedVoiceAction,
} from "@/lib/voice-utils";
import type { CommitTrip, TripReady } from "./trip-state";

export type VoiceActionContext = {
  readyRef: { current: TripReady | null };
  commit: CommitTrip;
  roleFilter: string | "all";
  setQueuedCount: (count: number) => void;
  onCompleted: () => void;
};

/**
 * Applies `actions[]` returned by `POST /api/trips/:tripId/voice`:
 * - `item.updated`: patch `status` directly (0 GETs; `remindCount` syncs via SSE)
 * - `item.created`: at most 1 `GET /api/trips/:tripId`, upserted by `id`
 * - `memory.created`: toast `"Location saved"` / `"Lokasi tersimpan"` (0 `/memories` GETs)
 * - `stop.created`/`stop.updated`/`phase`: apply directly; unknown types ignored
 */
export async function applyTripVoiceActions(
  rawActions: unknown,
  ctx: VoiceActionContext,
): Promise<NarrowedVoiceAction[]> {
  const actions = narrowVoiceActions(rawActions);
  const current = ctx.readyRef.current;
  if (current === null || actions.length === 0) return actions;

  let needsCreatedFetch = false;
  let memorySaved = false;

  for (const action of actions) {
    if (action.type === "item.updated") {
      ctx.commit((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === action.itemId ? { ...item, status: action.status } : item,
        ),
      }));
    } else if (action.type === "item.created") {
      const exists = ctx.readyRef.current?.items.some(
        (item) => item.id === action.itemId,
      );
      if (!exists) needsCreatedFetch = true;
    } else if (action.type === "memory.created") {
      memorySaved = true;
    } else if (action.type === "stop.created" || action.type === "stop.updated") {
      if (action.stop !== null) {
        const stop = action.stop;
        ctx.commit((prev) => ({
          ...prev,
          stops: prev.stops.some((entry) => entry.id === stop.id)
            ? prev.stops.map((entry) => (entry.id === stop.id ? stop : entry))
            : [...prev.stops, stop],
        }));
      }
    } else if (action.type === "phase") {
      ctx.commit((prev) => ({ ...prev, phase: action.phase }));
      if (action.phase === "COMPLETED") ctx.onCompleted();
    }
  }

  if (memorySaved) {
    toast.success(translate(getLang(), "pttMemorySaved"));
  }

  if (needsCreatedFetch && ctx.readyRef.current !== null) {
    try {
      const bundle = await api.getTrip(ctx.readyRef.current.tripId);
      ctx.commit((prev) => {
        const byId = new Map<string, Item>();
        for (const item of prev.items) byId.set(item.id, item);
        for (const server of bundle.items) {
          byId.set(server.id, mergeItem(server, byId.get(server.id)));
        }
        return {
          ...prev,
          bundle,
          items: [...byId.values()],
          stops: bundle.stops,
          phase: bundle.trip.phase,
        };
      });
    } catch {
      /* SSE or next reconcile will converge if this single GET fails. */
    }
  }

  return actions;
}

/**
 * Offline voice fallback: applies basic DONE / LATER command optimistically
 * and queues it in `lib/offline-queue.ts` for sync when online.
 */
export function queueOfflineTripVoiceAction(
  action: "DONE" | "LATER",
  needle: string | null,
  ctx: VoiceActionContext,
): boolean {
  const current = ctx.readyRef.current;
  if (current === null) return false;

  const lowerNeedle = needle?.toLowerCase() ?? null;
  let target: Item | undefined;
  if (lowerNeedle) {
    target = current.items.find((item) =>
      item.name.toLowerCase().includes(lowerNeedle),
    );
  }
  if (!target) {
    const top = buildFocusQueue(
      current.items,
      current.phase,
      ctx.roleFilter,
      false,
    )[0];
    if (top && top.kind === "item") target = top.item;
  }
  if (!target) return false;

  const targetId = target.id;
  const now = new Date().toISOString();
  ctx.commit((prev) => ({
    ...prev,
    items: prev.items.map((item) =>
      item.id === targetId
        ? {
            ...item,
            status: action === "DONE" ? "PACKED" : "PENDING",
            remindCount:
              action === "LATER" ? item.remindCount + 1 : item.remindCount,
            updatedAt: now,
          }
        : item,
    ),
  }));

  const queue = enqueueAction({
    clientActionId: newClientActionId(),
    tripId: current.tripId,
    itemId: targetId,
    action,
    at: now,
  });
  ctx.setQueuedCount(queue.length);
  return true;
}
