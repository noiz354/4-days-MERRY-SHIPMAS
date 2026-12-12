"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { AlertPayload } from "@/lib/alert-wire";
import { buildLocalAlert, readSeen, saveSeen } from "@/lib/alert-wire";
import { vibrateAlertLevel } from "@/lib/haptics";
import { useLang } from "@/lib/i18n";
import type { AlertLevel } from "@/lib/types";
import {
  getAudioState,
  isMuted,
  playLevel2DoubleTone,
  resumeAudio,
  setMuted as setSynthMuted,
  startLevel3Alarm,
  stopAlarm,
} from "@/lib/web-audio-alerts";
import { fireLevel1, notifyPush } from "./alert-feedback";

export type AlertEscalation = {
  level2: AlertPayload | null;
  level3: AlertPayload | null;
  muted: boolean;
  audioBlocked: boolean;
  /** SSE `alert.triggered` and every local trigger funnel through here. */
  fire: (payload: AlertPayload) => void;
  /** `POST /alerts/trigger` (ADULT, online) then the same local escalation. */
  trigger: (level: AlertLevel, patch?: Partial<AlertPayload>) => Promise<void>;
  acknowledge: () => void;
  dismissLevel2: () => void;
  toggleMute: () => void;
};

/**
 * The escalation state machine behind `AlertEscalationManager`. Owns every side
 * effect (Web Audio, vibration, toast, push) so the Overlay stays presentational
 * and `/settings` can reuse `trigger`.
 */
export function useAlertEscalation({
  tripId,
  online,
}: {
  tripId: string | null;
  online: boolean;
}): AlertEscalation {
  const router = useRouter();
  const { t } = useLang();
  const [level2, setLevel2] = useState<AlertPayload | null>(null);
  const [level3, setLevel3] = useState<AlertPayload | null>(null);
  const [muted, setMutedState] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const stopHaptics = useRef<(() => void) | null>(null);
  const mounted = useRef(true);
  // A POST echoes back over SSE with the same `alertKey`; escalate once.
  const seen = useRef<Set<string>>(new Set(readSeen()));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopHaptics.current?.();
      stopAlarm();
    };
  }, []);

  const silence = useCallback((): void => {
    stopAlarm();
    stopHaptics.current?.();
    stopHaptics.current = null;
  }, []);

  const fire = useCallback((payload: AlertPayload): void => {
    if (seen.current.has(payload.alertKey)) return;
    seen.current.add(payload.alertKey);
    saveSeen(seen.current);

    if (payload.level === 1) {
      stopHaptics.current = fireLevel1(payload);
      return;
    }
    if (payload.level === 2) {
      setLevel2(payload);
      playLevel2DoubleTone();
      stopHaptics.current = vibrateAlertLevel(2);
      notifyPush(payload);
      return;
    }

    setLevel2(null);
    setLevel3(payload);
    notifyPush(payload);
    if (isMuted()) return;
    startLevel3Alarm();
    setAudioBlocked(getAudioState() === "blocked");
    stopHaptics.current = vibrateAlertLevel(3);
  }, []);

  const trigger = useCallback(
    async (level: AlertLevel, patch?: Partial<AlertPayload>): Promise<void> => {
      const payload = buildLocalAlert(
        level,
        {
          title:
            level === 3
              ? t("alertL3Title")
              : level === 2
                ? t("alertL2Title")
                : t("alertL1Title"),
          message: t("alertL3Body"),
          item: t("alertL3Item"),
          owner: t("alertL3Owner"),
          place: t("alertL3Place"),
        },
        patch,
      );
      if (online && tripId !== null) {
        try {
          await api.triggerAlert(tripId, {
            level,
            title: payload.title,
            message: payload.message,
            alertKey: payload.alertKey,
          });
        } catch {
          // Offline or ROLE_LOCKED: the local escalation still runs (AC 6).
        }
      }
      if (mounted.current) fire(payload);
    },
    [fire, online, t, tripId],
  );

  const acknowledge = useCallback((): void => {
    const current = level3;
    silence();
    setLevel3(null);
    // Mute is per-alarm: the next takeover must be audible again.
    setMutedState(false);
    setSynthMuted(false);
    if (current?.visionContext) {
      router.push(`/trip/vision?context=${current.visionContext}&sample=1`);
    } else if (current?.itemId) {
      router.push(`/trip?item=${current.itemId}`);
    }
  }, [level3, router, silence]);

  const dismissLevel2 = useCallback((): void => setLevel2(null), []);

  const toggleMute = useCallback((): void => {
    const next = !muted;
    setMutedState(next);
    setSynthMuted(next);
    if (next) {
      silence();
      return;
    }
    if (level3 !== null) {
      resumeAudio();
      startLevel3Alarm();
      stopHaptics.current = vibrateAlertLevel(3);
    }
  }, [level3, muted, silence]);

  return {
    level2,
    level3,
    muted,
    audioBlocked,
    fire,
    trigger,
    acknowledge,
    dismissLevel2,
    toggleMute,
  };
}
