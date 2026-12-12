import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/shadcnblocks-kibo/.../ui/kbd.tsx` L3–16 and
 * `adopt/irsyadadl-intentui/.../ui/keyboard.tsx` L6–17.
 * The intentui `hidden … lg:inline` breakpoint is dropped: the Jury Demo drawer is
 * mobile-only, so the badge must stay visible at 360 px.
 */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex min-h-6 min-w-6 items-center justify-center rounded-[6px] border border-border-input/50 bg-action-later px-1.5 font-sans text-[12px] font-semibold leading-none tabular-nums text-[#2D2D30] select-none",
        className,
      )}
      {...props}
    />
  );
}

export function KbdGroup({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
}
