"use client";

import { useEffect } from "react";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { Sparkles, WifiOff, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DbReadout } from "@/components/ui/db-readout";
import { LevelMeter } from "@/components/ui/level-meter";
import { LiveWaveform } from "@/components/ui/live-waveform";
import { useLang } from "@/lib/i18n";
import type { MicrophoneStatus } from "@/lib/use-microphone";
import type { UsePushToTalkResult } from "./usePushToTalk";
import { VoiceFallbackPanel } from "./VoiceFallbackPanel";
import { VoicePttButton } from "./VoicePttButton";
import { VoiceReplyCard } from "./VoiceReplyCard";

export type VoicePttOverlayProps = {
  ptt: UsePushToTalkResult;
  online: boolean;
  buttonHandlers: ButtonHTMLAttributes<HTMLButtonElement>;
};

const MIC_BADGE = {
  idle: { tone: "neutral", key: "pttMicIdle" },
  acquiring: { tone: "stop", key: "pttMicAcquiring" },
  active: { tone: "start", key: "pttMicActive" },
  denied: { tone: "destination", key: "pttMicDeniedShort" },
  unavailable: { tone: "destination", key: "pttMicUnavailableShort" },
  error: { tone: "destination", key: "pttMicErrorShort" },
} as const satisfies Record<
  MicrophoneStatus,
  { tone: "neutral" | "stop" | "start" | "destination"; key: string }
>;

/**
 * Walkie-Talkie PTT Overlay (`10b`, Artboard 14).
 * Sheet & walkie-talkie flow adapted from
 * `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx`
 * L299–341 & L491–502.
 */
export function VoicePttOverlay({
  ptt,
  online,
  buttonHandlers,
}: VoicePttOverlayProps): ReactElement | null {
  const { t } = useLang();
  const { isOpen, stage, micStatus, meterFrame, reducedMotion, reply } = ptt;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        ptt.close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, ptt]);

  if (!isOpen) return null;

  const isLive = stage === "acquiring" || stage === "recording";
  const isBusy = stage === "processing";

  return (
    <div
      data-slot="voice-ptt-overlay"
      data-stage={stage}
      data-mic-status={micStatus}
      className="fixed inset-0 z-40 flex items-end justify-center"
    >
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={ptt.close}
        className="pb-backdrop-enter absolute inset-0 cursor-default bg-[rgba(35,35,37,0.6)]"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-ptt-title"
        className="pb-sheet-enter relative z-10 max-h-[88dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] border-t border-[#948F86]/40 bg-surface-card px-6 pt-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_-12px_36px_rgba(24,24,27,0.22)]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <h2 id="voice-ptt-title" className="truncate text-[20px] font-semibold leading-[1.25] text-ink">
              {t("pttTitle")}
            </h2>
            <Badge tone={MIC_BADGE[micStatus].tone} size="sm" data-slot="mic-badge">
              {t(MIC_BADGE[micStatus].key)}
            </Badge>
          </div>
          <button
            type="button"
            onClick={ptt.close}
            aria-label={t("pttClose")}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-[#2D2D30] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
          >
            <X aria-hidden className="size-5" strokeWidth={2.4} />
          </button>
        </div>

        {!online ? (
          <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-warn-hitl/40 bg-warn-hitl/5 px-3 py-2 text-[13px] font-medium text-[#92400E]">
            <WifiOff aria-hidden className="size-4 shrink-0" strokeWidth={2.2} />
            <span>{t("pttOfflineQueued")}</span>
          </div>
        ) : null}
        {ptt.whisperState.phase === "loading" ||
        ptt.whisperState.phase === "ready" ? (
          <div className="mt-2 flex items-center gap-2 rounded-[12px] bg-accent-voice-soft px-3 py-1.5 text-[12px] font-semibold text-[#9A3412]">
            <Sparkles aria-hidden className="size-3.5 shrink-0" strokeWidth={2.2} />
            <span>
              {ptt.whisperState.phase === "loading"
                ? t("pttWhisperLoading", {
                    pct: String(ptt.whisperState.progress),
                  })
                : t("pttWhisperActive")}
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2">
          <LiveWaveform
            bars={meterFrame.bars}
            active={isLive}
            reducedMotion={reducedMotion}
            rafRunning={meterFrame.rafRunning}
          />
          <div className="flex items-center gap-3">
            <LevelMeter
              peakDb={meterFrame.peakDb}
              holdDb={meterFrame.holdDb}
              active={isLive}
              label={t("pttMeterLabel")}
            />
            <DbReadout value={meterFrame.peakDb} active={isLive} />
          </div>
        </div>

        <VoicePttButton
          stage={stage}
          reducedMotion={reducedMotion}
          showExamples={stage === "idle" && !reply && !ptt.fallbackOpen}
          buttonHandlers={buttonHandlers}
        />

        {reply !== null && !ptt.fallbackOpen ? (
          <VoiceReplyCard
            reply={reply}
            isSpeaking={ptt.isSpeaking}
            onReplay={ptt.replayTts}
            onStop={ptt.stopTts}
          />
        ) : null}

        {ptt.fallbackOpen ? (
          <VoiceFallbackPanel
            draft={ptt.fallbackDraft}
            onDraftChange={ptt.setFallbackDraft}
            onSubmit={ptt.submitText}
            onCloseToThumbDeck={ptt.close}
            busy={isBusy}
            offline={!online}
            reasonMessage={ptt.fallbackReason}
          />
        ) : null}
      </section>
    </div>
  );
}
