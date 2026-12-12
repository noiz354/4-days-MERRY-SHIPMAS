"use client";

import type { ReactElement } from "react";
import { useLang } from "@/lib/i18n";
import type { AlertEscalation } from "./useAlertEscalation";
import { AlertLevel2Banner } from "./AlertLevel2Banner";
import { Level3AlarmOverlay } from "./Level3AlarmOverlay";

export type AlertEscalationManagerProps = {
  escalation: AlertEscalation;
  /** `Trip.telegramConnected === false` → In-App Simulated Mi Band banner. */
  telegramOff: boolean;
  /**
   * `banner` renders the Level 2 focus banner in the slot below the HUD;
   * `alarm` renders the Level 3 takeover above every sheet. Rendering both
   * slots at once would stack two takeovers, so each slot owns one level.
   */
  slot: "banner" | "alarm";
};

/**
 * Turns the escalation the hook decided on into UI: Level 2 inline banner and
 * Level 3 takeover. Level 1 lives entirely in `sonner`, so nothing renders here.
 */
export function AlertEscalationManager({
  escalation,
  telegramOff,
  slot,
}: AlertEscalationManagerProps): ReactElement | null {
  const { t } = useLang();

  if (slot === "banner") {
    return escalation.level2 === null ? null : (
      <AlertLevel2Banner
        alert={escalation.level2}
        telegramOff={telegramOff}
        onDismiss={escalation.dismissLevel2}
      />
    );
  }

  if (escalation.level3 === null) return null;

  return (
    <>
      <Level3AlarmOverlay
        alert={escalation.level3}
        muted={escalation.muted}
        onToggleMute={escalation.toggleMute}
        onAcknowledge={escalation.acknowledge}
      />
      {escalation.audioBlocked && !escalation.muted ? (
        <button
          type="button"
          onClick={escalation.toggleMute}
          className="fixed inset-x-6 bottom-[calc(96px+env(safe-area-inset-bottom))] z-[51] min-h-11 rounded-full bg-[#991B1B] px-4 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(24,24,27,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {t("alertSoundToggle")}
        </button>
      ) : null}
    </>
  );
}
