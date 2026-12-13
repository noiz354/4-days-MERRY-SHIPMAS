"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, type VoiceSetupResult } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

export type VoiceFillState = "idle" | "recording" | "filling";
export type VoiceFillError = "denied" | "unsupported" | "failed";

type Options = {
  lang: Lang;
  onFilled: (result: VoiceSetupResult) => void;
  onError: (error: VoiceFillError) => void;
};

export type VoiceFill = {
  state: VoiceFillState;
  bars: number[];
  seconds: number;
  start: () => Promise<void>;
  stop: () => void;
};

const BAR_COUNT = 9;

async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function pickMimeType(): string | undefined {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

/**
 * MediaRecorder + mic level side effects for the setup PTT buttons.
 * `shortcut: localWhisper falls back to POST /api/voice; add the offline
 * Transformers.js worker when offline STT is demo-critical.`
 */
export function useVoiceFill({ lang, onFilled, onError }: Options): VoiceFill {
  const reducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState<VoiceFillState>("idle");
  const [bars, setBars] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(0);

  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const context = useRef<AudioContext | null>(null);
  const frame = useRef(0);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingStop = useRef(false);
  const unmounted = useRef(false);
  const handlers = useRef({ onFilled, onError, lang });

  useEffect(() => {
    handlers.current = { onFilled, onError, lang };
  });

  const stopMeter = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (ticker.current) clearInterval(ticker.current);
    ticker.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void context.current?.close().catch(() => undefined);
    context.current = null;
    recorder.current = null;
  }, []);

  const finish = useCallback(
    async (blob: Blob) => {
      setState("filling");
      try {
        const result = await api.voiceSetupFill({
          audioBase64: await toBase64(blob),
          audioMimeType: blob.type || undefined,
          lang: handlers.current.lang,
        });
        handlers.current.onFilled(result);
      } catch {
        handlers.current.onError("failed");
      } finally {
        if (!unmounted.current) {
          setState("idle");
          setBars([]);
          setSeconds(0);
        }
      }
    },
    [],
  );

  const attachMeter = useCallback(
    (media: MediaStream) => {
      if (!reducedMotion) {
        try {
          const audio = new AudioContext();
          const source = audio.createMediaStreamSource(media);
          const analyser = audio.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          context.current = audio;
          const data = new Uint8Array(analyser.frequencyBinCount);
          const draw = () => {
            analyser.getByteFrequencyData(data);
            const next = Array.from(
              { length: BAR_COUNT },
              (_, index) => (data[index] ?? 0) / 255,
            );
            setBars(next);
            frame.current = requestAnimationFrame(draw);
          };
          frame.current = requestAnimationFrame(draw);
        } catch {
          /* visual meter is optional; recording still works */
        }
      }
      ticker.current = setInterval(() => {
        if (recorder.current) {
          setSeconds((value) => value + 1);
        }
      }, 1000);
    },
    [reducedMotion],
  );

  const start = useCallback(async () => {
    if (state !== "idle") return;
    pendingStop.current = false;
    if (typeof navigator === "undefined" || !navigator.mediaDevices) {
      handlers.current.onError("unsupported");
      return;
    }
    setSeconds(0);
    setState("recording");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (unmounted.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      navigator.vibrate?.(20);
      const mimeType = pickMimeType();
      const next = mimeType
        ? new MediaRecorder(media, { mimeType })
        : new MediaRecorder(media);
      const chunks: Blob[] = [];
      next.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      next.onstop = () => {
        const blob = new Blob(chunks, { type: next.mimeType || "audio/webm" });
        stopMeter();
        if (unmounted.current) return;
        if (blob.size === 0) {
          setState("idle");
          handlers.current.onError("failed");
          return;
        }
        void finish(blob);
      };
      recorder.current = next;
      next.start();
      attachMeter(media);
      if (pendingStop.current) {
        window.setTimeout(() => next.stop(), 250);
      }
    } catch (error) {
      stopMeter();
      setState("idle");
      const denied = error instanceof DOMException && error.name === "NotAllowedError";
      handlers.current.onError(denied ? "denied" : "failed");
    }
  }, [attachMeter, finish, state, stopMeter]);

  const stop = useCallback(() => {
    if (state !== "recording") return;
    const next = recorder.current;
    if (next && next.state === "recording") {
      next.stop();
    } else {
      pendingStop.current = true;
    }
  }, [state]);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
      stopMeter();
    };
  }, [stopMeter]);

  return { state, bars, seconds, start, stop };
}
