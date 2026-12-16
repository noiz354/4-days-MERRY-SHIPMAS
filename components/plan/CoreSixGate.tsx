"use client";

import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { CORE_SLOTS, coreSlotLabel, filledCoreSlots, type CoreSlotKey } from "@/lib/core-six";
import { useLang } from "@/lib/i18n";
import type { Item } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Core-6 Must-Have Gate — brief 09 §2 item 2. */
export function CoreSixGate({ count, items }: { count: number; items?: readonly Item[] }) {
  const { t, lang } = useLang();
  const safe = count >= 6;
  const progressLabel = t("planCoreProgress", { n: String(count) });
  const filled = items ? filledCoreSlots(items) : new Set<CoreSlotKey>();

  return (
    <Card
      className={cn(
        "rounded-[24px] p-4",
        safe && "border-action-done/40 bg-action-done/5",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {t("planCoreTitle")}
        </h2>
        <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink">
          {progressLabel}
        </span>
      </div>
      <ProgressBar value={count} label={progressLabel} className="mt-2" />
      {items ? (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={progressLabel}>
          {CORE_SLOTS.map((slot) => {
            const done = filled.has(slot.key);
            return (
              <li
                key={slot.key}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[12px] font-medium leading-none",
                  done
                    ? "bg-action-done/15 text-action-done"
                    : "border border-dashed border-border-input/60 text-ink-muted",
                )}
              >
                {done ? "✓ " : ""}
                {coreSlotLabel(slot.key, lang)}
              </li>
            );
          })}
        </ul>
      ) : null}
      {!safe && items && filled.size >= 1 && filled.size < CORE_SLOTS.length ? (
        <p className="mt-2 text-[12px] leading-[1.4] text-ink-muted">
          <span className="font-semibold text-ink">{t("planCoreMissing")}</span>{" "}
          {CORE_SLOTS.filter((slot) => !filled.has(slot.key))
            .map((slot) => coreSlotLabel(slot.key, lang))
            .join(", ")}
        </p>
      ) : null}
      {safe ? (
        <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-action-done/10 p-2.5 text-[13px] font-semibold leading-[1.4] text-action-done">
          <CheckCircle2
            aria-hidden
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={2.5}
          />
          <span>{t("planCoreSafe")}</span>
        </p>
      ) : null}
    </Card>
  );
}
