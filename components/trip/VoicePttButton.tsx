"use client";

import type { ButtonHTMLAttributes, ReactElement } from "react";
import { Loader2, Mic } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PttStage } from "./usePushToTalk";

export type VoicePttButtonProps = {
  stage: PttStage;
  reducedMotion: boolean;
  showExamples: boolean;
  buttonHandlers: ButtonHTMLAttributes<HTMLButtonElement>;
};

/**
 * 88×88 px PTT button with 2 radial pulse rings (`1200ms linear infinite`,
 * ring 2 `delay 600ms`; static `opacity: 0.18` under `prefers-reduced-motion`).
 * Adapted from `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx`
 * L491–502.
 */
export function VoicePttButton({
  stage,
  reducedMotion,
  showExamples,
  buttonHandlers,
}: VoicePttButtonProps): ReactElement {
  const { t } = useLang();
  const isLive = stage === "acquiring" || stage === "recording";
  const isBusy = stage === "processing";
  const statusCopy = isLive
    ? t("pttListening")
    : isBusy
      ? t("pttProcessing")
      : t("pttReady");

  return (
    <div className="mt-5 flex flex-col items-center gap-3">
      <div className="relative flex size-[112px] items-center justify-center">
        {isLive && reducedMotion ? (
          <span
            aria-hidden
            data-slot="ptt-pulse-ring"
            data-static="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-accent-voice opacity-[0.18]"
          />
        ) : null}
        {isLive && !reducedMotion ? (
          <>
            <span
              aria-hidden
              data-slot="ptt-pulse-ring"
              className="pb-ptt-ring-1 pointer-events-none absolute inset-3 rounded-full bg-accent-voice"
            />
            <span
              aria-hidden
              data-slot="ptt-pulse-ring"
              className="pb-ptt-ring-2 pointer-events-none absolute inset-3 rounded-full bg-accent-voice"
            />
          </>
        ) : null}
        <button
          type="button"
          disabled={isBusy}
          aria-label={t("tripHoldToTalk")}
          aria-pressed={isLive}
          data-slot="overlay-ptt-button"
          {...buttonHandlers}
          className={cn(
            "relative z-10 flex size-[88px] touch-none select-none items-center justify-center rounded-full bg-accent-voice text-white shadow-[0_6px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out enabled:active:translate-y-[4px] enabled:active:shadow-none disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2",
            isLive && "translate-y-[4px] shadow-none",
          )}
        >
          {isBusy ? (
            <Loader2
              aria-hidden
              className={cn("size-7", !reducedMotion && "animate-spin")}
              strokeWidth={2.4}
            />
          ) : (
            <Mic aria-hidden className="size-8" strokeWidth={2.4} />
          )}
        </button>
      </div>
      <p
        aria-busy={isBusy}
        className="text-center text-[15px] font-semibold text-ink"
      >
        {statusCopy}
      </p>
      {showExamples ? (
        <p className="text-center text-[13px] text-ink-muted">
          {t("pttExamples")}
        </p>
      ) : null}
    </div>
  );
}
