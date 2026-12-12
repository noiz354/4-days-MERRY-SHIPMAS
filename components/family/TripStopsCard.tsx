"use client";

import type { ReactElement } from "react";
import { Badge } from "@/components/ui/badge";
import type { Stop } from "@/lib/types";

export type TripStopsCardProps = {
  stops: readonly Stop[];
  title: string;
  /** `{min} min` / `{min} mnt` formatter. */
  durationLabel: (min: number) => string;
  statusCompleted: string;
  statusActive: string;
  statusPlanned: string;
};

type Tone = "start" | "destination" | "neutral";

const ORDER: Readonly<Record<Stop["status"], number>> = {
  ACTIVE: 0,
  PLANNED: 1,
  COMPLETED: 2,
};

const TONE: Readonly<Record<Stop["status"], Tone>> = {
  COMPLETED: "start",
  ACTIVE: "destination",
  PLANNED: "neutral",
};

/** Compact planned / active / completed Stop list with tabular durations. */
export function TripStopsCard({
  stops,
  title,
  durationLabel,
  statusCompleted,
  statusActive,
  statusPlanned,
}: TripStopsCardProps): ReactElement {
  const sorted = [...stops].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const labels: Readonly<Record<Stop["status"], string>> = {
    COMPLETED: statusCompleted,
    ACTIVE: statusActive,
    PLANNED: statusPlanned,
  };

  return (
    <section aria-labelledby="family-stops-title" className="w-full">
      <h2 id="family-stops-title" className="text-[16px] font-semibold leading-[1.3]">
        {title}
      </h2>
      <ul className="mt-2 flex flex-col gap-2">
        {sorted.map((stop) => (
          <li
            key={stop.id}
            className="flex min-h-11 items-center gap-3 rounded-[20px] border border-[#948F86]/40 bg-surface-card px-4 py-2 shadow-[0_4px_0_0_#D4CFC5]"
          >
            <span className="min-w-0 flex-1 truncate text-[15px] font-medium leading-[1.5]">
              {stop.place.name}
            </span>
            <span className="shrink-0 text-[13px] tabular-nums leading-[1.35] text-ink-muted">
              {durationLabel(stop.plannedDurationMin)}
            </span>
            <Badge tone={TONE[stop.status]} className="shrink-0">
              {labels[stop.status]}
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}
