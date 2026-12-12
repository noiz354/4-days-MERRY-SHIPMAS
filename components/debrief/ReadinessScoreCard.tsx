"use client";

import { useMemo } from "react";
import {
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Counter } from "@/components/ui/counter";
import { useLang, phaseLabel } from "@/lib/i18n";
import { gradeForScore, subScores } from "@/lib/debrief-analytics";
import type { SubScoreKey } from "@/lib/debrief-analytics";
import type { DebriefPayload, TripBundle } from "@/lib/types";

const SUB_COLORS: Record<SubScoreKey, string> = {
  essentials: "var(--accent-voice)",
  perishable: "var(--action-done)",
  onTime: "var(--info-weather)",
  vision: "var(--warn-hitl)",
};

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/**
 * `reui/Pie` donut (center score) + `reui/RadialBarChart` sub-scores +
 * `reui/Timeline` DRAFT → COMPLETED (brief 15 §2 #6).
 * Every chart carries a screen-reader text summary.
 */
export function ReadinessScoreCard({ bundle, debrief }: Props) {
  const { t, lang } = useLang();
  const grade = gradeForScore(debrief.readinessScore);
  const subs = useMemo(
    () => subScores(bundle, debrief),
    [bundle, debrief],
  );
  const subLabel = (key: SubScoreKey): string =>
    ({
      essentials: t("debriefSubEssentials"),
      perishable: t("debriefSubPerishable"),
      onTime: t("debriefSubOnTime"),
      vision: t("debriefSubVision"),
    })[key];
  const radialData = subs.map((sub) => ({
    name: sub.key,
    score: sub.score,
    fill: SUB_COLORS[sub.key],
  }));
  const donutData = [
    { name: "ready", value: debrief.readinessScore, fill: "var(--accent-voice)" },
    { name: "left", value: 100 - debrief.readinessScore, fill: "var(--action-later)" },
  ];
  const ariaSummary =
    `${t("debriefReadinessTitle")}: ${debrief.readinessScore}/100, Grade ${grade}. ` +
    subs.map((sub) => `${subLabel(sub.key)} ${sub.score}`).join(", ") +
    ".";
  const gradeTone = grade === "A" ? "start" : grade === "B" ? "stop" : "destination";

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <CardTitle>{t("debriefReadinessTitle")}</CardTitle>
        <Badge tone={gradeTone} size="md" aria-label={`Grade ${grade}`}>
          Grade {grade}
        </Badge>
      </div>

      <div className="relative mt-2 h-[180px] w-full" role="img" aria-label={ariaSummary}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="62%"
              outerRadius="88%"
              startAngle={90}
              endAngle={-270}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {donutData.map((row) => (
                <Cell key={row.name} fill={row.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[32px] font-semibold leading-none tabular-nums text-ink">
            <Counter value={debrief.readinessScore} />
          </span>
          <span className="mt-1 text-[13px] tabular-nums text-ink-muted">/100</span>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
        {subs.map((sub) => (
          <li
            key={sub.key}
            className="flex items-center justify-between gap-2 rounded-[12px] bg-action-later px-3 py-2"
          >
            <span className="flex items-center gap-1.5 font-medium text-ink">
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ background: SUB_COLORS[sub.key] }}
              />
              {subLabel(sub.key)}
            </span>
            <span className="font-semibold tabular-nums text-ink">{sub.score}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 h-[120px] w-full" role="img" aria-label={subs.map((s) => `${subLabel(s.key)} ${s.score}`).join(", ")}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            data={radialData}
            innerRadius="30%"
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            {radialData.map((row) => (
              <RadialBar
                key={row.name}
                dataKey="score"
                angleAxisId={0}
                cornerRadius={6}
                fill={row.fill}
              />
            ))}
          </RadialBarChart>
        </ResponsiveContainer>
      </div>

      <h3 className="mt-4 text-[15px] font-semibold leading-[1.35] text-ink">
        {t("debriefTimelineTitle")}
      </h3>
      <ol className="mt-3 flex flex-col gap-0" aria-label={t("debriefTimelineTitle")}>
        {debrief.phases.map((row, index) => {
          const last = index === debrief.phases.length - 1;
          return (
            <li key={row.phase} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  aria-hidden
                  className="mt-0.5 size-3 shrink-0 rounded-full border-2 border-action-done bg-action-done"
                />
                {!last ? (
                  <span aria-hidden className="w-0.5 flex-1 bg-action-done/40" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 pb-4">
                <p className="text-[15px] font-semibold leading-[1.35] text-ink">
                  {phaseLabel(lang, row.phase)}
                </p>
                <p className="text-[12px] tabular-nums text-ink-muted">
                  {new Date(row.completedAt).toLocaleString(
                    lang === "id" ? "id-ID" : "en-US",
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
