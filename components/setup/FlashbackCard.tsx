"use client";

import { History } from "lucide-react";
import type { FlashbackResult } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

type Props = { flashback: FlashbackResult | null; loading: boolean };

export function FlashbackCard({ flashback, loading }: Props) {
  const { t } = useLang();
  const speak = () => {
    if (!flashback?.story || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(flashback.story);
    u.lang = "id-ID";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  };
  return (
    <section aria-live="polite" className="rounded-[24px] border border-border-input/30 bg-bg-canvas p-5">
      <div className="flex items-center gap-2">
        <History aria-hidden className="size-5" />
        <h2 className="text-[17px] font-semibold">
          {flashback?.matched ? t("flashbackBadge") : t("coldStartBadge")}
        </h2>
        {flashback?.matched ? (
          <span className="ml-auto rounded-full bg-action-later px-2 py-0.5 text-[12px] font-semibold tabular-nums text-ink">
            {Math.round(flashback.similarity * 100)}%
          </span>
        ) : null}
      </div>
      {loading ? (
        <div aria-hidden className="mt-3 h-16 animate-pulse rounded-[16px] bg-bg-canvas" />
      ) : flashback?.matched && flashback.story ? (
        <>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{flashback.story}</p>
          <Button type="button" variant="secondary" size="action" className="mt-4 min-h-11" onClick={speak}>
            {t("flashbackListen")}
          </Button>
        </>
      ) : (
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
          {flashback ? t("coldStartBody") : t("noHistory")}
        </p>
      )}
    </section>
  );
}
