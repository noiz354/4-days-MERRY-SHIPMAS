"use client";

import { AlertTriangle, CloudSun } from "lucide-react";
import type { WeatherSummary } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

type Props = { weather: WeatherSummary | null; error: boolean; onRetry: () => void };

export function WeatherPreviewCard({ weather, error, onRetry }: Props) {
  const { t } = useLang();
  return (
    <section className="rounded-[20px] border border-border-input/30 bg-bg-canvas p-5">
      <div className="flex items-center gap-2">
        <CloudSun aria-hidden className="size-5" />
        <h2 className="text-[17px] font-semibold">{weather?.summary ?? t("weatherUnavailable")}</h2>
      </div>
      {error ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[14px] text-ink-muted">
            <AlertTriangle aria-hidden className="size-4" />{t("weatherUnavailable")}
          </p>
          <Button type="button" variant="secondary" size="compact" className="min-h-11" onClick={onRetry}>
            {t("retry")}
          </Button>
        </div>
      ) : weather ? (
        <p className="mt-2 text-[14px] tabular-nums text-ink-muted">
          {weather.origin ? `${weather.origin.name} ${weather.origin.tempC}°C ${weather.origin.condition}` : ""}
          {weather.origin && weather.destination ? " → " : ""}
          {weather.destination ? `${weather.destination.name} ${weather.destination.tempC}°C ${weather.destination.condition}` : ""}
        </p>
      ) : (
        <div aria-hidden className="mt-3 h-10 animate-pulse rounded-[16px] bg-bg-canvas" />
      )}
    </section>
  );
}
