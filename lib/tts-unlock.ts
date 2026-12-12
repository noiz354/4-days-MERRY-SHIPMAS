"use client";

/**
 * Safari iOS AudioContext unlock + bilingual Web Speech TTS helper.
 * Adapted from `adopt/lobehub-lobe-tts/src/core/EdgeSpeechTTS/index.ts` L17–62
 * (locale mapping) and `adopt/audiocn-ui/components/ui/audio-player.tsx`.
 */

let sharedAudioContext: AudioContext | null = null;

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

/**
 * Immediately cancels prior speech and speaks `text` with `.lang` strictly
 * bound to the server response `lang` (`"id-ID"` / `"en-US"`).
 */
export function speakReply(
  text: string,
  lang: "id" | "en",
  callbacks: SpeakCallbacks = {},
): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.speechSynthesis === "undefined" ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    return false;
  }
  const trimmed = text.trim();
  if (!trimmed) return false;

  try {
    const synth = window.speechSynthesis;
    // Always cancel first so rapid commands never stack in Safari/Chrome.
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    const targetLang = bcp47ForLang(lang);
    utterance.lang = targetLang;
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

export function cancelSpeech(): void {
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
