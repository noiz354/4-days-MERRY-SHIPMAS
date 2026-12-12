import { setLang } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { saveDraft } from "@/lib/setup-draft";
import type { SetupDraft, SetupMember, SetupRole } from "@/lib/setup-draft";
import type {
  DebriefPayload,
  Item,
  Member,
  PhaseT,
  TripBundle,
} from "@/lib/types";

/** Pure builders for `/debrief` (brief 15 §1). No React, no fetch. */

export type Grade = "A" | "B" | "C";

/** `A` ≥ 85, `B` ≥ 70, else `C` (score 87 → `A`). */
export function gradeForScore(score: number): Grade {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  return "C";
}

export type SubScoreKey = "essentials" | "perishable" | "onTime" | "vision";

export type SubScore = { key: SubScoreKey; score: number };

function packedPercent(items: readonly Item[]): number {
  if (items.length === 0) return -1;
  const packed = items.filter((item) => item.status === "PACKED").length;
  return Math.round((packed / items.length) * 100);
}

/** Four sub-scores 0–100; an empty bucket falls back to overall progress. */
export function subScores(bundle: TripBundle, debrief: DebriefPayload): SubScore[] {
  const fallback = bundle.progress.percent;
  const essentials = packedPercent(
    bundle.items.filter((item) => !item.isPerishable),
  );
  const perishable = packedPercent(
    bundle.items.filter((item) => item.isPerishable),
  );
  const completedStops = bundle.stops.filter(
    (stop) => stop.status === "COMPLETED",
  ).length;
  const onTime =
    bundle.stops.length === 0
      ? fallback
      : Math.round((completedStops / bundle.stops.length) * 100);
  const clamp = (value: number): number => Math.max(0, Math.min(100, value));
  return [
    { key: "essentials", score: clamp(essentials < 0 ? fallback : essentials) },
    { key: "perishable", score: clamp(perishable < 0 ? fallback : perishable) },
    { key: "onTime", score: clamp(onTime) },
    { key: "vision", score: clamp(debrief.readinessScore) },
  ];
}

export type GanttRow = {
  phase: PhaseT;
  startIso: string;
  endIso: string;
  /** Minutes spent in this Phase (until the next Phase completed). */
  durationMin: number;
  /** Start offset in minutes from the first Phase start. */
  offsetMin: number;
  /** Bar width as % of the total span. */
  pctWidth: number;
};

/** Horizontal Phase bars from `debrief.phases` timestamps (kibo/gantt pattern). */
export function phaseGanttRows(bundle: TripBundle, debrief: DebriefPayload): GanttRow[] {
  const sorted = [...debrief.phases].sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  );
  if (sorted.length === 0) return [];
  const originMs = Date.parse(bundle.trip.createdAt);
  const totalMs = Math.max(
    1,
    sorted.map((row) => Date.parse(row.completedAt)).at(-1)! - originMs,
  );
  return sorted.map((row, index) => {
    const endMs = Date.parse(row.completedAt);
    const startMs =
      index === 0 ? originMs : Date.parse(sorted[index - 1]!.completedAt);
    const spanMs = Math.max(0, endMs - startMs);
    return {
      phase: row.phase,
      startIso: new Date(startMs).toISOString(),
      endIso: row.completedAt,
      durationMin: Math.round(spanMs / 60_000),
      offsetMin: Math.round((startMs - originMs) / 60_000),
      pctWidth: Math.max(2, Math.round((spanMs / totalMs) * 100)),
    };
  });
}

export type MemberRow = {
  id: string;
  name: string;
  role: string;
  ageGroup: Member["ageGroup"];
  packed: number;
  total: number;
  percent: number;
  /** Saved-by-Co-Pilot items assigned to this Member. */
  saved: number;
};

/** Per-Member breakdown rows for the sortable Full Analytics table. */
export function memberRows(bundle: TripBundle, debrief: DebriefPayload): MemberRow[] {
  const savedNames = debrief.savedItems.map((name) => name.toLowerCase());
  return bundle.members.map((member) => {
    const mine = bundle.items.filter((item) => item.assignedTo === member.id);
    const packed = mine.filter((item) => item.status === "PACKED").length;
    const saved = mine.filter((item) =>
      savedNames.some((name) => item.name.toLowerCase().includes(name)),
    ).length;
    return {
      id: member.id,
      name: member.displayName,
      role: member.role,
      ageGroup: member.ageGroup,
      packed,
      total: mine.length,
      percent: mine.length === 0 ? 0 : Math.round((packed / mine.length) * 100),
      saved,
    };
  });
}

/** `iconKey` for a saved item name; falls back to the generic box glyph. */
export function iconKeyForSaved(name: string, items: readonly Item[]): string {
  const found = items.find(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );
  return found?.iconKey ?? "box";
}

