"use client";

import type { ReactElement } from "react";
import { Smartphone, Volume2, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { AlertPayload } from "@/lib/alert-wire";

export type AlertLevel2BannerProps = {
  alert: AlertPayload;
  /** Telegram is disconnected → show the in-app Mi Band simulation. */
  telegramOff: boolean;
  onDismiss: () => void;
};

/**
 * Level 2 — focus banner below the HUD. The Mi Band line is adapted from
 * `adopt/binwiederhier-ntfy`'s "channel unavailable" fallback: the real wrist
 * buzz is unavailable, so the app says so and keeps the signal in-app.
 */
export function AlertLevel2Banner({
  alert,
  telegramOff,
  onDismiss,
}: AlertLevel2BannerProps): ReactElement {
  const { t } = useLang();

  return (
    <div
      data-slot="level2-banner"
      role="status"
      aria-live="polite"
      className="mb-2 rounded-[16px] border-2 border-warn-hitl/50 bg-[#FEF3C7] px-3 py-2.5 text-[#92400E] shadow-[0_4px_0_0_#E8D5A8]"
    >
      <div className="flex items-start gap-2">
        <Volume2 aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2.6} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold leading-[1.35]">{alert.title}</p>
          <p className="mt-0.5 text-[12px] leading-[1.45]">{alert.message}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("alertGotIt")}
          className="-mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92400E] focus-visible:ring-offset-2"
        >
          <X aria-hidden className="size-4" strokeWidth={2.6} />
        </button>
      </div>

      {telegramOff ? (
        <p className="mt-2 flex items-start gap-1.5 border-t border-[#92400E]/25 pt-2 text-[12px] font-medium leading-[1.45]">
          <Smartphone aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2.4} />
          {t("alertMiBandSim")}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onDismiss}
        className="mt-2 min-h-11 w-full rounded-[12px] bg-[#92400E] px-4 text-[13px] font-bold text-white transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92400E] focus-visible:ring-offset-2"
      >
        {t("alertGotIt")}
      </button>
    </div>
  );
}
