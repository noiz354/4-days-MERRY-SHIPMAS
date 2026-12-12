"use client";

import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

const STATIC_BARS = [
  0.22, 0.35, 0.48, 0.62, 0.54, 0.7, 0.82, 0.68, 0.68, 0.82, 0.7, 0.54, 0.62,
  0.48, 0.35, 0.22,
];

export type LiveWaveformProps = {
  bars: readonly number[];
  active: boolean;
  reducedMotion: boolean;
  rafRunning?: boolean;
  className?: string;
};

/**
 * Adapted from `adopt/audiocn-ui/components/ui/live-waveform.tsx` L358–375.
 * Uses `--accent-voice` active bars and `--action-later` idle bars; freezes to
 * static bars when `prefers-reduced-motion: reduce` is active.
 */
export function LiveWaveform({
  bars,
  active,
  reducedMotion,
  rafRunning = false,
  className,
}: LiveWaveformProps): ReactElement {
  const source =
    active && !reducedMotion && bars.length > 0 ? bars : STATIC_BARS;

  return (
    <div
      role="presentation"
      data-slot="live-waveform"
      data-active={active ? "true" : "false"}
      data-raf-active={rafRunning && !reducedMotion ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className={cn(
        "flex h-11 w-full items-center justify-center gap-1 rounded-[12px] bg-action-later/60 px-3",
        className,
      )}
    >
      {source.map((level, index) => {
        const clamped = active
          ? Math.max(
              0.14,
              Math.min(1, reducedMotion ? (STATIC_BARS[index] ?? 0.35) : level),
            )
          : 0.14;
        return (
          <span
            key={index}
            aria-hidden
            className={cn(
              "w-1.5 rounded-full",
              active ? "bg-accent-voice" : "bg-border-input/50",
            )}
            style={{ height: `${Math.round(6 + clamped * 28)}px` }}
          />
        );
      })}
    </div>
  );
}
