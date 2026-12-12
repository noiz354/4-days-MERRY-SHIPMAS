"use client";

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  api,
  ApiError,
  type VisionContext,
  type VisionDetection,
} from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import {
  buildSamplePhotoDataUrl,
  compressPhotoToJpeg,
  isPhotoTooLarge,
} from "@/lib/vision-geometry";

export type VisionCapture = {
  capture: () => void;
  useSample: () => void;
  uploadFile: (file: File) => void;
  stopTracks: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stillRef: React.RefObject<HTMLImageElement | null>;
  onVideoRef: (video: HTMLVideoElement | null) => void;
  onStillRef: (img: HTMLImageElement | null) => void;
};

function isTooLargeError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 413 || error.code === "PAYLOAD_TOO_LARGE")
  );
}

/**
 * Photo acquisition for `/trip/vision`: live-video capture, file upload,
 * and the deterministic sample photo — each compressed (≤1024px, JPEG 0.8,
 * 2 MB guard) then sent through `api.analyzeVision`. Camera tracks stop
 * immediately after capture. Results land via `onResult`; failures clear
 * via `onFailure` (413 shows the too-large toast, never auto-retries).
 */
export function useVisionCapture({
  tripId,
  context,
  scanning,
  onResult,
  onFailure,
}: {
  tripId: string | null;
  context: VisionContext;
  scanning: boolean;
  onResult: (detections: VisionDetection[], scanId: string, imageBase64: string) => void;
  onFailure: () => void;
}): VisionCapture {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stillRef = useRef<HTMLImageElement | null>(null);

  const stopTracks = useCallback((): void => {
    const video = videoRef.current;
    const stream = video?.srcObject;
    if (stream instanceof MediaStream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    if (video) video.srcObject = null;
  }, []);

  const analyze = useCallback(
    async (imageBase64: string, sample: boolean): Promise<void> => {
      if (!tripId || scanning) return;
      try {
        const result = await api.analyzeVision(tripId, {
          context,
          imageBase64,
          sample,
        });
        onResult(result.detections, result.scanId, imageBase64);
      } catch (error) {
        onFailure();
        const lang = getLang();
        if (isTooLargeError(error)) {
          toast.error(translate(lang, "visionTooLarge"));
        } else if (error instanceof ApiError && error.status === 403) {
          router.replace("/kid");
        } else {
          toast.error(translate(lang, "visionScanFailed"));
        }
      }
    },
    [context, onFailure, onResult, router, scanning, tripId],
  );

  const capture = useCallback((): void => {
    const lang = getLang();
    try {
      const source = videoRef.current;
      if (!source || source.videoWidth === 0) {
        toast.error(translate(lang, "visionCameraDeniedHint"));
        return;
      }
      const photo = compressPhotoToJpeg(source);
      if (isPhotoTooLarge(photo.bytes)) {
        toast.error(translate(lang, "visionTooLarge"));
        return;
      }
      stopTracks();
      void analyze(photo.dataUrl, false);
    } catch {
      toast.error(translate(lang, "visionScanFailed"));
    }
  }, [analyze, stopTracks]);

  const useSample = useCallback((): void => {
    const photo = buildSamplePhotoDataUrl(context);
    stopTracks();
    void analyze(photo.dataUrl, true);
  }, [analyze, context, stopTracks]);

  const uploadFile = useCallback(
    (file: File): void => {
      const lang = getLang();
      if (isPhotoTooLarge(file.size)) {
        toast.error(translate(lang, "visionTooLarge"));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : null;
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => {
          try {
            const photo = compressPhotoToJpeg(img);
            if (isPhotoTooLarge(photo.bytes)) {
              toast.error(translate(lang, "visionTooLarge"));
              return;
            }
            stopTracks();
            void analyze(photo.dataUrl, false);
          } catch {
            toast.error(translate(lang, "visionScanFailed"));
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [analyze, stopTracks],
  );

  const onVideoRef = useCallback((video: HTMLVideoElement | null): void => {
    videoRef.current = video;
  }, []);
  const onStillRef = useCallback((img: HTMLImageElement | null): void => {
    stillRef.current = img;
  }, []);

  return {
    capture,
    useSample,
    uploadFile,
    stopTracks,
    videoRef,
    stillRef,
    onVideoRef,
    onStillRef,
  };
}
