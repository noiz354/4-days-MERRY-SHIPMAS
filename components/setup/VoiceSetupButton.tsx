"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useEffect } from "react";
import { LoaderCircle, Mic } from "lucide-react";
import { toast } from "sonner";
import type { VoiceSetupResult } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { useOnlineStatus } from "@/lib/use-online-status";
import { LiveWaveform } from "./LiveWaveform";
import { useVoiceFill, type VoiceFillError } from "./useVoiceFill";

function clock(seconds: number): string {
  return `0:${String(seconds % 60).padStart(2, "0")}`;
}

/** PTT "fill by voice" for the 4-step wizard (brief 02 §2 #6). */
export function VoiceSetupButton({
  onFilled,
}: {
  onFilled: (result: VoiceSetupResult) => void;
}) {
  const { lang, t } = useLang();
  const online = useOnlineStatus();

  const { state, bars, seconds, start, stop } = useVoiceFill({
    lang,
    onFilled: (result) => {
      onFilled(result);
      toast.success(t("voiceSuccess"), { duration: 5000 });
    },
    onError: (error: VoiceFillError) => {
      const message =
        error === "denied"
          ? t("voiceDenied")
          : error === "unsupported"
            ? t("voiceDenied")
            : t("voiceFailed");
      toast.error(message, { duration: Infinity });
    },
  });

  const recording = state === "recording";
  const filling = state === "filling";
  const label = recording
    ? t("voiceRecording")
    : filling
      ? t("voiceFilling")
      : t("voiceIdle");

  const press = () => {
    if (!online) {
      toast.info(t("voiceOffline"), { duration: 5000 });
      return;
    }
    void start();
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    press();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) press();
  };

  useEffect(() => {
    if (!recording) return;
    const release = () => stop();
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [recording, stop]);

  return (
    <>
      <button
        type="button"
        aria-busy={filling || undefined}
        disabled={filling}
        onPointerDown={onPointerDown}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={onKeyDown}
        onKeyUp={stop}
        className="flex h-14 w-full touch-none select-none items-center justify-center gap-3 rounded-[16px] bg-accent-voice-soft px-4 text-[15px] font-semibold text-[#9A3412] transition-[transform,background-color] duration-75 ease-out hover:bg-[#FFE9DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas disabled:opacity-70"
      >
        {filling ? (
          <LoaderCircle aria-hidden className="size-5 shrink-0 animate-spin" strokeWidth={2.5} />
        ) : (
          <Mic aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
        )}
        <span>{label}</span>
        <LiveWaveform active={recording} bars={bars} />
        {recording ? (
          <span className="min-w-8 text-right text-[13px] tabular-nums">
            {clock(seconds)}
          </span>
        ) : null}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {label}
      </span>
    </>
  );
}
