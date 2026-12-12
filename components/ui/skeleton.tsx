import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Adapted from `adopt/audiocn-ui/components/ui/skeleton.tsx` — token colours only. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("animate-pulse rounded-[12px] bg-action-later", className)}
      {...props}
    />
  );
}
