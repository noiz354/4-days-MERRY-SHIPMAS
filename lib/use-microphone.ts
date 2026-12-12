"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createBallistics,
  peakDb,
  rmsDb,
  SILENCE_DB,
} from "@/lib/audio-meters";

/** Adapted from `adopt/audiocn-ui/hooks/use-microphone.ts` L5–103. */
export type MicrophoneStatus =
  | "idle"
  | "acquiring"
  | "active"
  | "denied"
  | "unavailable"
  | "error";

export type AudioMeterFrame = {
  bars: number[];
  peakDb: number;
  rmsDb: number;
  holdDb: number;
  rafRunning: boolean;
};

export type UseMicrophoneOptions = {
  reducedMotion?: boolean;
};

export type AcquireResult = {
  stream: MediaStream | null;
  status: MicrophoneStatus;
};

export type UseMicrophoneResult = {
  status: MicrophoneStatus;
  frame: AudioMeterFrame;
  error: Error | null;
  acquire: () => Promise<AcquireResult>;
  release: () => void;
};

const BAR_COUNT = 16;
const EMPTY_BARS: number[] = Array.from({ length: BAR_COUNT }, () => 0);

const SILENT_FRAME: AudioMeterFrame = {
  bars: EMPTY_BARS,
  peakDb: SILENCE_DB,
  rmsDb: SILENCE_DB,
  holdDb: SILENCE_DB,
  rafRunning: false,
};

function stopStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

function statusForError(caught: unknown): MicrophoneStatus {
  if (!(caught instanceof DOMException)) return "error";
  if (caught.name === "NotAllowedError" || caught.name === "SecurityError") {
    return "denied";
  }
  if (
    caught.name === "NotFoundError" ||
    caught.name === "OverconstrainedError"
  ) {
    return "unavailable";
  }
  return "error";
}

function canOpenMicrophone(): boolean {
  return (
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

/**
 * 6-state microphone hook with live Web Audio AnalyserNode frames.
 * Strictly halts the RAF meter loop when `reducedMotion` is active, and
 * guards late `getUserMedia` resolutions with an operation generation counter.
 */
export function useMicrophone({
  reducedMotion = false,
}: UseMicrophoneOptions = {}): UseMicrophoneResult {
  const [status, setStatus] = useState<MicrophoneStatus>("idle");
  const [frame, setFrame] = useState<AudioMeterFrame>(SILENT_FRAME);
  const [error, setError] = useState<Error | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const opIdRef = useRef(0);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion && rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setFrame((prev) => ({ ...prev, rafRunning: false }));
    }
  }, [reducedMotion]);

  const stopAudioPipeline = useCallback((): void => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopStream(streamRef.current);
    streamRef.current = null;
    if (contextRef.current) {
      void contextRef.current.close().catch(() => {});
      contextRef.current = null;
    }
    setFrame(SILENT_FRAME);
  }, []);

  const release = useCallback((): void => {
    opIdRef.current += 1;
    stopAudioPipeline();
    setStatus((current) =>
      current === "denied" || current === "unavailable" ? current : "idle",
    );
  }, [stopAudioPipeline]);

  const startMeterLoop = useCallback((stream: MediaStream): void => {
    if (reducedMotionRef.current || typeof AudioContext === "undefined") {
      setFrame({
        bars: EMPTY_BARS,
        peakDb: -24,
        rmsDb: -28,
        holdDb: -24,
        rafRunning: false,
      });
      return;
    }

    try {
      const context = new AudioContext();
      contextRef.current = context;
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      context.createMediaStreamSource(stream).connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Float32Array(analyser.fftSize);
      const ballistics = createBallistics();
      const step = Math.max(1, Math.floor(freqData.length / BAR_COUNT));

      const tick = (nowMs: number): void => {
        if (reducedMotionRef.current || contextRef.current !== context) {
          rafRef.current = null;
          setFrame((prev) => ({ ...prev, rafRunning: false }));
          return;
        }
        analyser.getByteFrequencyData(freqData);
        analyser.getFloatTimeDomainData(timeData);
        const bars = Array.from(
          { length: BAR_COUNT },
          (_, index) => (freqData[index * step] ?? 0) / 255,
        );
        const rawPeak = peakDb(timeData);
        const rawRms = rmsDb(timeData);
        const smoothed = ballistics.step(rawPeak, nowMs);
        setFrame({
          bars,
          peakDb: smoothed.db,
          rmsDb: rawRms,
          holdDb: smoothed.holdDb,
          rafRunning: true,
        });
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setFrame(SILENT_FRAME);
    }
  }, []);

  const acquire = useCallback(async (): Promise<AcquireResult> => {
    opIdRef.current += 1;
    const opId = opIdRef.current;
    stopAudioPipeline();
    setError(null);

    if (!canOpenMicrophone()) {
      setStatus("unavailable");
      return { stream: null, status: "unavailable" };
    }

    setStatus("acquiring");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      // Late-release race guard: if released or unmounted while awaiting permission,
      // stop every track immediately so the hardware mic indicator never leaks.
      if (opIdRef.current !== opId) {
        stopStream(stream);
        return { stream: null, status: "idle" };
      }
      streamRef.current = stream;
      setStatus("active");
      startMeterLoop(stream);
      return { stream, status: "active" };
    } catch (caught: unknown) {
      if (opIdRef.current !== opId) return { stream: null, status: "idle" };
      const nextStatus = statusForError(caught);
      setStatus(nextStatus);
      setError(
        caught instanceof Error ? caught : new Error("Microphone error"),
      );
      return { stream: null, status: nextStatus };
    }
  }, [startMeterLoop, stopAudioPipeline]);

  useEffect(() => {
    return () => {
      opIdRef.current += 1;
      stopAudioPipeline();
    };
  }, [stopAudioPipeline]);

  return { status, frame, error, acquire, release };
}
