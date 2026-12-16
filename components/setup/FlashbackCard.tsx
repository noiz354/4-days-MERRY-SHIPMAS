"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FlashbackResult } from "@/lib/api";
import { useLang } from "@/lib/i18n";

type Props = { flashback: FlashbackResult | null; loading: boolean };

const PAGE = 12;

function fmtDate(iso: string, lang: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function FlashbackCard({ flashback, loading }: Props) {
  const { t, lang } = useLang();
  const [shown, setShown] = useState(PAGE);
  const speak = () => {
    if (!flashback?.story || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(flashback.story);
    u.lang = "id-ID";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  };

  const past = flashback?.pastTrips ?? [];
  const visiblePast = past.slice(0, shown);

  return (
    <section aria-live="polite" className="rounded-[24px] border border-border-input/30 bg-bg-canvas p-5">
      <div className="flex items-center gap-2">
        <History aria-hidden className="size-5" />
        <h2 className="text-[17px] font-semibold">
          {flashback?.matched ? t("flashbackBadge") : t("coldStartBadge")}
        </h2>
        {flashback?.matched ? (
          <span className="ml-auto rounded-full bg-action-later px-2 py-0.5 text-[12px] font-semibold tabular-nums text-ink">
            {Math.round(flashback.similarity * 100)}%
          </span>
        ) : null}
      </div>

      {loading ? (
        <div aria-hidden className="mt-3 h-16 animate-pulse rounded-[16px] bg-bg-canvas" />
      ) : flashback?.matched && flashback.story ? (
        <>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{flashback.story}</p>
          <Button type="button" variant="secondary" size="action" className="mt-4 min-h-11" onClick={speak}>
            {t("flashbackListen")}
          </Button>
        </>
      ) : (
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
          {flashback ? t("coldStartBody") : t("noHistory")}
        </p>
      )}

      {past.length > 0 ? (
        <div className="mt-5 border-t border-border-input/30 pt-4">
          <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-ink-muted">
            {t("pastTripsTitle", { n: String(past.length) })}
          </h3>
          <ul className="flex flex-col gap-2">
            {visiblePast.map((trip) => (
              <li
                key={trip.tripId}
                className="flex items-baseline justify-between gap-3 rounded-[12px] bg-surface-card px-3 py-2"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold">
                    {trip.originName} → {trip.destinationName}
                  </span>
                  <span className="block text-[12px] text-ink-muted">
                    {fmtDate(trip.departureAt, lang)} · {trip.vehicleType}
                  </span>
                </span>
                <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink">
                  {trip.distanceKm} km
                </span>
              </li>
            ))}
          </ul>
          {past.length > shown ? (
            <Button
              type="button"
              variant="secondary"
              size="compact"
              className="mt-3 min-h-11 w-full"
              onClick={() => setShown((v) => v + PAGE)}
            >
              {t("pastTripLoadMore")} ({past.length - shown})
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
