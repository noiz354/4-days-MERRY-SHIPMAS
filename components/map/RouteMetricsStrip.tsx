"use client";

import { Clock, CloudOff, CloudSun } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { formatDuration } from "@/lib/geo";
import { Badge } from "@/components/ui/badge";
import { Counter } from "@/components/ui/counter";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import type { WeatherState } from "./useMapPicker";

type Props = {
  distanceKm: number;
  durationMin: number;
  weather: WeatherState;
  online: boolean;
};

function WeatherPill({ weather }: { weather: WeatherState }) {
  const { t } = useLang();

  if (weather.status === "loading") {
    return (
      <span className="inline-flex items-center gap-2">
        <Skeleton className="h-8 w-24" />
        <span className="sr-only">{t("mapWeatherLoading")}</span>
      </span>
    );
  }
  if (weather.status === "error") {
    return (
      <Badge tone="neutral" size="md">
        <CloudOff aria-hidden className="size-4" strokeWidth={2} />
        {t("mapWeatherFailed")}
      </Badge>
    );
  }
  return (
    <Badge tone="stop" size="md">
      <CloudSun aria-hidden className="size-4 shrink-0" strokeWidth={2} />
      <span>{weather.data.summary}</span>
    </Badge>
  );
}

export function RouteMetricsStrip({ distanceKm, durationMin, weather, online }: Props) {
  const { t, lang } = useLang();

  return (
    <section className="rounded-[24px] border border-[#948F86]/40 bg-surface-card px-4 py-3 shadow-[0_4px_0_0_#D4CFC5]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
          {t("mapDistance")}
        </span>
        <StatusPill online={online} label={online ? t("mapStatusOnline") : t("mapStatusOffline")} />
      </div>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <p className="flex items-baseline gap-1 text-ink">
          <Counter value={distanceKm} className="text-[24px] font-semibold leading-none" />
          <span className="text-[15px] font-semibold">km</span>
        </p>
        <p className="flex items-center gap-1.5 text-[15px] font-semibold tabular-nums text-ink">
          <Clock aria-hidden className="size-4 text-ink-muted" strokeWidth={2} />
          <span className="sr-only">{t("mapDuration")}: </span>
          {formatDuration(durationMin, lang)}
        </p>
        <WeatherPill weather={weather} />
      </div>
    </section>
  );
}
