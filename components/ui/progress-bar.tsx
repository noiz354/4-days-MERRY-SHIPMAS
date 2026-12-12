import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max?: number;
  label: string;
  className?: string;
};

/**
 * Adapted from `adopt/codse-animata/animata/graphs/progress.tsx` L15–67:
 * fixed segments instead of measuring pixel width (SSR-safe). Brief 12 §4:
 * filled segments are always `--action-done`, track `--action-later`.
 */
export function ProgressBar({
  value,
  max = 6,
  label,
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(value, max));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      className={cn("flex h-3 w-full gap-1", className)}
    >
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn(
            "h-full flex-1 rounded-full transition-colors duration-150 ease-out",
            index < clamped ? "bg-action-done" : "bg-action-later",
          )}
        />
      ))}
    </div>
  );
}
