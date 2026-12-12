"use client";

import type { ReactElement } from "react";
import { Flag } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { stopRemaining } from "@/lib/trip-queue";
import type { Stop } from "@/lib/types";
import { useNow } from "@/lib/use-now";

export type StopHudStripProps = {
  stop: Stop | null;
  busy?: boolean;
  onAddStop: () => void;
  onResume: () => void;
};

/** Active Stop countdown (`tabular-nums`) + quick `+ Stop` / `Resume Trip`. */
export function StopHudStrip({
  stop,
  busy = false,
  onAddStop,
  onResume,
}: StopHudStripProps): ReactElement {
  const { t } = useLang();
  const now = useNow();
  const active = stop !== null && stop.status === "ACTIVE" ? stop : null;
  const remaining = active === null ? null : stopRemaining(active, now);
  const countdown =
    remaining === null
      ? null
      : t("tripCountdown", {
          h: String(remaining.h),
          m: String(remaining.m),
        });

  return (
    <div className="flex min-h-11 items-center gap-2 rounded-[16px] border border-border-input/40 bg-surface-card px-3 py-2">
      <Flag aria-hidden className="size-4 shrink-0 text-info-weather" strokeWidth={2.4} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold leading-[1.2]">
          {active === null ? t("tripNoActiveStop") : active.place.name}
        </p>
        {countdown !== null ? (
          <p className="tabular-nums text-[12px] leading-[1.3] text-ink-muted">
            {countdown}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={onAddStop}
        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-[12px] border border-border-input/40 px-3 text-[12px] font-semibold text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
      >
        {t("tripAddStop")}
      </button>
      {active !== null ? (
        <button
          type="button"
          disabled={busy}
          onClick={onResume}
          className="min-h-11 shrink-0 rounded-[12px] bg-hud-pill px-3 text-[12px] font-semibold text-white transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {t("tripResumeTrip")}
        </button>
      ) : null}
    </div>
  );
}
