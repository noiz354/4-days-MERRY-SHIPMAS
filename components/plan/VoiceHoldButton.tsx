"use client";

import { useCallback, useEffect, useState } from "react";
import { Mic, Square } from "lucide-react";
import { toast } from "sonner";
import { LiveWaveform } from "@/components/setup/LiveWaveform";
import { getLang, translate, useLang } from "@/lib/i18n";
import { transcribeLocally } from "@/lib/local-whisper";
import { usePowerFeature } from "@/lib/power-features";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import { cn } from "@/lib/utils";
import { TranscriptReviewOverlay } from "./TranscriptReviewOverlay";
import type { PlanBusy } from "./usePlanState";

type VoiceHoldButtonProps = {
  busy: PlanBusy;
  offline: boolean;
  onTranscript: (text: string) => Promise<void>;
};

/** Gemini-style toggle mic: tap to start, waveform + stop button while recording. */
export function VoiceHoldButton({ busy, offline, onTranscript }: VoiceHoldButtonProps) {
  const { t, lang } = useLang();
  const whisper = usePowerFeature("localWhisper");
  const { isRecording, levels, error, start, stop } = useAudioRecorder();
  const [transcribing, setTranscribing] = useState(false);
  /** Raw hearing awaiting review; null = overlay closed. Never auto-sends. */
  const [pendingText, setPendingText] = useState<string | null>(null);
  const disabled = busy !== null || transcribing || pendingText !== null;

  useEffect(() => {
    if (!error) return;
    toast.error(translate(getLang(), error === "denied" ? "voiceDenied" : "planVoiceFallback"));
  }, [error]);

  const finishRecording = useCallback(async () => {
    const blob = await stop();
    if (!blob) return;
    if (!whisper || offline) {
      toast(translate(getLang(), "planVoiceFallback"));
      return;
    }
    setTranscribing(true);
    const text = await transcribeLocally(blob, lang);
    setTranscribing(false);
    setPendingText(text && text.trim().length >= 2 ? text : "");
  }, [lang, offline, stop, whisper]);

  return (
    <>
      <div
        className={cn(
          "flex h-14 w-full items-center gap-3 rounded-[16px] border px-3 transition-[border-color,background-color] duration-150",
          isRecording
            ? "border-accent-voice bg-accent-voice-soft"
            : "border-border-input/40 bg-surface-card",
        )}
      >
        {/* Left: status / live waveform while recording */}
        <div className="flex min-w-0 flex-1 items-center gap-3" aria-live="polite">
          {isRecording ? (
            <LiveWaveform active bars={levels} />
          ) : (
            <Mic aria-hidden className="size-5 shrink-0 text-accent-voice" strokeWidth={2.4} />
          )}
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
            {isRecording
              ? t("planRecording")
              : transcribing
                ? t("planTranscribing")
                : t("planHoldVoice")}
          </span>
        </div>

        {/* Right: toggle — mic to start, square to stop (Gemini pattern) */}
        {isRecording ? (
          <button
            type="button"
            aria-label={t("planStopRecord")}
            aria-busy={transcribing}
            disabled={disabled}
            onClick={() => void finishRecording()}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-voice text-white shadow-[0_3px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out hover:bg-[#A93A0B] active:translate-y-[2px] active:shadow-[0_1px_0_0_#9A3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Square aria-hidden className="size-5 fill-current" strokeWidth={2.4} />
          </button>
        ) : (
          <button
            type="button"
            aria-label={t("planStartRecord")}
            aria-busy={transcribing}
            disabled={disabled}
            onClick={() => void start()}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-voice text-white shadow-[0_3px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out hover:bg-[#A93A0B] active:translate-y-[2px] active:shadow-[0_1px_0_0_#9A3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Mic aria-hidden className="size-5" strokeWidth={2.4} />
          </button>
        )}
      </div>

      {pendingText !== null ? (
        <TranscriptReviewOverlay
          initialText={pendingText}
          onConfirm={(text) => {
            setPendingText(null);
            void onTranscript(text);
          }}
          onCancel={() => setPendingText(null)}
        />
      ) : null}
    </>
  );
}
