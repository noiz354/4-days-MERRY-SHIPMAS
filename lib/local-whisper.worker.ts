/// <reference lib="webworker" />

/**
 * Adapted from `adopt/huggingface-transformers.js-examples/
 * realtime-whisper-webgpu/src/worker.js` L14–101.
 * Lazy-loaded inside a dedicated module worker ONLY when
 * `pb.powerFeatures.localWhisper` is `true` and PTT is invoked.
 */

type WorkerRequest =
  | { type: "load" }
  | { type: "transcribe"; id: number; audio: Float32Array; language: "id" | "en" };

type ProgressPayload = {
  status?: string;
  progress?: number;
};

type TranscribeFn = (
  audio: Float32Array,
  options: { language: string; task: "transcribe"; chunk_length_s: number },
) => Promise<{ text?: string } | Array<{ text?: string }>>;

const MODEL_ID = "onnx-community/whisper-base";

let pipelinePromise: Promise<TranscribeFn> | null = null;

async function getPipeline(): Promise<TranscribeFn> {
  if (pipelinePromise) return pipelinePromise;
  pipelinePromise = (async () => {
    const { pipeline } = await import("@huggingface/transformers");
    const hasGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    const asr = await pipeline("automatic-speech-recognition", MODEL_ID, {
      dtype: {
        encoder_model: "fp32",
        decoder_model_merged: "q4",
      },
      device: hasGpu ? "webgpu" : "wasm",
      progress_callback: (info: ProgressPayload) => {
        if (typeof info.progress === "number") {
          self.postMessage({
            status: "progress",
            progress: Math.round(info.progress),
          });
        }
      },
    });
    return asr as TranscribeFn;
  })();
  return pipelinePromise;
}

self.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  if (msg.type === "load") {
    void getPipeline()
      .then(() => {
        self.postMessage({ status: "ready" });
      })
      .catch(() => {
        pipelinePromise = null;
        self.postMessage({ status: "unavailable" });
      });
    return;
  }

  if (msg.type === "transcribe") {
    void (async () => {
      try {
        const asr = await getPipeline();
        self.postMessage({ status: "ready" });
        const output = await asr(msg.audio, {
          language: msg.language === "id" ? "indonesian" : "english",
          task: "transcribe",
          chunk_length_s: 30,
        });
        const first = Array.isArray(output) ? output[0] : output;
        const text = first?.text?.trim() || "";
        self.postMessage({ status: "complete", id: msg.id, text });
      } catch {
        pipelinePromise = null;
        self.postMessage({ status: "error", id: msg.id });
      }
    })();
  }
});
