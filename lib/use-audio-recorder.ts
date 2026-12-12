"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderError = "denied" | "unsupported" | null;

export type RecordMimeType = {
  extension: "webm" | "mp4";
  mimeType: "audio/webm" | "audio/mp4";
};

/** Adapted from `adopt/lobehub-lobe-tts/src/core/utils/getRecordMineType.ts` L1–23. */
export function getRecordMimeType(): RecordMimeType {
  try {
    if (
      typeof MediaRecorder !== "undefined" &&
      MediaRecorder.isTypeSupported("audio/webm")
    ) {
      return { extension: "webm", mimeType: "audio/webm" };
    }
    return { extension: "mp4", mimeType: "audio/mp4" };
  } catch {
    return { extension: "webm", mimeType: "audio/webm" };
  }
}

export type UseAudioRecorder = {
  isRecording: boolean;
  levels: number[];
  error: RecorderError;
  start: () => Promise<void>;
  startWithStream: (stream: MediaStream) => boolean;
  stop: () => Promise<Blob | null>;
  abort: () => void;
};

const BAR_COUNT = 9;

function createMediaRecorder(stream: MediaStream): MediaRecorder {
  const { mimeType } = getRecordMimeType();
  try {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return new MediaRecorder(stream, { mimeType });
    }
  } catch {
    /* Fall back to browser default MIME type. */
  }
  return new MediaRecorder(stream);
}

/**
 * Adapted from `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts`
 * L6–79: cross-browser MIME detection, typed end to end, blob resolved on
 * `stop`, optional external `MediaStream` for shared PTT mic lifecycles, and
 * guaranteed `track.stop()` on release/abort/unmount.
 */
export function useAudioRecorder(): UseAudioRecorder {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const ownedStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolverRef = useRef<((blob: Blob | null) => void) | null>(null);
  const frameRef = useRef<number | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const abortedRef = useRef(false);
  const [isRecording, setIsRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  const [error, setError] = useState<RecorderError>(null);

  const cleanup = useCallback((): void => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    ownedStreamRef.current?.getTracks().forEach((track) => track.stop());
    ownedStreamRef.current = null;
    recorderRef.current = null;
    if (contextRef.current) void contextRef.current.close();
    contextRef.current = null;
    setIsRecording(false);
    setLevels([]);
  }, []);

  const attachRecorder = useCallback(
    (stream: MediaStream, ownStream: boolean): boolean => {
      if (typeof MediaRecorder === "undefined") {
        setError("unsupported");
        return false;
      }
      abortedRef.current = false;
      if (ownStream) ownedStreamRef.current = stream;
      const recorder = createMediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      });
      recorder.addEventListener("stop", () => {
        const wasAborted = abortedRef.current;
        const mime = recorder.mimeType || getRecordMimeType().mimeType;
        const blob =
          !wasAborted && chunksRef.current.length > 0
            ? new Blob(chunksRef.current, { type: mime })
            : null;
        chunksRef.current = [];
        const resolve = resolverRef.current;
        resolverRef.current = null;
        cleanup();
        resolve?.(blob);
      });

      recorder.start();
      setIsRecording(true);
      return true;
    },
    [cleanup],
  );

  const startWithStream = useCallback(
    (stream: MediaStream): boolean => {
      if (recorderRef.current) return false;
      setError(null);
      return attachRecorder(stream, false);
    },
    [attachRecorder],
  );

  const start = useCallback(async (): Promise<void> => {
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
      if (!attachRecorder(stream, true)) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const context = new AudioContext();
      contextRef.current = context;
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      context.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = (): void => {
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
  }, [attachRecorder, cleanup]);

  const stop = useCallback(
    (): Promise<Blob | null> =>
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

  const abort = useCallback((): void => {
    abortedRef.current = true;
    chunksRef.current = [];
    const recorder = recorderRef.current;
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch {
        /* recorder already stopped */
      }
    }
    cleanup();
    resolve?.(null);
  }, [cleanup]);

  useEffect(() => {
    return () => {
      abortedRef.current = true;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          /* ignore */
        }
      }
      cleanup();
    };
  }, [cleanup]);

  return { isRecording, levels, error, start, startWithStream, stop, abort };
}
