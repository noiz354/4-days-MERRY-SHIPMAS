import type { Lang } from "@/lib/i18n";
import type { Item, Member } from "@/lib/types";

/**
 * Pure `/family` aggregation (no React, no browser): total readiness,
 * 3-Zone breakdown and per-Member metrics derived from canonical Trip state.
 */

export type ZoneKey = "CABIN" | "TRUNK" | "ROOM_OR_BAG";

export type ZoneMetric = {
  zone: ZoneKey;
  packed: number;
  total: number;
  pct: number;
};

export type MemberMetric = {
  member: Member;
  packed: number;
  total: number;
  pct: number;
};

export type FamilyTotals = { packed: number; total: number; pct: number };

const ZONE_ORDER: readonly ZoneKey[] = ["CABIN", "TRUNK", "ROOM_OR_BAG"];

function zoneKeyOf(item: Item): ZoneKey {
  if (item.storageZone === "CABIN") return "CABIN";
  if (item.storageZone === "TRUNK") return "TRUNK";
  return "ROOM_OR_BAG";
}

/** `0` when there is nothing to count — never `NaN`. */
export function pctOf(packed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((packed / total) * 100);
}

export function familyTotals(items: readonly Item[]): FamilyTotals {
  const packed = items.filter((item) => item.status === "PACKED").length;
  return { packed, total: items.length, pct: pctOf(packed, items.length) };
}

export function zoneBreakdown(items: readonly Item[]): ZoneMetric[] {
  return ZONE_ORDER.map((zone) => {
    const mine = items.filter((item) => zoneKeyOf(item) === zone);
    const packed = mine.filter((item) => item.status === "PACKED").length;
    return { zone, packed, total: mine.length, pct: pctOf(packed, mine.length) };
  });
}

export function memberMetrics(
  members: readonly Member[],
  items: readonly Item[],
): MemberMetric[] {
  return members.map((member) => {
    const mine = items.filter((item) => item.assignedTo === member.id);
    const packed = mine.filter((item) => item.status === "PACKED").length;
    return { member, packed, total: mine.length, pct: pctOf(packed, mine.length) };
  });
}

const ROLE_SUBTITLES: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  en: {
    ayah: "Ayah — Logistics & Vehicle",
    ibu: "Ibu — Kids, Snacks & Meds",
    anak: "Anak — Fun Mission",
  },
  id: {
    ayah: "Ayah — Logistik & Kendaraan",
    ibu: "Ibu — Anak, Snack & Obat",
    anak: "Anak — Misi Seru",
  },
};

/** Localized role subtitle; falls back to the Member's raw role. */
export function roleSubtitle(member: Member, lang: Lang): string {
  const byRole = ROLE_SUBTITLES[lang];
  return byRole[member.role] ?? byRole[member.roleTag ?? ""] ?? member.role;
}
