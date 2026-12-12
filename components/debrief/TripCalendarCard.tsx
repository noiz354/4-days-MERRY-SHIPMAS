"use client";

import { useMemo } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { calendarDays30 } from "@/lib/debrief-analytics";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { TripBundle } from "@/lib/types";

type Props = { bundle: TripBundle };

/** kibo/Calendar pattern: last 30 days, trip window highlighted (accent). */
export function TripCalendarCard({ bundle }: Props) {
  const { t } = useLang();
  const days = useMemo(() => calendarDays30(bundle), [bundle]);

  return (
    <Card>
      <CardTitle>{t("debriefCalendarTitle")}</CardTitle>
      <div className="mt-3" role="img" aria-label={t("debriefCalendarAria")}>
        <div className="grid w-full grid-cols-7 gap-1.5">
          {days.map((day) => (
            <span
              key={day.date}
              title={day.date}
              aria-hidden
              className={cn(
                "flex aspect-square items-center justify-center rounded-[10px] text-[13px] tabular-nums",
                day.inTrip
                  ? "bg-accent-voice font-semibold text-white"
                  : day.isToday
                    ? "border-2 border-accent-voice font-semibold text-accent-voice"
                    : day.isPast
                      ? "bg-action-later text-ink-muted"
                      : "bg-surface-card text-ink",
              )}
            >
              {day.dayOfMonth}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-muted">
        <span aria-hidden className="size-3 rounded-[4px] bg-accent-voice" />
        {t("debriefCalendarLegend")} ·{" "}
        <span className="tabular-nums">
          {bundle.trip.departureAt.slice(0, 10)} → {bundle.trip.checkoutAt.slice(0, 10)}
        </span>
      </p>
    </Card>
  );
}
