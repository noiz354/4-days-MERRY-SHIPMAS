"use client";

import type { ReactElement } from "react";
import { Counter } from "@/components/ui/counter";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { RingChart } from "@/components/ui/ring-chart";
import type { FamilyTotals, ZoneMetric } from "@/lib/family-metrics";

export type FamilyBentoGridProps = {
  totals: FamilyTotals;
  zones: readonly ZoneMetric[];
  readyLabel: string;
  zonesLabel: string;
  zoneNames: Readonly<Record<ZoneMetric["zone"], string>>;
};

const ZONE_PROGRESS_CLASS: Readonly<Record<ZoneMetric["zone"], string>> = {
  CABIN: "text-action-done",
  TRUNK: "text-accent-voice",
  ROOM_OR_BAG: "text-info-weather",
};

const ZONE_DOT_CLASS: Readonly<Record<ZoneMetric["zone"], string>> = {
  CABIN: "bg-action-done",
  TRUNK: "bg-accent-voice",
  ROOM_OR_BAG: "bg-info-weather",
};

/** Full-width 2-card Bento grid: total gauge + counter, 3-Zone rings. */
export function FamilyBentoGrid({
  totals,
  zones,
  readyLabel,
  zonesLabel,
  zoneNames,
}: FamilyBentoGridProps): ReactElement {
  return (
    <div className="mb-4 grid w-full grid-cols-2 gap-3">
      <section
        aria-label={`${readyLabel} ${totals.pct}%`}
        className="flex flex-col items-center gap-1 rounded-[24px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5]"
      >
        <GaugeChart progress={totals.pct} size={112} className="mx-auto">
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[32px] font-semibold tabular-nums leading-[1.15]">
              <Counter value={totals.pct} />
              <span aria-hidden>%</span>
            </span>
            <span className="text-[13px] font-medium leading-[1.35] text-ink-muted">
              {readyLabel}
            </span>
          </span>
        </GaugeChart>
        <p className="text-[13px] tabular-nums leading-[1.35] text-ink-muted">
          {totals.packed}/{totals.total}
        </p>
      </section>

      <section
        aria-label={zonesLabel}
        className="flex flex-col items-center gap-2 rounded-[24px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5]"
      >
        <RingChart
          rings={zones.map((zone) => ({
            progress: zone.pct,
            progressClassName: ZONE_PROGRESS_CLASS[zone.zone],
          }))}
          size={44}
          width={10}
          gap={2}
        />
        <ul className="flex w-full flex-col gap-1" aria-label={zonesLabel}>
          {zones.map((zone) => (
            <li
              key={zone.zone}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 text-[12px] leading-[1.3]"
            >
              <span
                aria-hidden
                className={`size-2.5 shrink-0 rounded-full ${ZONE_DOT_CLASS[zone.zone]}`}
              />
              <span className="min-w-0 truncate">{zoneNames[zone.zone]}</span>
              <span className="whitespace-nowrap tabular-nums text-ink-muted">
                {zone.packed}/{zone.total} · {zone.pct}%
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
