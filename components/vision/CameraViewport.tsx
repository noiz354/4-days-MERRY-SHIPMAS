"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { CameraOff } from "lucide-react";
import type { VisionDetection } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DetectionBoxes } from "./DetectionBoxes";

export type CameraState = "idle" | "live" | "denied" | "unavailable";

/**
 * Adapted from `adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx`
 * (L287-341 capture, L485-530 overlay): rear-camera stream + capture frame.
 * The `strokeRect` overlay becomes DOM percentage boxes inside a wrapper
 * locked to the real frame aspect ratio, so boxes align 1:1 with no
 * letterbox math and stay inspectable by QA.
 */
export function CameraViewport({
  imageSrc,
  frameSize,
  detections,
  handled,
  scanning,
  scanningLabel,
  cameraState,
  deniedTitle,
  deniedHint,
  children,
  onVideoRef,
  onFrameSize,
  onCameraDenied,
  onStillRef,
  hideBoxes = false,
}: {
  imageSrc: string | null;
  frameSize: { width: number; height: number } | null;
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  hideBoxes?: boolean;
  scanning: boolean;
  scanningLabel: string;
  cameraState: CameraState;
  deniedTitle: string;
  deniedHint: string;
  children?: React.ReactNode;
  onVideoRef: (video: HTMLVideoElement | null) => void;
  onFrameSize: (size: { width: number; height: number }) => void;
  onCameraDenied: (state: CameraState) => void;
  onStillRef: (img: HTMLImageElement | null) => void;
}): React.JSX.Element {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;
    const stopStream = (): void => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    if (imageSrc !== null) return () => stopStream();
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      onCameraDenied("unavailable");
      return undefined;
    }

    void navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 } },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        onCameraDenied("live");
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      })
      .catch(() => {
        if (!cancelled) onCameraDenied("denied");
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [imageSrc, onCameraDenied]);

  const aspectRatio =
    frameSize !== null && frameSize.width > 0 && frameSize.height > 0
      ? `${frameSize.width} / ${frameSize.height}`
      : "4 / 3";

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] bg-hud-pill shadow-[0_6px_0_0_#141416]">
      <div
        className="relative w-full"
        style={{ aspectRatio }}
        data-vision-frame="locked"
      >
        {imageSrc !== null ? (
          <Image
            ref={onStillRef}
            src={imageSrc}
            alt=""
            width={frameSize?.width ?? 800}
            height={frameSize?.height ?? 600}
            unoptimized
            className="absolute inset-0 h-full w-full object-cover"
            onLoad={(event) => {
              onFrameSize({
                width: event.currentTarget.naturalWidth,
                height: event.currentTarget.naturalHeight,
              });
            }}
          />
        ) : (
          <video
            ref={(node) => {
              videoRef.current = node;
              onVideoRef(node);
            }}
            playsInline
            muted
            autoPlay
            aria-hidden={cameraState !== "live"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              cameraState === "live" ? "opacity-100" : "opacity-0",
            )}
            onLoadedMetadata={(event) => {
              onFrameSize({
                width: event.currentTarget.videoWidth,
                height: event.currentTarget.videoHeight,
              });
            }}
          />
        )}

        {cameraState === "denied" || cameraState === "unavailable" ? (
          !imageSrc ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-white">
              <CameraOff aria-hidden className="size-8" strokeWidth={2} />
              <p className="text-[15px] font-semibold">{deniedTitle}</p>
              <p className="text-[13px] text-white/80">{deniedHint}</p>
            </div>
          ) : null
        ) : null}

        {hideBoxes ? null : <DetectionBoxes detections={detections} handled={handled} />}

        {children}

        {scanning ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-hud-pill/60 px-6 text-center">
            <span
              aria-hidden
              className="size-8 animate-spin rounded-full border-[3px] border-white/30 border-t-white motion-reduce:animate-none"
            />
            <p role="status" className="text-[15px] font-semibold text-white">
              {scanningLabel}
            </p>
          </div>
        ) : null}

        <span aria-hidden className="pointer-events-none absolute top-2 left-2 size-6 rounded-tl-[8px] border-t-[3px] border-l-[3px] border-white/70" />
        <span aria-hidden className="pointer-events-none absolute top-2 right-2 size-6 rounded-tr-[8px] border-t-[3px] border-r-[3px] border-white/70" />
        <span aria-hidden className="pointer-events-none absolute bottom-2 left-2 size-6 rounded-bl-[8px] border-b-[3px] border-l-[3px] border-white/70" />
        <span aria-hidden className="pointer-events-none absolute right-2 bottom-2 size-6 rounded-br-[8px] border-r-[3px] border-b-[3px] border-white/70" />
      </div>
    </div>
  );
}
