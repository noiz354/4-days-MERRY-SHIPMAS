"use client";

import { Camera } from "lucide-react";
import type { Translate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import type { CameraState } from "./CameraViewport";

/**
 * Pre-capture action row (brief 11 §2 row 4): the 60px CAPTURE & CHECK CTA,
 * the upload Dropzone fallback, and the sample-photo button. When the
 * camera is denied/unavailable the Dropzone is emphasized so the Golden
 * Path never dead-ends without a camera.
 */
export function CaptureControls({
  scanning,
  cameraState,
  t,
  onCapture,
  onUpload,
  onSample,
}: {
  scanning: boolean;
  cameraState: CameraState;
  t: Translate;
  onCapture: () => void;
  onUpload: (file: File) => void;
  onSample: () => void;
}): React.JSX.Element {
  const cameraBlocked =
    cameraState === "denied" || cameraState === "unavailable";

  return (
    <div className="mt-4 flex flex-col gap-3">
      <Button
        type="button"
        variant="primary"
        size="hero"
        className="min-h-[60px] bg-action-camera shadow-[0_6px_0_0_#171719] active:shadow-[0_2px_0_0_#171719]"
        disabled={scanning || cameraState !== "live"}
        aria-busy={scanning || undefined}
        onClick={onCapture}
      >
        <Camera aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
        {t("visionCapture")}
      </Button>
      <div className="grid grid-cols-2 gap-3">
        <Dropzone
          label={t("visionUpload")}
          emphasized={cameraBlocked}
          disabled={scanning}
          onFiles={(files) => {
            const file = files[0];
            if (file) onUpload(file);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="action"
          className="min-h-12"
          disabled={scanning}
          onClick={onSample}
        >
          {t("visionSample")}
        </Button>
      </div>
      {cameraBlocked ? (
        <p role="status" className="text-[13px] text-ink-muted">
          {t("visionCameraDeniedHint")}
        </p>
      ) : null}
    </div>
  );
}
