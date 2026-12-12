"use client";

import { useMemo } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { TripController } from "./useTripController";
import { usePushToTalk } from "./usePushToTalk";
import { VoicePttOverlay } from "./VoicePttOverlay";

export type TripVoiceBridge = {
  talkProps: ButtonHTMLAttributes<HTMLButtonElement>;
  overlay: ReactNode;
  close: () => void;
};

/**
 * Thin seam connecting `TripController` to the 10b Walkie-Talkie PTT Overlay
 * so `TripScreen.tsx` stays modular (≤ 180 lines) and `10c` seams stay open.
 */
export function useTripVoice(controller: TripController): TripVoiceBridge {
  const tripId =
    controller.state.status === "ready" ? controller.state.tripId : null;

  const ptt = usePushToTalk({
    tripId,
    online: controller.online,
    applyVoiceActions: controller.applyVoiceActions,
    queueOfflineVoiceCommand: controller.queueOfflineVoiceCommand,
  });

  const buttonHandlers = useMemo<ButtonHTMLAttributes<HTMLButtonElement>>(
    () => ({
      className: "touch-none select-none",
      onPointerDown: (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        event.preventDefault();
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* Synthetic pointer events may not carry an active pointerId. */
        }
        ptt.startHold();
      },
      onPointerUp: (event) => {
        event.preventDefault();
        try {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        } catch {
          /* Ignore synthetic pointer events. */
        }
        ptt.endHold();
      },
      onPointerCancel: () => {
        ptt.cancelHold();
      },
      onKeyDown: (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (event.repeat) return;
        ptt.startHold();
      },
      onKeyUp: (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        ptt.endHold();
      },
      onClick: (event) => {
        event.preventDefault();
      },
    }),
    [ptt],
  );

  const overlay = (
    <VoicePttOverlay
      ptt={ptt}
      online={controller.online}
      buttonHandlers={buttonHandlers}
    />
  );

  return { talkProps: buttonHandlers, overlay, close: ptt.close };
}
