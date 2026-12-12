"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

export type NavTab<T extends string> = {
  key: T;
  label: string;
  count: number;
};

type NavTabsProps<T extends string> = {
  tabs: readonly NavTab<T>[];
  active: T;
  onChange: (key: T) => void;
  label: string;
  panelId: string;
};

/**
 * Adapted from `adopt/codse-animata/animata/navigation/nav-tabs.tsx` L26–45.
 * Shared-layout pill + tablist roles, horizontal scroll, 44px targets,
 * `tabular-nums` counts, reduced-motion safe.
 */
export function NavTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  panelId,
}: NavTabsProps<T>) {
  const layoutId = useId();
  const reduced = usePrefersReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto rounded-full bg-action-later p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`${panelId}-tab-${tab.key}`}
            aria-selected={selected}
            aria-controls={panelId}
            onClick={() => onChange(tab.key)}
            className={cn(
              "relative flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-75 ease-out",
              selected ? "text-white" : "text-ink-muted hover:text-ink",
            )}
          >
            <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
            <span
              className={cn(
                "relative z-10 text-[12px] tabular-nums",
                selected ? "text-white/80" : "text-ink-muted",
              )}
            >
              {tab.count}
            </span>
            {selected ? (
              <motion.span
                layoutId={layoutId}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", duration: 0.35, bounce: 0.15 }
                }
                className="absolute inset-0 rounded-full bg-hud-pill"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