export type HeatPoint = {
  /** `YYYY-MM-DD` (local day key). */
  date: string;
  count: number;
  /** 0–4 intensity level for the orange ramp. */
  level: 0 | 1 | 2 | 3 | 4;
};

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Last 30 days of trip activity (kibo/contribution-graph pattern). */
export function heatPoints30(
  bundle: TripBundle,
  debrief: DebriefPayload,
  now: Date = new Date(),
): HeatPoint[] {
  const perDay = new Map<string, number>();
  for (const row of debrief.phases) {
    const key = dayKey(new Date(row.completedAt));
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }
  for (const item of bundle.items) {
    const key = dayKey(new Date(item.updatedAt));
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }
  const departure = new Date(bundle.trip.departureAt);
  const checkout = new Date(bundle.trip.checkoutAt);
  const points: HeatPoint[] = [];
  for (let back = 29; back >= 0; back -= 1) {
    const day = new Date(now);
    day.setDate(day.getDate() - back);
    const key = dayKey(day);
    const inTrip = day >= departure && day <= checkout;
    const count = (perDay.get(key) ?? 0) + (inTrip ? 1 : 0);
    const level = (count === 0 ? 0 : Math.min(4, 1 + Math.floor(count / 3))) as
      | 0
      | 1
      | 2
      | 3
      | 4;
    points.push({ date: key, count, level });
  }
  return points;
}

export type CalendarDay = {
  date: string;
  dayOfMonth: number;
  inTrip: boolean;
  isToday: boolean;
  isPast: boolean;
};

/** Last 30 calendar days, highlighting the trip window (kibo/calendar pattern). */
export function calendarDays30(
  bundle: TripBundle,
  now: Date = new Date(),
): CalendarDay[] {
  const departure = new Date(bundle.trip.departureAt);
  const checkout = new Date(bundle.trip.checkoutAt);
  const todayKey = dayKey(now);
  const days: CalendarDay[] = [];
  for (let back = 29; back >= 0; back -= 1) {
    const day = new Date(now);
    day.setDate(day.getDate() - back);
    const key = dayKey(day);
    days.push({
      date: key,
      dayOfMonth: day.getDate(),
      inTrip: day >= departure && day <= checkout,
      isToday: key === todayKey,
      isPast: day < now && key !== todayKey,
    });
  }
  return days;
}

/** Plain-text summary for Telegram / clipboard fallback (brief 15 §3 copy). */
export function formatTelegramSummary(
  bundle: TripBundle,
  debrief: DebriefPayload,
  lang: Lang,
): string {
  const lines =
    lang === "id"
      ? [
          `Ringkasan Trip: ${bundle.trip.familyName}`,
          `Rute: ${debrief.route.origin.name} → ${debrief.route.destination.name}`,
          `Jarak ${debrief.distanceKm} km · Durasi ${debrief.durationMin} menit · ${debrief.stopsCount} Stop`,
          `Skor Kesiapan: ${debrief.readinessScore}/100 (Grade ${gradeForScore(debrief.readinessScore)})`,
          ...debrief.learnings.map((line) => `- ${line}`),
        ]
      : [
          `Trip Debrief: ${bundle.trip.familyName}`,
          `Route: ${debrief.route.origin.name} → ${debrief.route.destination.name}`,
          `Distance ${debrief.distanceKm} km · Duration ${debrief.durationMin} min · ${debrief.stopsCount} stops`,
          `Readiness: ${debrief.readinessScore}/100 (Grade ${gradeForScore(debrief.readinessScore)})`,
          ...debrief.learnings.map((line) => `- ${line}`),
        ];
  return lines.join("\n");
}

function setupRole(role: string): SetupRole {
  const value = role.toLowerCase();
  if (value.includes("ibu")) return "ibu";
  if (value.includes("ayah")) return "ayah";
  return "dewasa";
}

/**
 * CTA Loop: write Step 1–2 (family name, host, roster, lang) into `pb.setup`
 * so `/setup/3?from=debrief` starts from the current family. Old destination
 * fields are reset — Step 3 re-asks the route for the next Trip.
 */
export function prefillSetupFromDebrief(
  bundle: TripBundle,
  lang: Lang,
): SetupDraft {
  setLang(lang);
  const members: SetupMember[] = bundle.members
    .filter((member) => member.id !== bundle.me.id)
    .map((member) => ({
      displayName: member.displayName,
      role: member.role || "lainnya",
      ageGroup: member.ageGroup,
      specialNeeds: member.specialNeeds ?? [],
    }));
  return saveDraft({
    familyName: bundle.trip.familyName,
    displayName: bundle.me.displayName,
    role: setupRole(bundle.me.role),
    members,
    destination: null,
    stops: [],
    distanceKm: 0,
    lastStep: 3,
  });
}
