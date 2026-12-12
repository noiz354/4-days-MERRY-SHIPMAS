"use client";

import type { Lang } from "@/lib/i18n";
import { isPowerFeatureEnabled } from "@/lib/power-features";

export type LocalWhisperProgress = {
  phase: "idle" | "loading" | "ready" | "unavailable";
  progress: number;
};

export type TranscribeOptions = {
  onProgress?: (state: LocalWhisperProgress) => void;
  timeoutMs?: number;
};

type WorkerMessage =
  | { status: "progress"; progress: number }
  | { status: "ready" }
  | { status: "unavailable" }
  | { status: "complete"; id: number; text: string }
  | { status: "error"; id: number };

let worker: Worker | null = null;
let workerState: LocalWhisperProgress = { phase: "idle", progress: 0 };
let nextJobId = 1;
const pendingJobs = new Map<number, (text: string | null) => void>();
const progressListeners = new Set<(state: LocalWhisperProgress) => void>();

function notify(next: LocalWhisperProgress): void {
  workerState = next;
  progressListeners.forEach((listener) => listener(next));
}

function getOrCreateWorker(): Worker | null {
  if (!isPowerFeatureEnabled("localWhisper")) return null;
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    notify({ phase: "unavailable", progress: 0 });
    return null;
  }
  if (worker) return worker;

  try {
    const instance = new Worker(
      new URL("./local-whisper.worker.ts", import.meta.url),
      { type: "module" },
    );
    instance.addEventListener("message", (event: MessageEvent<WorkerMessage>) => {
      const msg = event.data;
      if (msg.status === "progress") {
        notify({ phase: "loading", progress: msg.progress });
      } else if (msg.status === "ready") {
        notify({ phase: "ready", progress: 100 });
      } else if (msg.status === "unavailable") {
        notify({ phase: "unavailable", progress: 0 });
      } else if (msg.status === "complete") {
        const resolve = pendingJobs.get(msg.id);
        pendingJobs.delete(msg.id);
        resolve?.(msg.text || null);
      } else if (msg.status === "error") {
        const resolve = pendingJobs.get(msg.id);
        pendingJobs.delete(msg.id);
        resolve?.(null);
      }
    });
    instance.addEventListener("error", () => {
      notify({ phase: "unavailable", progress: 0 });
      for (const [id, resolve] of pendingJobs.entries()) {
        pendingJobs.delete(id);
        resolve(null);
      }
    });
    worker = instance;
    return instance;
  } catch {
    notify({ phase: "unavailable", progress: 0 });
    return null;
  }
}

async function decodeTo16kMono(blob: Blob): Promise<Float32Array> {
  const context = new AudioContext({ sampleRate: 16000 });
  try {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    return buffer.getChannelData(0);
  } finally {
    await context.close();
  }
}

export function isLocalWhisperReady(): boolean {
  return (
    isPowerFeatureEnabled("localWhisper") && workerState.phase === "ready"
  );
}

type GpuNavigator = Navigator & {
  gpu?: { requestAdapter?: () => Promise<unknown | null> };
};

async function hasWebGpuAdapter(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  const gpu = (navigator as GpuNavigator).gpu;
  if (!gpu || typeof gpu.requestAdapter !== "function") return false;
  try {
    return (await gpu.requestAdapter()) !== null;
  } catch {
    return false;
  }
}

/**
 * Lazily warms up the Whisper Web Worker ONLY when `localWhisper` is ON and
 * WebGPU is supported. Never loads anything when `localWhisper === false`.
 */
export function warmupLocalWhisper(
  onProgress?: (state: LocalWhisperProgress) => void,
): () => void {
  if (!isPowerFeatureEnabled("localWhisper")) return () => {};
  if (onProgress) {
    progressListeners.add(onProgress);
    onProgress(workerState);
  }
  if (workerState.phase === "idle") {
    void hasWebGpuAdapter().then((supported) => {
      if (!supported || !isPowerFeatureEnabled("localWhisper")) return;
      const instance = getOrCreateWorker();
      if (instance && workerState.phase === "idle") {
        notify({ phase: "loading", progress: 0 });
        instance.postMessage({ type: "load" });
      }
    });
  }
  return () => {
    if (onProgress) progressListeners.delete(onProgress);
  };
}

/**
 * Adapted from `adopt/huggingface-transformers.js-examples/
 * realtime-whisper-webgpu/src/worker.js` L14–101.
 * Backwards-compatible with `09-plan` (`transcribeLocally(blob, lang)`).
 * Returns `null` immediately when `localWhisper` is OFF or WebGPU/WASM fails.
 */
export async function transcribeLocally(
  blob: Blob,
  lang: Lang,
  options: TranscribeOptions = {},
): Promise<string | null> {
  if (!isPowerFeatureEnabled("localWhisper")) return null;
  const instance = getOrCreateWorker();
  if (!instance) return null;

  const { onProgress, timeoutMs = 6000 } = options;
  if (onProgress) progressListeners.add(onProgress);

  try {
    const audio = await decodeTo16kMono(blob);
    const id = nextJobId;
    nextJobId += 1;

    return await new Promise<string | null>((resolve) => {
      const timer = setTimeout(() => {
        pendingJobs.delete(id);
        resolve(null);
      }, timeoutMs);

      pendingJobs.set(id, (text) => {
        clearTimeout(timer);
        resolve(text);
      });

      instance.postMessage({ type: "transcribe", id, audio, language: lang });
    });
  } catch {
    return null;
  } finally {
    if (onProgress) progressListeners.delete(onProgress);
  }
}
