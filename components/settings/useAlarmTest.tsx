"use client";

import type { ReactElement } from "react";
import { toast } from "sonner";
import { useAlertEscalation } from "@/components/trip/useAlertEscalation";
import { AlertLevel2Banner } from "@/components/trip/AlertLevel2Banner";
import { Level3AlarmOverlay } from "@/components/trip/Level3AlarmOverlay";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { Session } from "@/lib/session";
import type { AlertLevel } from "@/lib/types";

/**
 * `/settings` alarm seam: reuse the 10c escalation machine (Web Audio, haptics,
 * POST `/alerts/trigger` via `lib/api.ts`) without dragging the demo drawer in.
 */
export function useAlertEscalationSafe(session: Session | null) {
  const online = useOnlineStatus();
  const escalation = useAlertEscalation({
    tripId: session?.tripId ?? null,
    online,
  });

  return {
    level2: escalation.level2,
    level3: escalation.level3,
    muted: escalation.muted,
    trigger: (level: AlertLevel) => escalation.trigger(level),
    setGlobalMuted: (muted: boolean) => {
      if (muted === escalation.muted) return;
      escalation.toggleMute();
    },
    renderBanner(): ReactElement | null {
      if (escalation.level2 === null) return null;
      return (
        <AlertLevel2Banner
          alert={escalation.level2}
          telegramOff
          onDismiss={escalation.dismissLevel2}
        />
      );
    },
    renderAlarm(): ReactElement | null {
      if (escalation.level3 === null) return null;
      return (
        <Level3AlarmOverlay
          alert={escalation.level3}
          muted={escalation.muted}
          onToggleMute={escalation.toggleMute}
          onAcknowledge={() => {
            escalation.acknowledge();
            toast.success("✓");
          }}
        />
      );
    },
  };
}
