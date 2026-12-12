"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/codse-animata/animata/text/counter.tsx`.
 * Renders the final value instantly (reduced-motion safe); `tabular-nums` stops
 * digit jitter when drags update the distance.
 */
export function Counter({
  value,
  className,
  ...props
}: Omit<ComponentProps<"span">, "children"> & { value: number }) {
  return (
    <span className={cn("tabular-nums", className)} {...props}>
      {Math.round(value)}
    </span>
  );
}
