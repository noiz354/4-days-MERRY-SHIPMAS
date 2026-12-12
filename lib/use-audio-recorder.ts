"use client";

import { useCallback, useRef, useState } from "react";

export type RecorderError = "denied" | "unsupported" | null;

export type UseAudioRecorder = {
  isRecording: boolean;
  levels: number[];
  error: RecorderError;
  start: () => Promise<void>;
  stop: () => Promise<Blob | null>;
};

const BAR_COUNT = 9;

/**
 * Adapted from `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts`
 * L6–79: typed end to end, blob resolved on `stop`, analyser bars for the PTT
 * waveform, and every track/context released when recording ends.
 */
export function useAudioRecorder(): UseAudioRecorder {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolverRef = useRef<((blob: Blob | null) => void) | null>(null);
  const frameRef = useRef<number | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  const [error, setError] = useState<RecorderError>(null);

  const cleanup = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    if (contextRef.current) void contextRef.current.close();
    contextRef.current = null;
    setIsRecording(false);
    setLevels([]);
  }, []);

  const start = useCallback(async () => {
    if (recorderRef.current) return;
    setError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      });
      recorder.addEventListener("stop", () => {
        const blob = chunksRef.current.length
          ? new Blob(chunksRef.current, { type: recorder.mimeType })
          : null;
        chunksRef.current = [];
        resolverRef.current?.(blob);
        resolverRef.current = null;
        cleanup();
      });

      recorder.start();
      setIsRecording(true);

      const context = new AudioContext();
      contextRef.current = context;
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      context.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const step = Math.max(1, Math.floor(data.length / BAR_COUNT));
        setLevels(
          Array.from(
            { length: BAR_COUNT },
            (_, index) => (data[index * step] ?? 0) / 255,
          ),
        );
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } catch {
      setError("denied");
      cleanup();
    }
  }, [cleanup]);

  const stop = useCallback(
    () =>
      new Promise<Blob | null>((resolve) => {
        const recorder = recorderRef.current;
        if (!recorder || recorder.state === "inactive") {
          cleanup();
          resolve(null);
          return;
        }
        resolverRef.current = resolve;
        recorder.stop();
      }),
    [cleanup],
  );

  return { isRecording, levels, error, start, stop };
}
