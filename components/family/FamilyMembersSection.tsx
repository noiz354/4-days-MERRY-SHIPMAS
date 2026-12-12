"use client";

import type { ReactElement } from "react";
import type { MemberMetric } from "@/lib/family-metrics";
import type { Lang } from "@/lib/i18n";
import { MemberBentoCard } from "./MemberBentoCard";

export type FamilyMembersSectionProps = {
  metrics: readonly MemberMetric[];
  lang: Lang;
  filter: string;
  membersLabel: string;
  canNavigate: boolean;
  focusLabel: (name: string) => string;
  roleBadgeLabel: (role: string) => string;
};

/** Member Bento cards list (tabpanel for the Role Switcher). */
export function FamilyMembersSection({
  metrics,
  lang,
  filter,
  membersLabel,
  canNavigate,
  focusLabel,
  roleBadgeLabel,
}: FamilyMembersSectionProps): ReactElement {
  return (
    <section
      id="family-members"
      role="tabpanel"
      aria-labelledby={`family-members-tab-${filter}`}
      aria-label={membersLabel}
      className="mb-4 flex w-full flex-col gap-3"
    >
      {metrics.map((metric) => (
        <MemberBentoCard
          key={metric.member.id}
          metric={metric}
          lang={lang}
          roleBadgeLabel={roleBadgeLabel(metric.member.role)}
          focusLabel={focusLabel(metric.member.displayName)}
          progressLabel={`${metric.member.displayName} ${metric.packed}/${metric.total}`}
          canNavigate={canNavigate}
        />
      ))}
    </section>
  );
}
