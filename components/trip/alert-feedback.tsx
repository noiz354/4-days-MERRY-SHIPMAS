"use client";

import { toast } from "sonner";
import type { AlertPayload } from "@/lib/alert-wire";
import { vibrateAlertLevel } from "@/lib/haptics";
import { isPowerFeatureEnabled } from "@/lib/power-features";
import { playLevel1Chime } from "@/lib/web-audio-alerts";
import { AlertLevel1Toast } from "./AlertLevel1Toast";

/** Level 1: one warm chime + `[40,60,40]` + a `role="status"` toast (≥ 5 s). */
export function fireLevel1(payload: AlertPayload): () => void {
  playLevel1Chime();
  toast.custom(() => <AlertLevel1Toast alert={payload} />, {
    duration: 6000,
    id: payload.alertKey,
  });
  return vibrateAlertLevel(1);
}

/**
 * Adapted from `adopt/david-randoll-push-notification-nextjs`: a permission-gated
 * `Notification` bridge behind the `webPush` Power Feature; never throws.
 */
export function notifyPush(payload: AlertPayload): void {
  if (!isPowerFeatureEnabled("webPush")) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }
  try {
    new Notification(payload.title, { body: payload.message, tag: payload.alertKey });
  } catch {
    /* Optional capability; the in-app Overlay is the guaranteed channel. */
  }
}
