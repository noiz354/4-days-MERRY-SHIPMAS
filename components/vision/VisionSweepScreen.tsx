"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { useLang } from "@/lib/i18n";
import { useOnlineStatus } from "@/lib/use-online-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CameraViewport } from "./CameraViewport";
import { CaptureControls } from "./CaptureControls";
import { HitlGuardrailOverlay } from "./HitlGuardrailOverlay";
import { VisionHeader } from "./VisionHeader";
import { VisionResultBar } from "./VisionResultBar";
import { useVisionSweep } from "./useVisionSweep";

// Power Feature overlays: strictly lazy, client-only, and only mounted when
// the feature is ON and its mode is active (ADR-0002).
const YoloLiveWorker = dynamic(
  () => import("./YoloLiveWorker").then((m) => m.YoloLiveWorker),
  { ssr: false },
);
const WebArSpatialOverlay = dynamic(
  () => import("./WebArSpatialOverlay").then((m) => m.WebArSpatialOverlay),
  { ssr: false },
);

/** `/trip/vision` — Vision Sweep: camera/dropzone/sample → boxes → HITL → Finish. */
export function VisionSweepScreen(): React.JSX.Element {
  const { lang, t } = useLang();
  const online = useOnlineStatus();
  const sweep = useVisionSweep();

  const onYoloError = useCallback((): void => {
    // Errors surface in the status strip; cloud/mock vision continues.
  }, []);
  const [webArActive, setWebArActive] = useState(false);
  const onWebArActive = useCallback((active: boolean): void => setWebArActive(active), []);

  if (sweep.status === "loading") {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-4 px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
        <Skeleton className="h-11 w-1/2" />
        <Skeleton className="aspect-[4/3] w-full rounded-[24px]" />
        <Skeleton className="h-14 w-full rounded-[16px]" />
        <p role="status" className="text-[13px] text-ink-muted">
          {t("tripLoading")}
        </p>
      </main>
    );
  }

  if (sweep.status === "error") {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-4 px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
        <Card>
          <h1 className="text-[20px] font-semibold">{t("tripErrorTitle")}</h1>
          <p className="mt-1 text-[15px] text-ink-muted">{t("tripErrorBody")}</p>
          <Button
            type="button"
            variant="primary"
            size="action"
            className="mt-4"
            onClick={() => sweep.finish()}
          >
            {t("visionBack")}
          </Button>
        </Card>
      </main>
    );
  }

  const hasResult = sweep.imageSrc !== null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <VisionHeader
        context={sweep.context}
        mode={sweep.mode}
        yoloEnabled={sweep.yoloEnabled}
        webarEnabled={sweep.webarEnabled}
        lang={lang}
        t={t}
        onContext={(ctx) => {
          sweep.retake();
          sweep.setContext(ctx);
        }}
        onMode={sweep.setMode}
      />

      {!online ? (
        <p
          role="status"
          className="mb-3 rounded-[12px] border border-warn-hitl/40 bg-warn-hitl/10 px-3 py-2 text-[13px] font-medium text-warn-hitl"
        >
          {sweep.yoloEnabled
            ? t("visionOfflineScan")
            : t("visionCloudNeedsInternet")}
        </p>
      ) : null}

      <CameraViewport
        imageSrc={sweep.imageSrc}
        frameSize={sweep.frameSize}
        detections={sweep.detections}
        handled={sweep.handled}
        scanning={sweep.scanning}
        scanningLabel={t("visionScanning")}
        cameraState={sweep.cameraState}
        deniedTitle={t("visionCameraDenied")}
        deniedHint={t("visionCameraDeniedHint")}
        onVideoRef={sweep.onVideoRef}
        onFrameSize={sweep.onFrameSize}
        onCameraDenied={sweep.onCameraState}
        onStillRef={sweep.onStillRef}
        hideBoxes={webArActive}
      >
        {sweep.mode === "yolo" && sweep.yoloEnabled ? (
          <YoloLiveWorker videoRef={sweep.videoRef} enabled t={t} onError={onYoloError} />
        ) : null}
        {sweep.mode === "webar" && sweep.webarEnabled && sweep.tripId ? (
          <WebArSpatialOverlay
            tripId={sweep.tripId}
            detections={sweep.detections}
            handled={sweep.handled}
            frameSize={sweep.frameSize}
            enabled
            t={t}
            onSceneActive={onWebArActive}
          />
        ) : null}
      </CameraViewport>

      {!hasResult ? (
        <CaptureControls
          scanning={sweep.scanning}
          cameraState={sweep.cameraState}
          t={t}
          onCapture={sweep.capture}
          onUpload={sweep.uploadFile}
          onSample={sweep.useSample}
        />
      ) : null}

      <VisionResultBar
        hasResult={hasResult}
        detections={sweep.detections}
        handled={sweep.handled}
        allHandled={sweep.allHandled}
        scanning={sweep.scanning}
        busyKey={sweep.busyKey}
        t={t}
        onChecked={sweep.markChecked}
        onAdd={sweep.addToList}
        onIgnore={sweep.ignoreDetection}
        onOpenHitl={sweep.openHitl}
        onRetake={sweep.retake}
        onFinish={sweep.finish}
      />

      <HitlGuardrailOverlay
        detection={
          sweep.hitlIndex !== null
            ? (sweep.detections[sweep.hitlIndex] ?? null)
            : null
        }
        busy={sweep.busyKey !== null}
        t={t}
        onAdd={() => {
          if (sweep.hitlIndex !== null) sweep.addToList(sweep.hitlIndex);
        }}
        onIgnore={() => {
          if (sweep.hitlIndex !== null) sweep.ignoreDetection(sweep.hitlIndex);
        }}
        onClose={sweep.closeHitl}
      />
    </main>
  );
}
