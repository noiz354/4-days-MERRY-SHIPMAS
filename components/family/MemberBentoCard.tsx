"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/ui/icon-tile";
import { ProgressBar } from "@/components/ui/progress-bar";
import { roleSubtitle, type MemberMetric } from "@/lib/family-metrics";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type MemberBentoCardProps = {
  metric: MemberMetric;
  lang: Lang;
  /** Localized role badge (`Driver` / `Sopir`). */
  roleBadgeLabel: string;
  /** Localized `Open {name}'s Focus` string. */
  focusLabel: string;
  /** `{packed}/{total}` progressbar label. */
  progressLabel: string;
  canNavigate: boolean;
};

function roleTone(role: string): "role-dad" | "role-mom" | "role-kid" | "neutral" {
  if (role === "ayah") return "role-dad";
  if (role === "ibu") return "role-mom";
  if (role === "anak") return "role-kid";
  return "neutral";
}

/** One Member Bento card: IconTile, name + role Badge, ProgressBar, ratio. */
export function MemberBentoCard({
  metric,
  lang,
  roleBadgeLabel,
  focusLabel,
  progressLabel,
  canNavigate,
}: MemberBentoCardProps): ReactElement {
  const { member, packed, total, pct } = metric;
  const href = `/trip?member=${encodeURIComponent(member.id)}`;

  const body = (
    <>
      <div className="flex items-center gap-3">
        <IconTile variant="soft" size="lg" aria-hidden>
          <UserRound aria-hidden className="size-6" strokeWidth={2.5} />
        </IconTile>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[16px] font-semibold leading-[1.3]">{member.displayName}</h3>
            <Badge tone={roleTone(member.role)}>{roleBadgeLabel}</Badge>
          </div>
          <p className="mt-0.5 truncate text-[13px] leading-[1.35] text-ink-muted">
            {roleSubtitle(member, lang)}
          </p>
        </div>
        <span className="shrink-0 text-[20px] font-semibold tabular-nums leading-[1.2]" aria-hidden>
          {pct}%
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <ProgressBar
          value={packed}
          max={total > 0 ? total : 1}
          label={progressLabel}
          className="min-w-0 flex-1"
        />
        <span className="shrink-0 text-[15px] font-medium tabular-nums leading-[1.5]">
          {packed}/{total}
        </span>
      </div>
    </>
  );

  const shell =
    "block w-full rounded-[24px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas";

  const cta = canNavigate ? (
    <span
      className={cn(
        "mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] bg-accent-voice px-4 text-[15px] font-semibold text-white",
        "shadow-[0_6px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out",
        "active:translate-y-[4px] active:shadow-[0_2px_0_0_#9A3412]",
      )}
    >
      {focusLabel}
      <ArrowRight aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
    </span>
  ) : null;

  if (!canNavigate) {
    return (
      <section data-slot="member-bento-card" className={shell}>
        {body}
      </section>
    );
  }

  // Whole card is the link (§2 row 4: tap membuka antrean Member di /trip).
  return (
    <Link href={href} data-slot="member-bento-card" className={shell} aria-label={focusLabel}>
      {body}
      {cta}
    </Link>
  );
}
