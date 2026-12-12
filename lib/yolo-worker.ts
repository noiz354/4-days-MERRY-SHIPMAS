/**
 * ONNX Runtime Web inference worker for the `onDeviceYolo` Power Feature.
 *
 * Adapted from `adopt/nomi30701-yolo-object-detection-onnxruntime-web`:
 * `inference-pipeline-worker.js` (session lifecycle) and
 * `inference-pipeline.js` L22-65 (preprocess → run → postprocess → NMS),
 * with post-processing in `lib/yolo-postprocess.ts` (no OpenCV).
 *
 * Entered only through `lib/yolo-worker-client.ts` when the Power Feature
 * is ON and YOLO Live mode is active. Failures post `ERROR` — never an
 * empty result pretending to have run.
 */
import { postProcessYolo, type YoloDetection } from "./yolo-postprocess";

type RunMessage = {
  type: "RUN";
  imageData: ImageData;
  modelUrl: string;
  /** Very low on purpose (user: "tanpa filter dulu") — every class kept. */
  scoreThreshold: number;
  iouThreshold: number;
};

type OrtTensor = {
  data: Float32Array;
  dims: readonly number[];
};

type OrtModule = {
  InferenceSession: {
    create: (
      path: string,
      options?: { executionProviders: string[] },
    ) => Promise<{
      inputNames: string[];
      run: (feeds: Record<string, unknown>) => Promise<Record<string, OrtTensor>>;
    }>;
  };
  Tensor: new (
    type: string,
    data: Float32Array,
    dims: [number, number, number, number],
  ) => unknown;
};

let ortPromise: Promise<OrtModule> | null = null;
let sessionPromise: ReturnType<OrtModule["InferenceSession"]["create"]> | null =
  null;

async function loadOrt(): Promise<OrtModule> {
  if (!ortPromise) {
    ortPromise = import("onnxruntime-web") as Promise<unknown> as Promise<OrtModule>;
  }
  return ortPromise;
}

/** Letterbox-resize to 640×640 (zero pad), returns tensor + scale-back ratios. */
function preprocess(
  ort: OrtModule,
  imageData: ImageData,
): { tensor: unknown; xRatio: number; yRatio: number } {
  const size = 640;
  const scale = Math.min(size / imageData.width, size / imageData.height);
  const scaledW = Math.max(1, Math.round(imageData.width * scale));
  const scaledH = Math.max(1, Math.round(imageData.height * scale));
  const tensorData = new Float32Array(3 * size * size);
  for (let y = 0; y < scaledH; y += 1) {
    const srcY = Math.min(imageData.height - 1, Math.floor(y / scale));
    for (let x = 0; x < scaledW; x += 1) {
      const srcX = Math.min(imageData.width - 1, Math.floor(x / scale));
      const srcIndex = (srcY * imageData.width + srcX) * 4;
      const dstIndex = y * size + x;
      tensorData[dstIndex] = (imageData.data[srcIndex] ?? 0) / 255;
      tensorData[size * size + dstIndex] =
        (imageData.data[srcIndex + 1] ?? 0) / 255;
      tensorData[2 * size * size + dstIndex] =
        (imageData.data[srcIndex + 2] ?? 0) / 255;
    }
  }
  return {
    tensor: new ort.Tensor("float32", tensorData, [1, 3, size, size]),
    xRatio: 1 / scale,
    yRatio: 1 / scale,
  };
}

async function runInference(message: RunMessage): Promise<void> {
  const ort = await loadOrt();
  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(message.modelUrl, {
      executionProviders: ["wasm"],
    });
  }
  const session = await sessionPromise;
  const inputName = session.inputNames[0] ?? "images";
  const { tensor, xRatio, yRatio } = preprocess(ort, message.imageData);
  const started = performance.now();
  const outputs = await session.run({ [inputName]: tensor });
  const tookMs = Math.round(performance.now() - started);
  const output = Object.values(outputs)[0];
  if (!output) throw new Error("YOLO model returned no output tensor.");
  const anchors = output.dims[2] ?? 8400;
  const detections: YoloDetection[] = postProcessYolo(
    output.data,
    anchors,
    message.scoreThreshold,
    message.iouThreshold,
    xRatio,
    yRatio,
    message.imageData.width,
    message.imageData.height,
  );
  postMessage({ type: "RESULT", detections, tookMs } satisfies {
    type: "RESULT";
    detections: YoloDetection[];
    tookMs: number;
  });
}

self.onmessage = (event: MessageEvent<unknown>): void => {
  const data = event.data;
  if (
    typeof data === "object" &&
    data !== null &&
    (data as { type?: string }).type === "RUN"
  ) {
    runInference(data as RunMessage).catch((error: unknown) => {
      postMessage({
        type: "ERROR",
        message:
          error instanceof Error ? error.message : "YOLO inference failed.",
      });
    });
  }
};
