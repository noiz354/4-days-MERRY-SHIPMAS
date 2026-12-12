"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VisionContext, VisionDetection } from "@/lib/api";
import { useVisionCapture } from "./useVisionCapture";
import { useVisionAddItem } from "./useVisionAddItem";

export type VisionScan = {
  imageSrc: string | null;
  frameSize: { width: number; height: number } | null;
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  allHandled: boolean;
  scanning: boolean;
  busyKey: string | null;
  hitlIndex: number | null;
  capture: () => void;
  useSample: () => void;
  uploadFile: (file: File) => void;
  retake: () => void;
  markChecked: (index: number) => void;
  addToList: (index: number) => void;
  ignoreDetection: (index: number) => void;
  openHitl: (index: number) => void;
  closeHitl: () => void;
  onVideoRef: (video: HTMLVideoElement | null) => void;
  onStillRef: (img: HTMLImageElement | null) => void;
  onFrameSize: (size: { width: number; height: number }) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stopTracks: () => void;
};

/** Scan state over `useVisionCapture`: result, `handled`, HITL index. imageBase64/scanId stay in a ref — never persisted (brief 11 §1). */
export function useVisionScan({
  tripId,
  meId,
  context,
}: {
  tripId: string | null;
  meId: string | null;
  context: VisionContext;
}): VisionScan {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [frameSize, setFrameSize] = useState<{ width: number; height: number } | null>(null);
  const [detections, setDetections] = useState<VisionDetection[]>([]);
  const [handled, setHandled] = useState<ReadonlySet<number>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [hitlIndex, setHitlIndex] = useState<number | null>(null);

  const scanRef = useRef<{ imageBase64: string | null; scanId: string | null }>({
    imageBase64: null,
    scanId: null,
  });
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const onResult = useCallback(
    (found: VisionDetection[], scanId: string, imageBase64: string): void => {
      if (!mountedRef.current) return;
      scanRef.current = { imageBase64, scanId };
      setImageSrc(imageBase64);
      setDetections(found);
      setHandled(new Set());
      setHitlIndex(null);
      setScanning(false);
    },
    [],
  );

  const onFailure = useCallback((): void => {
    if (!mountedRef.current) return;
    scanRef.current = { imageBase64: null, scanId: null };
    setDetections([]);
    setHandled(new Set());
    setScanning(false);
  }, []);

  const capture = useVisionCapture({
    tripId,
    context,
    scanning,
    onResult,
    onFailure,
  });

  const capturePhoto = useCallback((): void => {
    setScanning(true);
    capture.capture();
  }, [capture]);

  const useSample = useCallback((): void => {
    setScanning(true);
    capture.useSample();
  }, [capture]);

  const uploadFile = useCallback(
    (file: File): void => {
      setScanning(true);
      capture.uploadFile(file);
    },
    [capture],
  );

  const retake = useCallback((): void => {
    scanRef.current = { imageBase64: null, scanId: null };
    setDetections([]);
    setHandled(new Set());
    setImageSrc(null);
    setHitlIndex(null);
    setScanning(false);
    capture.stopTracks();
  }, [capture]);

  const markChecked = useCallback((index: number): void => {
    setHandled((prev) => new Set(prev).add(index));
  }, []);

  const ignoreDetection = useCallback((index: number): void => {
    setHandled((prev) => new Set(prev).add(index));
    setHitlIndex(null);
  }, []);

  const markAdded = useCallback((index: number): void => {
    setHandled((prev) => new Set(prev).add(index));
    setHitlIndex(null);
  }, []);

  const { busyKey, addToList } = useVisionAddItem({
    tripId,
    meId,
    context,
    detections,
    onAdded: markAdded,
  });

  const allHandled = useMemo(
    () =>
      detections.length === 0 ||
      detections.every((_, index) => handled.has(index)),
    [detections, handled],
  );

  const onFrameSize = useCallback((size: { width: number; height: number }): void => {
    setFrameSize(size);
  }, []);
  const openHitl = useCallback((index: number): void => setHitlIndex(index), []);
  const closeHitl = useCallback((): void => setHitlIndex(null), []);

  return {
    imageSrc,
    frameSize,
    detections,
    handled,
    allHandled,
    scanning,
    busyKey,
    hitlIndex,
    capture: capturePhoto,
    useSample,
    uploadFile,
    retake,
    markChecked,
    addToList,
    ignoreDetection,
    openHitl,
    closeHitl,
    onVideoRef: capture.onVideoRef,
    onStillRef: capture.onStillRef,
    onFrameSize,
    videoRef: capture.videoRef,
    stopTracks: capture.stopTracks,
  };
}
