import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeStyles = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        start: "border-action-done/25 bg-action-done/10 text-action-done",
        stop: "border-info-weather/25 bg-info-weather/10 text-info-weather",
        destination:
          "border-accent-voice/25 bg-accent-voice-soft text-[#9A3412]",
        neutral: "border-border-input/40 bg-action-later text-[#2D2D30]",
      },
      size: {
        sm: "h-7 px-2.5 text-[12px]",
        md: "h-8 px-3 text-[13px]",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

/** Adapted from `adopt/keenthemes-reui/.../reui/badge.tsx` — four token tones. */
export function Badge({
  className,
  tone,
  size,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeStyles>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeStyles({ tone, size }), className)}
      {...props}
    />
  );
}
