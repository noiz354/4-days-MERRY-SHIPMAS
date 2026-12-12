/**
 * Lazy on-device YOLO loader (ADR-0002 `onDeviceYolo`).
 *
 * Adapted from `adopt/nomi30701-yolo-object-detection-onnxruntime-web`:
 * `useInferenceWorker.js` (worker spawn + callback refs + terminate on
 * unmount) and `inference-pipeline.js` (preprocess → run → postprocess →
 * NMS). Unlike the original pipeline, inference errors are **surfaced** to
 * the caller instead of being swallowed into an empty result.
 *
 * The model (`public/models/yolo11n-detect.onnx`, copied from the adopt
 * repo per ADR-0001) is only fetched when this module creates the worker —
 * i.e. Power Feature ON + YOLO Live mode. The cloud/mock vision path
 * never depends on this module.
 */
import type { YoloDetection } from "./yolo-postprocess";

export type YoloWorkerState = "idle" | "running" | "error";

export type YoloFrameResult = {
  detections: YoloDetection[];
  tookMs: number;
};

export type YoloWorkerHandle = {
  readonly state: YoloWorkerState;
  /** Runs one frame; frames arriving while busy are dropped (isProcessingRef gate). */
  runFrame: (frame: ImageData) => Promise<YoloFrameResult | null>;
  /** Explicit errors from the worker/model surface here, never swallowed. */
  onError: ((error: Error) => void) | null;
  dispose: () => void;
};

const MODEL_URL = "/models/yolo11n-detect.onnx";
/** "Tanpa filter dulu": very low thresholds, every class kept, NMS only. */
const SCORE_THRESHOLD = 0.05;
const IOU_THRESHOLD = 0.45;

let cachedHandle: YoloWorkerHandle | null = null;

function isFrameResult(data: unknown): data is {
  type: "RESULT";
  detections: YoloDetection[];
  tookMs: number;
} {
  if (typeof data !== "object" || data === null) return false;
  const record = data as Record<string, unknown>;
  return (
    record.type === "RESULT" &&
    Array.isArray(record.detections) &&
    typeof record.tookMs === "number"
  );
}

function isWorkerError(data: unknown): data is { type: "ERROR"; message: string } {
  if (typeof data !== "object" || data === null) return false;
  const record = data as Record<string, unknown>;
  return record.type === "ERROR" && typeof record.message === "string";
}

/**
 * Creates the lazy worker handle. MUST only be called when
 * `isPowerFeatureEnabled("onDeviceYolo") === true` and the YOLO Live mode
 * is active — never eagerly on mount of the Vision screen.
 */
export function createYoloWorker(): YoloWorkerHandle {
  if (cachedHandle) return cachedHandle;

  let isProcessingRef = false;
  let worker: Worker | null = null;
  let state: YoloWorkerState = "idle";
  let disposed = false;

  const fail = (error: Error): Error => {
    state = "error";
    handle.onError?.(error);
    return error;
  };

  const handle: YoloWorkerHandle = {
    get state(): YoloWorkerState {
      return state;
    },
    onError: null,
    runFrame: async (frame) => {
      if (disposed || isProcessingRef) return null; // frame-drop gate (adopt pattern)
      if (typeof Worker === "undefined") {
        throw fail(new Error("Web Workers are not available on this device."));
      }
      isProcessingRef = true;
      try {
        if (!worker) {
          worker = new Worker(new URL("./yolo-worker.ts", import.meta.url), {
            type: "module",
          });
          worker.onerror = (event: ErrorEvent) => {
            fail(new Error(`YOLO worker error: ${event.message || "unknown"}`));
          };
        }
        state = "running";
        const w = worker;
        const result = await new Promise<YoloFrameResult>((resolve, reject) => {
          const transferable = frame.data.buffer.slice(0);
          const copy = new ImageData(
            new Uint8ClampedArray(transferable),
            frame.width,
            frame.height,
          );
          const onMessage = (event: MessageEvent<unknown>): void => {
            const data: unknown = event.data;
            if (isFrameResult(data)) {
              w.removeEventListener("message", onMessage);
              resolve({ detections: data.detections, tookMs: data.tookMs });
            } else if (isWorkerError(data)) {
              w.removeEventListener("message", onMessage);
              reject(new Error(data.message));
            }
          };
          w.addEventListener("message", onMessage);
          w.postMessage(
            {
              type: "RUN",
              imageData: copy,
              modelUrl: MODEL_URL,
              scoreThreshold: SCORE_THRESHOLD,
              iouThreshold: IOU_THRESHOLD,
            },
            [copy.data.buffer],
          );
        });
        state = "idle";
        return result;
      } catch (error) {
        throw fail(
          error instanceof Error
            ? error
            : new Error("YOLO inference failed.", { cause: error }),
        );
      } finally {
        isProcessingRef = false;
      }
    },
    dispose: () => {
      disposed = true;
      worker?.terminate();
      worker = null;
      isProcessingRef = false;
      state = "idle";
      cachedHandle = null;
    },
  };

  cachedHandle = handle;
  return handle;
}
