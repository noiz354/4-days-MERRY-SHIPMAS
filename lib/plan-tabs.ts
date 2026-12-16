import { isCoreByName } from "./core-six.ts";
import type { Item } from "@/lib/types";

/**
 * The five Chunked Tabs from brief 09 §1. An Item may match more than one tab
 * (e.g. `Dokumen & STNK` is both Core 6 and Cabin); a zero-count tab still shows.
 * CORE also matches by name keyword (lib/core-six.ts) so brain-dump / manual
 * items that were never flagged isCoreMustHave still count as essentials.
 */
export const PLAN_TABS = ["CORE", "CABIN", "TRUNK", "VEHICLE", "PAST"] as const;

export type PlanTabKey = (typeof PLAN_TABS)[number];

export function isInTab(item: Item, tab: PlanTabKey): boolean {
  switch (tab) {
    case "CORE":
      return item.isCoreMustHave === true || isCoreByName(item.name);
    case "CABIN":
      return item.storageZone === "CABIN" || item.storageZone === "PERSONAL_BAG";
    case "TRUNK":
      return item.storageZone === "TRUNK" || item.storageZone === "ROOM";
    case "VEHICLE":
      return item.offloadPolicy === "STAY_IN_VEHICLE";
    case "PAST":
      return item.fromPastTrip === true;
  }
}

export function itemsInTab(items: readonly Item[], tab: PlanTabKey): Item[] {
  return items.filter((item) => isInTab(item, tab));
}

export function tabCounts(items: readonly Item[]): Record<PlanTabKey, number> {
  const counts: Record<PlanTabKey, number> = {
    CORE: 0,
    CABIN: 0,
    TRUNK: 0,
    VEHICLE: 0,
    PAST: 0,
  };
  for (const item of items) {
    for (const tab of PLAN_TABS) {
      if (isInTab(item, tab)) counts[tab] += 1;
    }
  }
  return counts;
}

export function coreCount(items: readonly Item[]): number {
  return items.filter(isInTabCore).length;
}

function isInTabCore(item: Item): boolean {
  return item.isCoreMustHave === true || isCoreByName(item.name);
}
