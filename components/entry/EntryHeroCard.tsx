"use client";

import { FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

/** Hero Card: badge, headline, subtitle and the single primary CTA. */
export function EntryHeroCard({
  busy,
  onDemo,
}: {
  busy: boolean;
  onDemo: () => void;
}) {
  const { t } = useLang();

  return (
    <section className="rounded-[28px] border border-[#948F86]/40 bg-surface-card p-6 shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]">
      <span className="inline-flex min-h-7 items-center rounded-full bg-accent-voice-soft px-3 text-[12px] font-semibold text-[#9A3412]">
        {t("badge")}
      </span>
      <h1 className="mt-3 text-[24px] font-semibold leading-[1.2] text-ink">
        {t("title")}
      </h1>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
        {t("subtitle")}
      </p>
      <Button
        className="mt-6"
        size="hero"
        variant="primary"
        onClick={onDemo}
        disabled={busy}
        aria-busy={busy || undefined}
      >
        <FlaskConical aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
        {busy ? t("busyDemo") : t("ctaDemo")}
      </Button>
    </section>
  );
}
