"use client";

import { useLang } from "@/lib/i18n";
import { FamilyHeatmapCard } from "./FamilyHeatmapCard";
import { MemberMetricsTableCard } from "./MemberMetricsTableCard";
import { PhaseGanttCard } from "./PhaseGanttCard";
import { TripCalendarCard } from "./TripCalendarCard";
import type { DebriefPayload, TripBundle } from "@/lib/types";

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/** Tab "Analitik Lengkap": 4 widgets composed, each in its own card. */
export function FullAnalyticsTab({ bundle, debrief }: Props) {
  const { t } = useLang();
  return (
    <section
      aria-label={t("debriefAnalyticsAria")}
      className="flex flex-col gap-4"
      data-testid="full-analytics"
    >
      <PhaseGanttCard bundle={bundle} debrief={debrief} />
      <MemberMetricsTableCard bundle={bundle} debrief={debrief} />
      <FamilyHeatmapCard bundle={bundle} debrief={debrief} />
      <TripCalendarCard bundle={bundle} />
    </section>
  );
}
