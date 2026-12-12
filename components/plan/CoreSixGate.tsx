"use client";

import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Core-6 Must-Have Gate — brief 09 §2 item 2. */
export function CoreSixGate({ count }: { count: number }) {
  const { t } = useLang();
  const safe = count >= 6;
  const progressLabel = t("planCoreProgress", { n: String(count) });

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
