"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import type { YoloDetection } from "@/lib/yolo-postprocess";
import {
  createYoloWorker,
  type YoloWorkerHandle,
} from "@/lib/yolo-worker-client";
import { box2dToPercent } from "@/lib/vision-geometry";
import { cocoColor } from "@/lib/yolo-postprocess";

type Translate = (key: "visionYoloLiveHint" | "visionYoloOff") => string;

/**
 * Lazy `onDeviceYolo` live pre-scan (ADR-0002). Adapted from
 * `adopt/nomi30701-yolo-object-detection-onnxruntime-web` (worker hook +
 * inference pipeline): frames are offered to the worker, busy frames drop,
 * and the returned boxes are drawn live over the video.
 *
 * Unfiltered on purpose (user request): score threshold 0.05, all 80 COCO
 * classes, no size filter — NMS only removes near-duplicates. Loaded via
 * `dynamic(ssr:false)` and mounted only when the feature is ON and YOLO
 * Live mode is selected; with the feature OFF, zero ONNX code is fetched.
 */
export function YoloLiveWorker({
  videoRef,
  enabled,
  t,
  onError,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  t: Translate;
  onError: (message: string) => void;
}): React.JSX.Element | null {
  const handleRef = useRef<YoloWorkerHandle | null>(null);
  const [detections, setDetections] = useState<YoloDetection[]>([]);
  const [live, setLive] = useState(false);
  const [tookMs, setTookMs] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const handle = createYoloWorker();
    handleRef.current = handle;
    handle.onError = (error) => onError(error.message);
    queueMicrotask(() => setLive(true));
    let cancelled = false;

    const tick = (): void => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = Math.max(
        1,
        Math.round((640 * video.videoHeight) / video.videoWidth),
      );
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      void handle
        .runFrame(frame)
        .then((result) => {
          if (cancelled || !result) return;
          setDetections(result.detections);
          setTookMs(result.tookMs);
        })
        .catch(() => undefined);
    };

    tick();
    const timer = setInterval(tick, 120);
    return () => {
      cancelled = true;
      clearInterval(timer);
      handle.dispose();
      handleRef.current = null;
    };
  }, [enabled, onError, t, videoRef]);

  if (!enabled) return null;

  return (
    <>
      {detections.map((detection, index) => {
        const box = box2dToPercent(detection.box_2d);
        const label = `${detection.label} ${Math.round(detection.score * 100)}%`;
        return (
          <div
            key={`${detection.label}-${index}`}
            data-yolo-box={index}
            data-yolo-label={label}
            className="absolute rounded-[6px] border-[3px] bg-transparent"
            style={{
              left: `${box.left}%`,
              top: `${box.top}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
              borderColor: cocoColor(index),
            }}
            aria-hidden
          >
            <span
              className="absolute -top-6 left-0 rounded-full px-2 py-0.5 text-[12px] font-semibold whitespace-nowrap text-white"
              style={{ backgroundColor: cocoColor(index) }}
            >
              {label}
            </span>
          </div>
        );
      })}
      <div
        role="status"
        className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-full bg-hud-pill/85 px-3 py-2 text-[13px] font-medium text-white"
      >
        <ScanLine aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
        <span>
          {live ? t("visionYoloLiveHint") : t("visionYoloOff")}
          {tookMs !== null ? ` · ${tookMs}ms` : ""}
        </span>
      </div>
    </>
  );
}
