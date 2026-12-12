import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Adapted from `adopt/shadcn-ui-ui/.../ui/card.tsx` — Focus Card surface (§4). */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="card"
      className={cn(
        "rounded-[28px] border border-[#948F86]/40 bg-surface-card p-5 shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("mb-4 flex items-start justify-between gap-3", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      data-slot="card-title"
      className={cn("text-[20px] font-semibold leading-[1.2]", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("mt-1 text-[13px] leading-[1.5] text-ink-muted", className)}
      {...props}
    />
  );
}
