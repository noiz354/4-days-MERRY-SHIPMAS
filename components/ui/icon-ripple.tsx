import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export type IconRippleProps = {
  /** Lucide icon component, rendered at `size`. */
  icon: React.ElementType;
  size?: number;
  /** `false` freezes both rings (Pause / Mute or `prefers-reduced-motion`). */
  active?: boolean;
  className?: string;
};

/**
 * Adapted from `adopt/codse-animata/animata/button/icon-ripple.tsx` L30–55.
 * The original hard-codes `animate-ping`; here `active` removes the animation
 * class outright so WCAG 2.2.2 pause leaves a static ring instead of a fade.
 */
export function IconRipple({
  icon: Icon,
  size = 48,
  active = true,
  className,
}: IconRippleProps): ReactElement {
  return (
    <span
      data-slot="icon-ripple"
      aria-hidden
      className={cn("relative inline-flex items-center justify-center", className)}
    >
      <Icon size={size} strokeWidth={2.4} />
      <span
        className={cn(
          "pointer-events-none absolute -inset-4 rounded-full border-2 border-current",
          active ? "pb-ripple-ring" : "opacity-30",
        )}
      />
      <span
        className={cn(
          "pointer-events-none absolute -inset-8 rounded-full border border-current",
          active ? "pb-ripple-ring pb-ripple-ring-late" : "opacity-15",
        )}
      />
    </span>
  );
}
