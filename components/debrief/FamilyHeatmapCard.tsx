"use client";

import { useMemo } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { heatPoints30 } from "@/lib/debrief-analytics";
import { useLang } from "@/lib/i18n";
import type { DebriefPayload, TripBundle } from "@/lib/types";

const RAMP = ["#F3EDE4", "#FFF3EC", "#FDBA74", "#FB923C", "#EA580C"] as const;

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/** kibo/ContributionGraph pattern: 30-day grid on the `--accent-voice` ramp. */
export function FamilyHeatmapCard({ bundle, debrief }: Props) {
  const { t } = useLang();
  const points = useMemo(
    () => heatPoints30(bundle, debrief),
    [bundle, debrief],
  );
  const total = points.reduce((sum, point) => sum + point.count, 0);

  return (
    <Card>
      <CardTitle>{t("debriefHeatmapTitle")}</CardTitle>
      <p className="mt-1 text-[13px] tabular-nums text-ink-muted">
        {total} · {t("debriefHeatmapAria")}
      </p>
      <div className="mt-3" role="img" aria-label={t("debriefHeatmapAria")}>
        <div className="grid w-full grid-cols-10 gap-1.5">
          {points.map((point) => (
            <span
              key={point.date}
              title={`${point.date}: ${point.count}`}
              aria-hidden
              className="aspect-square w-full rounded-[6px]"
              style={{ background: RAMP[point.level] ?? RAMP[0] }}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
