"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { api, type VisionContext, type VisionDetection } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { visionItemPayload } from "@/lib/vision-geometry";

export type VisionAddItem = {
  busyKey: string | null;
  addToList: (index: number) => void;
};

/**
 * HITL "Add to Trip List" mutation: posts the exact 5-key payload through
 * `lib/api.ts` and only then marks the detection handled (+ toast). On
 * failure the detection stays unhandled so Finish remains disabled.
 */
export function useVisionAddItem({
  tripId,
  meId,
  context,
  detections,
  onAdded,
}: {
  tripId: string | null;
  meId: string | null;
  context: VisionContext;
  detections: VisionDetection[];
  onAdded: (index: number) => void;
}): VisionAddItem {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const addToList = useCallback(
    (index: number): void => {
      const detection = detections[index];
      if (!detection || !tripId || !meId || busyKey !== null) return;
      setBusyKey(`${index}:add`);
      void (async () => {
        try {
          await api.createItem(
            tripId,
            visionItemPayload(detection, meId, context),
          );
          if (!mountedRef.current) return;
          onAdded(index);
          toast.success(translate(getLang(), "visionAddedToast"));
        } catch {
          if (!mountedRef.current) return;
          toast.error(translate(getLang(), "visionScanFailed"));
        } finally {
          if (mountedRef.current) setBusyKey(null);
        }
      })();
    },
    [busyKey, context, detections, meId, onAdded, tripId],
  );

  return { busyKey, addToList };
}
