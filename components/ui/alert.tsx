import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const alertStyles = cva(
  "flex w-full items-start gap-2 rounded-[16px] border px-4 py-3 text-[13px] leading-[1.5]",
  {
    variants: {
      tone: {
        error: "border-alert-missing/40 bg-alert-missing/5 text-alert-missing",
        info: "border-accent-voice/25 bg-accent-voice-soft text-[#9A3412]",
      },
    },
    defaultVariants: { tone: "info" },
  },
);

/** Adapted from `adopt/shadcn-ui-ui/.../ui/alert.tsx` — token tones, `role="alert"`. */
export function Alert({
  className,
  tone,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof alertStyles>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertStyles({ tone }), className)}
      {...props}
    />
  );
}
