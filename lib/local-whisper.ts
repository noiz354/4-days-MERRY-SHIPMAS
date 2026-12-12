"use client";

import type { Lang } from "@/lib/i18n";

type Transcriber = (
  audio: Float32Array,
  language: Lang,
) => Promise<string | null>;

let loader: Promise<Transcriber | null> | null = null;

/**
 * Adapted from `adopt/huggingface-transformers.js-examples/
 * realtime-whisper-webgpu/src/worker.js` L14–101. The 68-package bundle stays
 * untouched: Transformers.js is imported only after the first PTT release.
 * shortcut: model runs on the main thread (no bundler-safe worker config);
 * move to a module worker if transcription starts blocking the UI.
 */
async function load(): Promise<Transcriber | null> {
  try {
    const { pipeline } = await import("@huggingface/transformers");
    const asr = await pipeline(
      "automatic-speech-recognition",
      "onnx-community/whisper-base",
      { dtype: "q4", device: "webgpu" },
    );
    return async (audio, language) => {
      const output = await asr(audio, {
        language: language === "id" ? "indonesian" : "english",
        task: "transcribe",
        chunk_length_s: 30,
      });
      const first = Array.isArray(output) ? output[0] : output;
      return first?.text?.trim() || null;
    };
  } catch {
    return null;
  }
}

async function decode(blob: Blob): Promise<Float32Array> {
  const context = new AudioContext({ sampleRate: 16000 });
  try {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    return buffer.getChannelData(0);
  } finally {
    await context.close();
  }
}

/** Returns `null` when WebGPU/model/permission is unavailable; callers fall back. */
export async function transcribeLocally(
  blob: Blob,
  lang: Lang,
): Promise<string | null> {
  try {
    const transcriber = await (loader ??= load());
    if (!transcriber) return null;
    return await transcriber(await decode(blob), lang);
  } catch {
    return null;
  }
}
