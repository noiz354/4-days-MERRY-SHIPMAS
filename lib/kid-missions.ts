import type { AgeGroup, Item } from "@/lib/types";

/** Pure `/kid` domain rules (brief 14 §1): strict mine-only filter + sort. */

export type KidMissions = {
  mine: Item[];
  missions: Item[];
  doneCount: number;
  total: number;
};

export type KidView =
  | "loading"
  | "error"
  | "toddler"
  | "empty"
  | "celebration"
  | "ideal";

/**
 * Strict filter: only `assignedTo === memberId` (adult items never show).
 * Missions sort by `remindCount` asc, then original array index asc, so
 * `LATER` moves a card to the back and persists across reloads.
 */
export function selectKidMissions(
  items: readonly Item[],
  memberId: string,
): KidMissions {
  const mine = items.filter((item) => item.assignedTo === memberId);
  const missions = items
    .map((item, serverIndex) => ({ item, serverIndex }))
    .filter((entry) => entry.item.assignedTo === memberId)
    .filter((entry) => entry.item.status !== "PACKED")
    .sort(
      (a, b) =>
        a.item.remindCount - b.item.remindCount || a.serverIndex - b.serverIndex,
    )
    .map((entry) => entry.item);
  return {
    mine,
    missions,
    doneCount: mine.length - missions.length,
    total: mine.length,
  };
}

/**
 * Priority: Loading → Error → TODDLER (total > 0) → Empty (total === 0) →
 * Celebration (total > 0 && no missions left) → Ideal.
 * TODDLER with total === 0 resolves to Empty (no buttons).
 */
export function resolveKidView(input: {
  status: "loading" | "error" | "ready";
  ageGroup: AgeGroup;
  total: number;
  missionsLength: number;
}): KidView {
  if (input.status === "loading") return "loading";
  if (input.status === "error") return "error";
  if (input.ageGroup === "TODDLER" && input.total > 0) return "toddler";
  if (input.total === 0) return "empty";
  if (input.missionsLength === 0) return "celebration";
  return "ideal";
}
