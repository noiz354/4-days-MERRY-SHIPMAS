import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/codse-animata/animata/graphs/ring-chart.tsx` L72–115
 * (with `animata/graphs/donut-chart.tsx` inlined): concentric rings via
 * `calculateRingSize`; the deferred 250 ms reveal is dropped so every ring
 * renders its final value instantly (reduced-motion proof). Colours are the
 * caller's §3-token classes; the track defaults to `--action-later`.
 */
export type RingItem = {
  /** 0–100. */
  progress: number;
  progressClassName: string;
  trackClassName?: string;
  className?: string;
};

export type RingChartProps = {
  rings: readonly RingItem[];
  /** Size of the smallest ring. */
  size?: number;
  gap?: number;
  width?: number;
  className?: string;
};

function ringSize(size: number, width: number, gap: number, index: number, total: number): number {
  const position = total - index;
  return size + position * width * 2 + gap * position * 2;
}

function clampProgress(progress: number): number {
  return Math.max(0, Math.min(progress, 100));
}

export function RingChart({ rings, size = 56, gap = 3, width = 12, className }: RingChartProps) {
  if (rings.length === 0) return null;
  const box = ringSize(size, width, gap, 0, rings.length);

  return (
    <div
      className={cn("relative shrink-0 overflow-visible", className)}
      style={{ width: box, height: box }}
      aria-hidden
    >
      {rings.map((ring, index) => {
        const diameter = ringSize(size, width, gap, index, rings.length);
        const radius = diameter / 2 - width / 2;
        const circumference = Math.PI * radius * 2;
        const offset = circumference * (1 - clampProgress(ring.progress) / 100);
        const offsetPx = (box - diameter) / 2;
        return (
          <svg
            key={`ring-${index}`}
            width={diameter}
            height={diameter}
            viewBox={`0 0 ${diameter} ${diameter}`}
            className={cn("absolute", ring.className)}
            style={{
              left: offsetPx,
              top: offsetPx,
              transform: "rotate(-90deg)",
            }}
            aria-hidden
          >
            <circle
              r={radius}
              cx={diameter / 2}
              cy={diameter / 2}
              fill="transparent"
              stroke="currentColor"
              strokeWidth={width}
              className={ring.trackClassName ?? "text-action-later"}
            />
            <circle
              r={radius}
              cx={diameter / 2}
              cy={diameter / 2}
              fill="transparent"
              stroke="currentColor"
              strokeWidth={width}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={cn(
                "transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none",
                ring.progressClassName,
              )}
            />
          </svg>
        );
      })}
    </div>
  );
}
