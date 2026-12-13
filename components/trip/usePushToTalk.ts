"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { vibratePttStart } from "@/lib/haptics";
import { getLang, translate, useLang } from "@/lib/i18n";
import {
  isLocalWhisperReady,
  transcribeLocally,
  warmupLocalWhisper,
  type LocalWhisperProgress,
} from "@/lib/local-whisper";
import { isPowerFeatureEnabled } from "@/lib/power-features";
import { cancelSpeech, speakReply, unlockSafariAudio } from "@/lib/tts-unlock";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import {
  useMicrophone,
  type AudioMeterFrame,
  type MicrophoneStatus,
} from "@/lib/use-microphone";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useSpeechCapture } from "@/lib/use-speech-capture";
import {
  audioBlobToBase64,
  parseOfflineVoiceCommand,
  sanitizeTranscript,
  type NarrowedVoiceAction,
} from "@/lib/voice-utils";

export const MIN_HOLD_MS = 300;
const STICKY_ERROR = { duration: Infinity };

export type PttStage =
  | "idle"
  | "acquiring"
  | "recording"
  | "processing"
  | "replying"
  | "error";

export type VoiceReplyState = {
  transcript: string;
  reply: string;
  lang: "id" | "en";
  actions: NarrowedVoiceAction[];
};

export type UsePushToTalkOptions = {
  tripId: string | null;
  online: boolean;
  applyVoiceActions: (rawActions: unknown) => Promise<NarrowedVoiceAction[]>;
  queueOfflineVoiceCommand: (
    action: "DONE" | "LATER",
    needle: string | null,
  ) => boolean;
};

export type UsePushToTalkResult = {
  isOpen: boolean;
  stage: PttStage;
  micStatus: MicrophoneStatus;
  meterFrame: AudioMeterFrame;
  reducedMotion: boolean;
  reply: VoiceReplyState | null;
  isSpeaking: boolean;
  fallbackOpen: boolean;
  fallbackDraft: string;
  fallbackReason: string | null;
  whisperState: LocalWhisperProgress;
  setFallbackDraft: (value: string) => void;
  startHold: () => void;
  endHold: () => void;
  cancelHold: () => void;
  submitText: (text: string) => void;
  replayTts: () => void;
  stopTts: () => void;
  close: () => void;
};

const IDLE_WHISPER: LocalWhisperProgress = { phase: "idle", progress: 0 };

/**
 * Push-to-Talk state machine for `/trip` Walkie-Talkie Overlay:
 * enforces `stateRef`, `performance.now()` `< 300 ms` hold guard, silent
 * `pointercancel`, late `getUserMedia` release guard, 8 s STT timeout,
 * `localWhisper` toggle gate, and full teardown on `Escape`/offline/unmount.
 */
