"use client";

import type { ReactElement } from "react";
import { dbToLevel } from "@/lib/audio-meters";
import { cn } from "@/lib/utils";

export type LevelMeterProps = {
  peakDb: number;
  holdDb: number;
  active: boolean;
  label: string;
  className?: string;
};

/**
 * Adapted from `adopt/audiocn-ui/components/ui/level-meter.tsx` L710.
 * Displays live dBFS level + ballistics peak-hold marker with contract tokens.
 */
export function LevelMeter({
  peakDb,
  holdDb,
  active,
  label,
  className,
}: LevelMeterProps): ReactElement {
  const level = active ? dbToLevel(peakDb) : 0;
  const hold = active ? dbToLevel(holdDb) : 0;
  const fillColor =
    peakDb >= -6
      ? "bg-alert-missing"
      : peakDb >= -18
        ? "bg-warn-hitl"
        : "bg-accent-voice";

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={-60}
      aria-valuemax={0}
      aria-valuenow={
        active && Number.isFinite(peakDb)
          ? Math.max(-60, Math.min(0, Math.round(peakDb)))
          : -60
      }
      data-slot="level-meter"
      className={cn(
        "relative h-2.5 flex-1 overflow-hidden rounded-full bg-action-later",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full", fillColor)}
        style={{ width: `${Math.round(level * 100)}%` }}
      />
      {hold > 0.02 ? (
        <span
          aria-hidden
          className="absolute top-0 bottom-0 w-0.5 bg-hud-pill"
          style={{ left: `calc(${Math.round(hold * 100)}% - 2px)` }}
        />
      ) : null}
    </div>
  );
}
