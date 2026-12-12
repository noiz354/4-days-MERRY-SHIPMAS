"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Adapted from `adopt/shadcn-ui-ui/.../ui/switch.tsx` — contract tokens, tactile track. */
export function Switch({
  className,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-11 w-[72px] shrink-0 cursor-pointer items-center rounded-full border border-border-input/60 bg-action-later p-1 shadow-[inset_0_1px_2px_rgba(24,24,27,0.12)] transition-[background-color] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:border-action-done data-[state=checked]:bg-action-done",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block size-8 rounded-full bg-white shadow-[0_2px_4px_rgba(24,24,27,0.25)] transition-transform duration-75 ease-out data-[state=checked]:translate-x-8 data-[state=unchecked]:translate-x-0" />
    </SwitchPrimitive.Root>
  );
}
