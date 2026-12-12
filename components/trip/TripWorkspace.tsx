"use client";

import { useCallback, useMemo, useState } from "react";
import type { ReactElement } from "react";
import { readAlertEvent } from "@/lib/alert-wire";
import type { AlertPayload } from "@/lib/alert-wire";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { TripBundle } from "@/lib/types";
import { AlertEscalationManager } from "./AlertEscalationManager";
import { DemoControlsOverlay } from "./DemoControlsOverlay";
import { TripScreen } from "./TripScreen";
import { useAlertEscalation } from "./useAlertEscalation";
import { useDemoShortcuts } from "./useDemoShortcuts";

/**
 * `/trip` composition root: owns the two 10c Overlays and plugs them into
 * `TripScreen`'s seams (`onDemo`, `onAlert`, `onReady`, `alertBanner`,
 * `demoOverlay`) next to the 10b PTT overlay `TripScreen` already renders.
 */
export function TripWorkspace(): ReactElement {
  const online = useOnlineStatus();
  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);

  const escalation = useAlertEscalation({
    tripId: bundle?.trip.id ?? null,
    online,
  });
  const telegramOff = bundle !== null && bundle.trip.telegramConnected !== true;

  const onAlert = useCallback(
    (data: unknown): void => {
      const payload = readAlertEvent(data);
      if (payload !== null) escalation.fire(payload);
    },
    [escalation],
  );

  const shortcuts = useDemoShortcuts({
    tripId: bundle?.trip.id ?? null,
    phase: bundle?.trip.phase ?? null,
    onLocalAlert: escalation.fire,
    onClose: () => setDemoOpen(false),
  });

  const demoOverlay = useMemo(
    () => (
      <DemoControlsOverlay
        open={demoOpen}
        shortcuts={shortcuts}
        onClose={() => setDemoOpen(false)}
      />
    ),
    [demoOpen, shortcuts],
  );

  return (
    <>
      <TripScreen
        onDemo={() => setDemoOpen(true)}
        onAlert={onAlert}
        onReady={setBundle}
        alertBanner={
          <AlertEscalationManager
            escalation={escalation}
            telegramOff={telegramOff}
            slot="banner"
          />
        }
        demoOverlay={demoOverlay}
      />
      <AlertEscalationManager
        escalation={escalation}
        telegramOff={telegramOff}
        slot="alarm"
      />
    </>
  );
}

export type { AlertPayload };
