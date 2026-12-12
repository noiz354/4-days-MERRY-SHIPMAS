"use client";

import { Card, CardTitle } from "@/components/ui/card";
import { phaseGanttRows } from "@/lib/debrief-analytics";
import { useLang, phaseLabel } from "@/lib/i18n";
import type { DebriefPayload, TripBundle } from "@/lib/types";

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/** kibo/Gantt pattern adapted read-only: horizontal Phase bars (≤180 lines). */
export function PhaseGanttCard({ bundle, debrief }: Props) {
  const { t, lang } = useLang();
  const rows = phaseGanttRows(bundle, debrief);
  const aria = rows
    .map((row) => `${phaseLabel(lang, row.phase)} ${row.durationMin}`)
    .join(", ");

  return (
    <Card>
      <CardTitle>{t("debriefGanttTitle")}</CardTitle>
      <div className="mt-3" role="img" aria-label={`${t("debriefGanttAria")} ${aria}`}>
        <div className="flex w-full flex-col gap-2">
          {rows.map((row) => (
            <div key={row.phase} className="flex items-center gap-2">
              <span className="w-20 shrink-0 truncate text-[13px] font-medium text-ink">
                {phaseLabel(lang, row.phase)}
              </span>
              <div className="relative h-6 flex-1 rounded-[8px] bg-action-later">
                <div
                  aria-hidden
                  className="absolute top-0 h-full rounded-[8px] bg-accent-voice"
                  style={{
                    left: `${Math.min(72, row.offsetMin)}%`,
                    width: `${Math.max(4, Math.min(24, row.pctWidth))}%`,
                  }}
                />
              </div>
              <span className="w-14 shrink-0 text-right text-[13px] tabular-nums text-ink-muted">
                {row.durationMin} min
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
