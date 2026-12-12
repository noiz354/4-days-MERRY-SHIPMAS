"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  step: 1 | 2 | 3 | 4;
  onPrev: () => void;
  onNext: () => void;
  nextLabel?: string;
  busy?: boolean;
  children: ReactNode;
};

/** Shared 4-step host wizard shell: progress header + Prev/Next row. */
export function StepShell({
  step,
  onPrev,
  onNext,
  nextLabel,
  busy,
  children,
}: Props) {
  const { t } = useLang();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <header
        aria-label={t("stepperLabel", { step: String(step) })}
        className="flex h-11 items-center justify-between gap-3"
      >
        <div aria-hidden className="flex flex-1 items-center gap-2">
          {[1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={cn(
                "h-1 flex-1 rounded-full",
                index <= step ? "bg-accent-voice" : "bg-[#8C867B]/30",
              )}
            />
          ))}
        </div>
        <span className="text-[13px] font-semibold tabular-nums text-ink-muted">
          {step} / 4
        </span>
      </header>

      <div className="mt-6 flex-1">{children}</div>

      <nav className="mt-6 grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" size="action" onClick={onPrev}>
          {t("prev")}
        </Button>
        <Button
          type="button"
          variant="primary"
          size="action"
          onClick={onNext}
          disabled={busy}
          aria-busy={busy || undefined}
        >
          {nextLabel ?? t("next")}
        </Button>
      </nav>
    </main>
  );
}
