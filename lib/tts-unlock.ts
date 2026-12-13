"use client";

import { api } from "@/lib/api";

/**
 * Safari iOS AudioContext unlock + Neural TTS (server `/api/tts` with Edge/OpenAI/ElevenLabs)
 * with automatic bilingual Web Speech API fallback when offline or audio playback is blocked.
 */

let sharedAudioContext: AudioContext | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbort: AbortController | null = null;
let speechSeq = 0;

type SafariWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

/**
 * Unlock audio playback on Safari iOS inside the first user pointer/key gesture.
 * Plays a 1-sample silent buffer so async TTS continuations stay unmuted.
 */
export function unlockSafariAudio(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const AudioCtx =
      window.AudioContext ?? (window as SafariWindow).webkitAudioContext;
    if (!AudioCtx) return false;
    if (sharedAudioContext === null || sharedAudioContext.state === "closed") {
      sharedAudioContext = new AudioCtx();
    }
    if (sharedAudioContext.state === "suspended") {
      void sharedAudioContext.resume();
    }
    const buffer = sharedAudioContext.createBuffer(1, 1, 22050);
    const source = sharedAudioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(sharedAudioContext.destination);
    source.start(0);
    return true;
  } catch {
    return false;
  }
}

export function bcp47ForLang(lang: "id" | "en"): "id-ID" | "en-US" {
  return lang === "id" ? "id-ID" : "en-US";
}

export type SpeakCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
};

function cleanupNeuralAudio(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function speakWithBrowser(
  trimmed: string,
  lang: "id" | "en",
  callbacks: SpeakCallbacks,
): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.speechSynthesis === "undefined" ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    callbacks.onError?.();
    return false;
  }
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = bcp47ForLang(lang);
    const voices = synth.getVoices();
    const matched = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(lang),
    );
    if (matched) utterance.voice = matched;
    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = () => callbacks.onEnd?.();
    utterance.onerror = () => callbacks.onError?.();
    synth.speak(utterance);
    return true;
  } catch {
    callbacks.onError?.();
    return false;
  }
}

/**
 * Immediately cancels prior speech and speaks `text` using server Neural TTS
 * (`/api/tts` → Edge Neural / OpenAI / ElevenLabs) when online, automatically
 * falling back to browser `speechSynthesis` if offline or unavailable.
 */
export function speakReply(
  text: string,
  lang: "id" | "en",
  callbacks: SpeakCallbacks = {},
): boolean {
  if (typeof window === "undefined") return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  cancelSpeech();
  const seq = ++speechSeq;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return speakWithBrowser(trimmed, lang, callbacks);
  }

  const controller = new AbortController();
  activeAbort = controller;

  void api.synthesizeSpeech(trimmed, lang, controller.signal).then((blob) => {
    if (seq !== speechSeq) return;
    activeAbort = null;
    if (!blob || typeof Audio === "undefined") {
      speakWithBrowser(trimmed, lang, callbacks);
      return;
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    activeObjectUrl = url;
    activeAudio = audio;
    audio.onended = () => {
      if (seq !== speechSeq) return;
      cleanupNeuralAudio();
      callbacks.onEnd?.();
    };
    audio.onerror = () => {
      if (seq !== speechSeq) return;
      cleanupNeuralAudio();
      speakWithBrowser(trimmed, lang, callbacks);
    };
    callbacks.onStart?.();
    void audio.play().catch(() => {
      if (seq !== speechSeq) return;
      cleanupNeuralAudio();
      speakWithBrowser(trimmed, lang, callbacks);
    });
  });

  return true;
}

export function cancelSpeech(): void {
  speechSeq += 1;
  cleanupNeuralAudio();
  if (
    typeof window === "undefined" ||
    typeof window.speechSynthesis === "undefined"
  ) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* optional capability */
  }
}
