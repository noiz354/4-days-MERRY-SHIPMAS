"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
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

/** 56px PTT: hold to record, release to transcribe (localWhisper or fallback). */
export function VoiceHoldButton({
  busy,
  offline,
  onTranscript,
}: VoiceHoldButtonProps) {
  const { t, lang } = useLang();
  const whisper = usePowerFeature("localWhisper");
  const { isRecording, levels, error, start, stop } = useAudioRecorder();
  const [transcribing, setTranscribing] = useState(false);
  /** Raw hearing awaiting review; null = overlay closed. Never auto-sends. */
  const [pendingText, setPendingText] = useState<string | null>(null);
  const pressedRef = useRef(false);

  useEffect(() => {
    if (!error) return;
    toast.error(
      translate(
        getLang(),
        error === "denied" ? "voiceDenied" : "planVoiceFallback",
      ),
    );
  }, [error]);

  const stopPress = useCallback(async () => {
    pressedRef.current = false;
    const blob = await stop();
    if (!blob) return;
    if (!whisper || offline) {
      toast(translate(getLang(), "planVoiceFallback"));
      return;
    }
    setTranscribing(true);
    const text = await transcribeLocally(blob, lang);
    setTranscribing(false);
    if (!text || text.trim().length < 2) {
      setPendingText("");
      return;
    }
    setPendingText(text);
  }, [lang, offline, stop, whisper]);

  const startPress = useCallback(() => {
    pressedRef.current = true;
    void start().then(() => {
      if (!pressedRef.current) void stopPress();
    });
  }, [start, stopPress]);

  return (
    <>
    <button
      type="button"
      aria-busy={isRecording || transcribing}
      disabled={busy !== null || transcribing || pendingText !== null}
      onPointerDown={(event) => {
        event.preventDefault();
        startPress();
      }}
      onPointerUp={() => void stopPress()}
      onPointerLeave={() => {
        if (isRecording) void stopPress();
      }}
      onPointerCancel={() => void stopPress()}
      onKeyDown={(event) => {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          startPress();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          void stopPress();
        }
      }}
      className={cn(
        "flex h-14 w-full touch-none items-center justify-center gap-3 rounded-[16px] bg-accent-voice px-4 text-[15px] font-semibold text-white shadow-[0_6px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#9A3412] disabled:opacity-70",
        isRecording && "ring-2 ring-accent-voice ring-offset-2",
      )}
    >
      {isRecording ? (
        <LiveWaveform active bars={levels} />
      ) : (
        <Mic aria-hidden className="size-5 shrink-0" strokeWidth={2.4} />
      )}
      <span>
        {isRecording
          ? t("planRecording")
          : transcribing
            ? t("planTranscribing")
            : t("planHoldVoice")}
      </span>
    </button>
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
