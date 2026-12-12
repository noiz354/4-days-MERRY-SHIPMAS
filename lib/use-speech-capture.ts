"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Lang } from "@/lib/i18n";
import { bcp47ForLang } from "@/lib/tts-unlock";
import { sanitizeTranscript } from "@/lib/voice-utils";

export const STT_TIMEOUT_MS = 8000;

export type SpeechCaptureOutcome =
  | { status: "ok"; transcript: string }
  | { status: "empty" }
  | { status: "timeout" }
  | { status: "unavailable" };

type SpeechResultAlternative = { transcript: string };
type SpeechResultItem = { 0?: SpeechResultAlternative; length: number };
type SpeechResultEvent = { results: ArrayLike<SpeechResultItem> };
type SpeechErrorEvent = { error: string };

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
};

function getSpeechCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === "undefined") return null;
  const win = window as SpeechWindow;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export type UseSpeechCapture = {
  start: (lang: Lang) => boolean;
  finish: () => Promise<SpeechCaptureOutcome>;
  abort: () => void;
};

/**
 * Browser `SpeechRecognition` adapter enforcing `interimResults: false`,
 * `continuous: false`, an exact 8-second post-`pointerup` timeout, and
 * whitespace-only rejection.
 */
export function useSpeechCapture(): UseSpeechCapture {
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const outcomeRef = useRef<SpeechCaptureOutcome | null>(null);
  const resolverRef = useRef<((outcome: SpeechCaptureOutcome) => void) | null>(
    null,
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const settle = useCallback(
    (outcome: SpeechCaptureOutcome): void => {
      clearTimer();
      outcomeRef.current = outcome;
      const resolve = resolverRef.current;
      resolverRef.current = null;
      resolve?.(outcome);
    },
    [clearTimer],
  );

  const abort = useCallback((): void => {
    clearTimer();
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    outcomeRef.current = null;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        /* ignore */
      }
    }
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.({ status: "unavailable" });
  }, [clearTimer]);

  const start = useCallback(
    (lang: Lang): boolean => {
      abort();
      const Ctor = getSpeechCtor();
      if (!Ctor) return false;
      try {
        const recognition = new Ctor();
        recognition.lang = bcp47ForLang(lang);
        recognition.interimResults = false;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;
        outcomeRef.current = null;

        recognition.onresult = (event: SpeechResultEvent) => {
          const parts: string[] = [];
          for (let i = 0; i < event.results.length; i += 1) {
            const alt = event.results[i]?.[0];
            if (alt && typeof alt.transcript === "string") {
              parts.push(alt.transcript);
            }
          }
          const sanitized = sanitizeTranscript(parts.join(" "));
          if (sanitized.length === 0) {
            settle({ status: "empty" });
          } else {
            settle({ status: "ok", transcript: sanitized });
          }
        };

        recognition.onerror = () => {
          if (outcomeRef.current === null) {
            settle({ status: "unavailable" });
          }
        };

        recognition.onend = () => {
          if (outcomeRef.current === null) {
            settle({ status: "unavailable" });
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch {
        recognitionRef.current = null;
        return false;
      }
    },
    [abort, settle],
  );

  const finish = useCallback((): Promise<SpeechCaptureOutcome> => {
    if (outcomeRef.current !== null) {
      const done = outcomeRef.current;
      outcomeRef.current = null;
      recognitionRef.current = null;
      return Promise.resolve(done);
    }
    const recognition = recognitionRef.current;
    if (!recognition) {
      return Promise.resolve({ status: "unavailable" });
    }

    return new Promise<SpeechCaptureOutcome>((resolve) => {
      resolverRef.current = (outcome) => {
        recognitionRef.current = null;
        outcomeRef.current = null;
        resolve(outcome);
      };
      timerRef.current = setTimeout(() => {
        const current = recognitionRef.current;
        recognitionRef.current = null;
        if (current) {
          current.onresult = null;
          current.onerror = null;
          current.onend = null;
          try {
            current.abort();
          } catch {
            /* ignore */
          }
        }
        settle({ status: "timeout" });
      }, STT_TIMEOUT_MS);

      try {
        recognition.stop();
      } catch {
        settle({ status: "unavailable" });
      }
    });
  }, [settle]);

  useEffect(() => abort, [abort]);

  return { start, finish, abort };
}
