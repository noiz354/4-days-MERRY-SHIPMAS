"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { FluentEmoji } from "@lobehub/fluent-emoji";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Counter } from "@/components/ui/counter";
import { useLang } from "@/lib/i18n";

export type KidCelebrationCardProps = {
  doneCount: number;
};

/**
 * All kid missions packed. Trophy glyph rendered directly from the same
 * adopt source (`@lobehub/fluent-emoji`) — the shared `ItemEmoji` map has
 * no trophy key and widening it would change `/trip` glyphs. Both CTAs
 * navigate with 0 API requests and never clear `pb.session`.
 */
export function KidCelebrationCard({
  doneCount,
}: KidCelebrationCardProps): ReactElement {
  const { t } = useLang();

  return (
    <Card
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-4 px-5 py-10 text-center"
    >
      <FluentEmoji emoji="🏆" size={160} type="3d" aria-hidden />
      <p className="text-[24px] font-bold leading-[1.25]">
        {t("kidCelebration")}
      </p>
      <p className="flex items-center gap-2 text-[20px] font-semibold text-[#9A3412]">
        <Counter value={doneCount} />
        <span>{t("kidStars", { n: "" }).trim()}</span>
      </p>
      <div className="flex w-full flex-col gap-3 pt-2">
        <Link
          href="/family"
          className="inline-flex min-h-[68px] w-full items-center justify-center rounded-[18px] bg-action-done px-6 text-[18px] font-bold text-white shadow-[0_5px_0_0_#0E5C3C] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {t("kidSeeFamily")}
        </Link>
        <Link href="/" className="w-full">
          <Button variant="secondary" size="hero" className="min-h-[68px]">
            {t("kidExit")}
          </Button>
        </Link>
      </div>
    </Card>
  );
}