export function usePushToTalk({
  tripId,
  online,
  applyVoiceActions,
  queueOfflineVoiceCommand,
}: UsePushToTalkOptions): UsePushToTalkResult {
  const { lang } = useLang();
  const reducedMotion = usePrefersReducedMotion();
  const microphone = useMicrophone({ reducedMotion });
  const recorder = useAudioRecorder();
  const speech = useSpeechCapture();

  const { acquire: acquireMic, release: releaseMic } = microphone;
  const {
    startWithStream: startRecorder,
    stop: stopRecorder,
    abort: abortRecorder,
  } = recorder;
  const {
    start: startSpeech,
    finish: finishSpeech,
    abort: abortSpeech,
  } = speech;

  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState<PttStage>("idle");
  const [reply, setReply] = useState<VoiceReplyState | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [fallbackDraft, setFallbackDraft] = useState("");
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [whisperState, setWhisperState] =
    useState<LocalWhisperProgress>(IDLE_WHISPER);

  const stateRef = useRef<PttStage>("idle");
  const pressStartRef = useRef(0);
  const releasedRef = useRef(true);
  const lastTranscriptRef = useRef("");
  const onlineRef = useRef(online);
  const tripIdRef = useRef(tripId);
  const mountedRef = useRef(true);
  const whisperUnsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onlineRef.current = online;
    tripIdRef.current = tripId;
  }, [online, tripId]);

  const setStageSynced = useCallback((next: PttStage): void => {
    stateRef.current = next;
    setStage(next);
  }, []);

  const stopHardware = useCallback((): void => {
    abortRecorder();
    abortSpeech();
    releaseMic();
  }, [abortRecorder, abortSpeech, releaseMic]);

  const openFallback = useCallback(
    (reason: string | null, prefill?: string): void => {
      if (prefill !== undefined) {
        lastTranscriptRef.current = prefill;
        setFallbackDraft(prefill);
      } else {
        setFallbackDraft(lastTranscriptRef.current);
      }
      setReply(null);
      setFallbackReason(reason);
      setFallbackOpen(true);
      setStageSynced("error");
    },
    [setStageSynced],
  );

  const triggerSpeak = useCallback((text: string, resLang: "id" | "en"): void => {
    speakReply(text, resLang, {
      onStart: () => {
        if (mountedRef.current) setIsSpeaking(true);
      },
      onEnd: () => {
        if (mountedRef.current) setIsSpeaking(false);
      },
      onError: () => {
        if (mountedRef.current) setIsSpeaking(false);
      },
    });
  }, []);

  const dispatchVoice = useCallback(
    async (payload: {
      text?: string;
      audioBase64?: string;
      audioMimeType?: string;
    }): Promise<void> => {
      const currentTripId = tripIdRef.current;
      const currentLang = getLang();
      if (!currentTripId) {
        openFallback(translate(currentLang, "pttErrorToast"), payload.text);
        return;
      }

      try {
        const res = await api.sendTripVoice(currentTripId, {
          ...payload,
          lang: currentLang,
        });
        if (!mountedRef.current || stateRef.current !== "processing") return;
        const transcript = sanitizeTranscript(
          res.transcript || payload.text || "",
        );
        if (transcript) lastTranscriptRef.current = transcript;
        const actions = await applyVoiceActions(res.actions);
        // Re-check stage after async actions (e.g. Escape pressed during GET).
        if (!mountedRef.current || stateRef.current !== "processing") return;
        setFallbackOpen(false);
        setFallbackReason(null);
        setReply({ transcript, reply: res.reply, lang: res.lang, actions });
        setStageSynced("replying");
        triggerSpeak(res.reply, res.lang);
      } catch {
        if (!mountedRef.current || stateRef.current !== "processing") return;
        toast.error(translate(currentLang, "pttErrorToast"), STICKY_ERROR);
        openFallback(
          translate(currentLang, "pttFallbackHint"),
          payload.text ?? lastTranscriptRef.current,
        );
      }
    },
    [applyVoiceActions, openFallback, setStageSynced, triggerSpeak],
  );

  const handleOfflineCommand = useCallback(
    (captured: string | null): void => {
      const currentLang = getLang();
      const parsed = captured ? parseOfflineVoiceCommand(captured) : null;
      if (parsed && queueOfflineVoiceCommand(parsed.action, parsed.needle)) {
        const notice = translate(currentLang, "pttOfflineQueued");
        toast.success(notice);
        setFallbackOpen(false);
        setReply({
          transcript: captured ?? "",
          reply: notice,
          lang: currentLang,
          actions: [],
        });
        setStageSynced("replying");
        return;
      }
      const needNet = translate(currentLang, "pttOfflineNeedNet");
      toast.error(needNet, STICKY_ERROR);
      openFallback(needNet, captured ?? lastTranscriptRef.current);
    },
    [openFallback, queueOfflineVoiceCommand, setStageSynced],
  );

  const startHold = useCallback((): void => {
    if (
      stateRef.current === "acquiring" ||
      stateRef.current === "recording" ||
      stateRef.current === "processing"
    ) {
      return;
    }
    vibratePttStart();
    unlockSafariAudio();
    cancelSpeech();
    setIsSpeaking(false);
    setReply(null);
    setFallbackOpen(false);
    setFallbackReason(null);
    setIsOpen(true);

    if (isPowerFeatureEnabled("localWhisper") && !whisperUnsubRef.current) {
      whisperUnsubRef.current = warmupLocalWhisper((next) => {
        if (mountedRef.current) setWhisperState(next);
      });
    }

    releasedRef.current = false;
    pressStartRef.current = performance.now();
    setStageSynced("acquiring");

    const activeLang = lang;
    void acquireMic().then(({ stream, status }) => {
      if (!mountedRef.current || releasedRef.current) {
        stream?.getTracks().forEach((track) => track.stop());
        return;
      }
      if (stream === null) {
        const currentLang = getLang();
        const reason = translate(
          currentLang,
          status === "unavailable" ? "pttMicUnavailable" : "pttMicDenied",
        );
        toast.error(reason, STICKY_ERROR);
        openFallback(reason);
        return;
      }
      const hasRecorder = startRecorder(stream);
      const useBrowserSpeech =
        !hasRecorder ||
        (typeof window !== "undefined" && "SpeechRecognition" in window);
      if (useBrowserSpeech) startSpeech(activeLang);
      setStageSynced("recording");
    });
  }, [
    acquireMic,
    lang,
    openFallback,
    setStageSynced,
    startRecorder,
    startSpeech,
  ]);

  const endHold = useCallback((): void => {
    const current = stateRef.current;
    if (current !== "acquiring" && current !== "recording") return;
    releasedRef.current = true;
    const holdMs = performance.now() - pressStartRef.current;

    if (holdMs < MIN_HOLD_MS) {
      stopHardware();
      setStageSynced("idle");
      toast(translate(getLang(), "pttHoldLonger"));
      return;
    }

    if (current === "acquiring") {
      stopHardware();
      openFallback(translate(getLang(), "pttFallbackHint"));
      return;
    }

    setStageSynced("processing");
    void (async () => {
      const blob = await stopRecorder();
      releaseMic();
      const speechOutcome = await finishSpeech();
      if (!mountedRef.current || stateRef.current !== "processing") return;

      if (
        (speechOutcome.status === "timeout" ||
          speechOutcome.status === "empty") &&
        !blob
      ) {
        toast.error(translate(getLang(), "pttErrorToast"), STICKY_ERROR);
        openFallback(translate(getLang(), "pttFallbackHint"));
        return;
      }

      let captured =
        speechOutcome.status === "ok" ? speechOutcome.transcript : "";
      if (captured) lastTranscriptRef.current = captured;

      const whisperEnabled = isPowerFeatureEnabled("localWhisper");
      if (!onlineRef.current) {
        if (!captured && blob && whisperEnabled) {
          const localText = await transcribeLocally(blob, getLang(), {
            onProgress: (next) => {
              if (mountedRef.current) setWhisperState(next);
            },
          });
          if (localText) {
            captured = sanitizeTranscript(localText);
            lastTranscriptRef.current = captured;
          }
        }
        if (!mountedRef.current || stateRef.current !== "processing") return;
        handleOfflineCommand(captured || null);
        return;
      }

      if (!captured && blob && whisperEnabled && isLocalWhisperReady()) {
        const localText = await transcribeLocally(blob, getLang());
        if (localText) {
          captured = sanitizeTranscript(localText);
          lastTranscriptRef.current = captured;
        }
      }

      const audioBase64 = blob
        ? await audioBlobToBase64(blob).catch(() => "")
        : "";
      if (!mountedRef.current || stateRef.current !== "processing") return;

      if (!captured && !audioBase64) {
        openFallback(translate(getLang(), "pttFallbackHint"));
        return;
      }
      await dispatchVoice({
        ...(captured ? { text: captured } : {}),
        ...(audioBase64 ? { audioBase64, audioMimeType: blob?.type || undefined } : {}),
      });
    })();
  }, [
    dispatchVoice,
    finishSpeech,
    handleOfflineCommand,
    openFallback,
    releaseMic,
    setStageSynced,
    stopHardware,
    stopRecorder,
  ]);

  const cancelHold = useCallback((): void => {
    releasedRef.current = true;
    stopHardware();
    if (stateRef.current === "acquiring" || stateRef.current === "recording") {
      setStageSynced("idle");
    }
  }, [setStageSynced, stopHardware]);

  const submitText = useCallback(
    (rawText: string): void => {
      const clean = sanitizeTranscript(rawText);
      if (clean.length < 2 || stateRef.current === "processing") return;
      unlockSafariAudio();
      lastTranscriptRef.current = clean;
      setFallbackDraft(clean);
      setIsOpen(true);

      if (!onlineRef.current) {
        handleOfflineCommand(clean);
        return;
      }
      setStageSynced("processing");
      void dispatchVoice({ text: clean });
    },
    [dispatchVoice, handleOfflineCommand, setStageSynced],
  );

  const stopTts = useCallback((): void => {
    cancelSpeech();
    setIsSpeaking(false);
  }, []);

  const replayTts = useCallback((): void => {
    if (!reply) return;
    unlockSafariAudio();
    triggerSpeak(reply.reply, reply.lang);
  }, [reply, triggerSpeak]);

  const close = useCallback((): void => {
    releasedRef.current = true;
    stopHardware();
    cancelSpeech();
    setIsSpeaking(false);
    setFallbackOpen(false);
    setStageSynced("idle");
    setIsOpen(false);
  }, [setStageSynced, stopHardware]);

  // Sudden offline transition tears down hardware, STT timer, and active TTS cleanly.
  const prevOnlineRef = useRef(online);
  useEffect(() => {
    const droppedOffline = prevOnlineRef.current && !online;
    prevOnlineRef.current = online;
    if (!droppedOffline) return;
    const current = stateRef.current;
    if (
      current === "acquiring" ||
      current === "recording" ||
      current === "processing" ||
      current === "replying"
    ) {
      releasedRef.current = true;
      stopHardware();
      cancelSpeech();
      setIsSpeaking(false);
      if (current !== "replying") {
        openFallback(translate(getLang(), "pttOfflineNeedNet"));
      }
    }
  }, [online, openFallback, stopHardware]);

  // True unmount cleanup only (never triggered on state re-renders).
  const teardownRef = useRef<() => void>(() => {});
  useEffect(() => {
    teardownRef.current = () => {
      releasedRef.current = true;
      stopHardware();
      cancelSpeech();
      whisperUnsubRef.current?.();
      whisperUnsubRef.current = null;
    };
  }, [stopHardware]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      teardownRef.current();
    };
  }, []);

  return {
    isOpen,
    stage,
    micStatus: microphone.status,
    meterFrame: microphone.frame,
    reducedMotion,
    reply,
    isSpeaking,
    fallbackOpen,
    fallbackDraft,
    fallbackReason,
    whisperState,
    setFallbackDraft,
    startHold,
    endHold,
    cancelHold,
    submitText,
    replayTts,
    stopTts,
    close,
  };
}
