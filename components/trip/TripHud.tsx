"use client";

import Link from "next/link";
import type { ReactElement } from "react";
import { Settings, WifiOff } from "lucide-react";
import { phaseLabel, useLang } from "@/lib/i18n";
import { formatCountdown } from "@/lib/trip-queue";
import type { PhaseT } from "@/lib/types";
import { useNow } from "@/lib/use-now";

export type TripHudProps = {
  phase: PhaseT;
  itemCount: number;
  departureAt: string;
  checkoutAt: string;
  meName: string;
  progress: { done: number; total: number };
  connection: "connecting" | "live" | "lost";
  onOpenRoles: () => void;
  onDemo: () => void;
};

/** Zone 1: 2 high-contrast `--hud-pill` pills + Demo / Settings shortcuts. */
export function TripHud({
  phase,
  itemCount,
  departureAt,
  checkoutAt,
  meName,
  progress,
  connection,
  onOpenRoles,
  onDemo,
}: TripHudProps): ReactElement {
  const { t, lang } = useLang();
  const now = useNow();

  function contextLabel(): string {
    switch (phase) {
      case "PRE_DEPARTURE": {
        const { h, m } = formatCountdown(departureAt, now);
        return t("tripHudDeparture", { h: String(h), m: String(m) });
      }
      case "TRANSIT":
        return t("tripHudOnRoad");
      case "ARRIVAL_OFFLOADING":
        return t("tripHudUnloading", { n: String(itemCount) });
      case "STAY":
        return t("tripHudStay");
      case "PRE_CHECKOUT": {
        const { h, m } = formatCountdown(checkoutAt, now);
        return t("tripHudCheckout", { h: String(h), m: String(m) });
      }
      case "FINAL_SWEEP":
        return t("tripHudFinalSweep");
      default:
        return phaseLabel(lang, phase);
    }
  }

  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <p className="flex min-h-11 min-w-0 flex-1 items-center truncate rounded-full bg-hud-pill px-4 text-[13px] font-semibold tabular-nums text-white">
          {contextLabel()}
        </p>
        <button
          type="button"
          onClick={onOpenRoles}
          className="min-h-11 shrink-0 rounded-full bg-hud-pill px-4 text-[13px] font-semibold text-white tabular-nums transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {meName} {progress.done}/{progress.total}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDemo}
          className="min-h-11 rounded-full border border-border-input/40 px-3 text-[12px] font-semibold text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {t("tripDemo")}
        </button>
        <Link
          href="/settings"
          aria-label={t("tripSettings")}
          className="inline-flex size-11 items-center justify-center rounded-full border border-border-input/40 text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          <Settings aria-hidden className="size-4" strokeWidth={2.2} />
        </Link>
        {connection === "lost" ? (
          <span
            role="status"
            className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-warn-hitl"
          >
            <WifiOff aria-hidden className="size-4" strokeWidth={2.4} />
            <span className="sr-only">{t("tripLiveLost")}</span>
          </span>
        ) : null}
      </div>
    </header>
  );
}
