"use client";

import { Card, CardTitle } from "@/components/ui/card";
import { Counter } from "@/components/ui/counter";
import { ItemEmoji } from "@/components/ui/ItemEmoji";
import { formatDuration } from "@/lib/geo";
import { useLang } from "@/lib/i18n";
import { iconKeyForSaved } from "@/lib/debrief-analytics";
import type { DebriefPayload, TripBundle } from "@/lib/types";

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/** 2×2 Bento metrics + "Saved by Co-Pilot" card (brief 15 §2 #4–#5). */
export function DebriefMetricsAndSaved({ bundle, debrief }: Props) {
  const { t, lang } = useLang();
  const metrics: { label: string; value: React.ReactNode }[] = [
    {
      label: t("debriefDistance"),
      value: (
        <>
          <Counter value={debrief.distanceKm} /> km
        </>
      ),
    },
    { label: t("debriefDuration"), value: formatDuration(debrief.durationMin, lang) },
    {
      label: t("debriefStops"),
      value: <Counter value={debrief.stopsCount} />,
    },
    {
      label: t("debriefReadiness"),
      value: (
        <>
          <Counter value={debrief.readinessScore} />
          <span className="text-[13px] text-ink-muted">/100</span>
        </>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3" role="list" aria-label={t("debriefTitle")}>
        {metrics.map((metric) => (
          <Card key={metric.label} className="p-4" role="listitem">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
              {metric.label}
            </p>
            <p className="mt-1 text-[24px] font-semibold leading-[1.2] tabular-nums text-ink">
              {metric.value}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <CardTitle>{t("debriefSavedTitle")}</CardTitle>
        {debrief.savedItems.length === 0 ? (
          <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
            {t("debriefSavedEmpty")}
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {debrief.savedItems.map((name) => (
              <li
                key={name}
                className="flex min-h-11 items-center gap-3 rounded-[16px] bg-action-later px-3 py-1.5"
              >
                <ItemEmoji iconKey={iconKeyForSaved(name, bundle.items)} size={30} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
