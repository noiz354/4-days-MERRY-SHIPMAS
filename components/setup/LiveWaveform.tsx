"use client";

const BARS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Mini mic level meter for the PTT button; static when motion is reduced. */
export function LiveWaveform({ active, bars }: { active: boolean; bars: number[] }) {
  if (!active) return null;

  return (
    <span aria-hidden className="flex h-6 items-center gap-1">
      {BARS.map((index) => {
        const level = bars[index] ?? 0.25;
        return (
          <span
            key={index}
            className="w-1 rounded-full bg-accent-voice"
            style={{ height: `${6 + Math.round(level * 18)}px` }}
          />
        );
      })}
    </span>
  );
}
