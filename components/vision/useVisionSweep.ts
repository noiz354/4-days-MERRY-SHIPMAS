"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { VisionContext, VisionDetection } from "@/lib/api";
import { isPowerFeatureEnabled } from "@/lib/power-features";
import type { CameraState } from "./CameraViewport";
import { useVisionGuard } from "./useVisionGuard";
import { useVisionScan } from "./useVisionScan";

export type VisionMode = "canvas" | "webar" | "yolo";

export type VisionSweep = {
  status: "loading" | "ready" | "error";
  context: VisionContext;
  setContext: (context: VisionContext) => void;
  tripId: string | null;
  meId: string | null;
  imageSrc: string | null;
  frameSize: { width: number; height: number } | null;
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  allHandled: boolean;
  scanning: boolean;
  busyKey: string | null;
  cameraState: CameraState;
  mode: VisionMode;
  setMode: (mode: VisionMode) => void;
  yoloEnabled: boolean;
  webarEnabled: boolean;
  hitlIndex: number | null;
  capture: () => void;
  useSample: () => void;
  uploadFile: (file: File) => void;
  retake: () => void;
  finish: () => void;
  markChecked: (index: number) => void;
  addToList: (index: number) => void;
  ignoreDetection: (index: number) => void;
  openHitl: (index: number) => void;
  closeHitl: () => void;
  onVideoRef: (video: HTMLVideoElement | null) => void;
  onStillRef: (img: HTMLImageElement | null) => void;
  onFrameSize: (size: { width: number; height: number }) => void;
  onCameraState: (state: CameraState) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
};

/**
 * `/trip/vision` composition: `useVisionGuard` (mount/role/Phase) +
 * `useVisionScan` (photo compress → POST /vision → handled gate). This hook
 * only wires context/mode/Power Feature flags and navigation.
 */
export function useVisionSweep(): VisionSweep {
  const router = useRouter();
  const guard = useVisionGuard();
  const [context, setContext] = useState<VisionContext>("VEHICLE_OFFLOAD");
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [mode, setMode] = useState<VisionMode>("canvas");
  const [yoloEnabled] = useState(() => isPowerFeatureEnabled("onDeviceYolo"));
  const [webarEnabled] = useState(() => isPowerFeatureEnabled("webar3d"));

  // Derived during render (no sync-effect chain): guard context wins
  // until the Member switches context manually.
  const [overrideContext, setOverrideContext] = useState<VisionContext | null>(null);
  const effectiveContext = overrideContext ?? guard.phaseContext ?? context;
  const setEffectiveContext = useCallback(
    (next: VisionContext): void => {
      setOverrideContext(next);
      setContext(next);
    },
    [],
  );

  const scan = useVisionScan({
    tripId: guard.tripId,
    meId: guard.meId,
    context: effectiveContext,
  });

  const finish = useCallback((): void => {
    scan.stopTracks();
    router.push("/trip");
  }, [router, scan]);

  const onCameraState = useCallback((state: CameraState): void => {
    setCameraState(state);
  }, []);

  return {
    status: guard.status,
    context: effectiveContext,
    setContext: setEffectiveContext,
    tripId: guard.tripId,
    meId: guard.meId,
    imageSrc: scan.imageSrc,
    frameSize: scan.frameSize,
    detections: scan.detections,
    handled: scan.handled,
    allHandled: scan.allHandled,
    scanning: scan.scanning,
    busyKey: scan.busyKey,
    cameraState,
    mode,
    setMode,
    yoloEnabled,
    webarEnabled,
    hitlIndex: scan.hitlIndex,
    capture: scan.capture,
    useSample: scan.useSample,
    uploadFile: scan.uploadFile,
    retake: scan.retake,
    finish,
    markChecked: scan.markChecked,
    addToList: scan.addToList,
    ignoreDetection: scan.ignoreDetection,
    openHitl: scan.openHitl,
    closeHitl: scan.closeHitl,
    onVideoRef: scan.onVideoRef,
    onStillRef: scan.onStillRef,
    onFrameSize: scan.onFrameSize,
    onCameraState,
    videoRef: scan.videoRef,
  };
}
