import type { Item, PhaseT, Stop } from "@/lib/types";

/**
 * Pure `/trip` domain rules (no React, no browser): which items belong to a
 * Phase, the deterministic Focus Card order, and the strict 1-step Phase map.
 */

export const CABIN_CHECK_ID = "cabin-clean-check";

export type FocusCard =
  | { kind: "item"; item: Item }
  | { kind: "cabin"; id: typeof CABIN_CHECK_ID };

/** Forward-only chain; `DRAFT` joins it so `/plan` can hand off. */
const CHAIN: readonly PhaseT[] = [
  "DRAFT",
  "PRE_DEPARTURE",
  "TRANSIT",
  "ARRIVAL_OFFLOADING",
  "STAY",
  "PRE_CHECKOUT",
  "FINAL_SWEEP",
  "COMPLETED",
];

const RANK_PRIORITY: Readonly<Record<string, number>> = {
  CRITICAL: 0,
  HIGH: 1,
  NORMAL: 2,
};

const RANK_STATUS: Readonly<Record<Item["status"], number>> = {
  PENDING: 0,
  PACKED: 1,
};

export function nextPhase(phase: PhaseT): PhaseT | null {
  const index = CHAIN.indexOf(phase);
  if (index < 0) return null;
  return CHAIN[index + 1] ?? null;
}

/** §1 predicates; `memberId: "all"` keeps every owner. */
export function phaseFilter(
  items: readonly Item[],
  phase: PhaseT,
  memberId: string | "all",
): Item[] {
  const mine =
    memberId === "all"
      ? [...items]
      : items.filter((item) => item.assignedTo === memberId);

  switch (phase) {
    case "ARRIVAL_OFFLOADING":
      return mine.filter((item) => item.offloadPolicy === "MUST_OFFLOAD");
    case "PRE_CHECKOUT":
    case "FINAL_SWEEP":
      return mine.filter(
        (item) =>
          item.storageZone === "ROOM" || item.offloadPolicy === "CHECKOUT_ONLY",
      );
    case "DRAFT":
    case "COMPLETED":
      return [];
    default:
      return mine.filter((item) => item.status !== "PACKED");
  }
}

/**
 * rankStatus → (perishable first in ARRIVAL_OFFLOADING) → remindCount asc →
 * rankPriority → serverIndex asc. `serverIndex` is the caller's array order,
 * so `LATER` stays at the back across reloads.
 */
export function rankItems(items: readonly Item[], phase: PhaseT): Item[] {
  const perishableFirst = phase === "ARRIVAL_OFFLOADING";
  // A deferred perishable (remindCount > 0) has been deliberately pushed back;
  // keeping the first-visit priority would make LATER on it a no-op.
  const perishableRank = (item: Item): number =>
    perishableFirst && item.isPerishable && item.remindCount === 0 ? 0 : 1;
  return items
    .map((item, serverIndex) => ({ item, serverIndex }))
    .sort((a, b) => {
      const byStatus =
        RANK_STATUS[a.item.status] - RANK_STATUS[b.item.status];
      if (byStatus !== 0) return byStatus;
      if (perishableFirst) {
        const byPerishable =
          perishableRank(a.item) - perishableRank(b.item);
        if (byPerishable !== 0) return byPerishable;
      }
      const byRemind = a.item.remindCount - b.item.remindCount;
      if (byRemind !== 0) return byRemind;
      const byPriority =
        (RANK_PRIORITY[a.item.priority] ?? 3) -
        (RANK_PRIORITY[b.item.priority] ?? 3);
      if (byPriority !== 0) return byPriority;
      return a.serverIndex - b.serverIndex;
    })
    .map((entry) => entry.item);
}

/**
 * Visible deck for the active Phase. `PACKED` items are ranked last and then
 * dropped, so a finished card never reappears. `ARRIVAL_OFFLOADING` ends with
 * the local Cabin Clean Check card until the Member ticks it.
 */
export function buildFocusQueue(
  items: readonly Item[],
  phase: PhaseT,
  memberId: string | "all",
  cabinChecked: boolean,
): FocusCard[] {
  const cards: FocusCard[] = rankItems(
    phaseFilter(items, phase, memberId),
    phase,
  )
    .filter((item) => item.status !== "PACKED")
    .map((item) => ({ kind: "item", item }));

  if (phase === "ARRIVAL_OFFLOADING" && memberId === "all" && !cabinChecked) {
    cards.push({ kind: "cabin", id: CABIN_CHECK_ID });
  }
  return cards;
}

/** Every required item of the Phase is `PACKED` (role filter ignored). */
export function isPhaseComplete(
  items: readonly Item[],
  phase: PhaseT,
): boolean {
  if (phase === "COMPLETED") return true;
  if (phase === "DRAFT") return false;
  return phaseFilter(items, phase, "all").every(
    (item) => item.status === "PACKED",
  );
}

function isValidDate(iso: string): boolean {
  return Number.isFinite(Date.parse(iso));
}

/** `T-{h}h {m}m` parts, clamped at zero. */
export function formatCountdown(
  targetIso: string,
  now: number,
): { h: number; m: number } {
  if (!isValidDate(targetIso)) return { h: 0, m: 0 };
  const diffMs = Math.max(0, Date.parse(targetIso) - now);
  return {
    h: Math.floor(diffMs / 3_600_000),
    m: Math.floor((diffMs % 3_600_000) / 60_000),
  };
}

/** Remaining time on an active Stop (`startedAt + plannedDurationMin`). */
export function stopRemaining(
  stop: Stop,
  now: number,
): { h: number; m: number } {
  if (!stop.startedAt) return { h: 0, m: 0 };
  const end = Date.parse(stop.startedAt) + stop.plannedDurationMin * 60_000;
  return formatCountdown(new Date(end).toISOString(), now);
}
