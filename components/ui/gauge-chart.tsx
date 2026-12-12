import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/codse-animata/animata/graphs/gauge-chart.tsx` L21–104:
 * the 250 ms deferred-value reveal is dropped (renders the final value
 * instantly — reduced-motion proof, RUNTIME-VERIFIED #19); colours are the
 * §3 tokens `--action-done` fill on `--action-later` track.
 */
export type GaugeChartProps = {
  /** 0–100, clamped. Rendered immediately — no entrance animation. */
  progress: number;
  size?: number;
  gap?: number;
  circleWidth?: number;
  progressWidth?: number;
  rounded?: boolean;
  trackClassName?: string;
  progressClassName?: string;
  className?: string;
  children?: ReactNode;
};

export function GaugeChart({
  progress,
  size = 144,
  gap = 10,
  circleWidth = 14,
  progressWidth = 14,
  rounded = true,
  trackClassName = "text-action-later",
  progressClassName = "text-action-done",
  className,
  children,
}: GaugeChartProps) {
  const radius = size / 2 - Math.max(progressWidth, circleWidth);
  const circumference = Math.PI * radius * 2;
  const clamped = Math.max(0, Math.min(progress, 100));
  const dashOffset = circumference - (clamped / 100) * (circumference - gap);
  const rotate = `rotate(${90 + (gap / (2 * circumference)) * 360} ${size / 2} ${size / 2})`;

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-hidden
      >
        <circle
          r={radius}
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={circleWidth}
          strokeDasharray={circumference}
          strokeDashoffset={gap}
          strokeLinecap={rounded ? "round" : "butt"}
          className={trackClassName}
          transform={rotate}
        />
        <circle
          r={radius}
          cx={size / 2}
          cy={size / 2}
          stroke="currentColor"
          className={cn("transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none", progressClassName)}
          strokeWidth={progressWidth}
          strokeLinecap={rounded ? "round" : "butt"}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={rotate}
        />
      </svg>
      {children}
    </div>
  );
}
