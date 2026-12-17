"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { saveDraft } from "@/lib/setup-draft";
import { tripDebriefUrl } from "@/lib/trip-url";
import type { AlertPayload } from "@/lib/alert-wire";
import { buildLocalAlert } from "@/lib/alert-wire";
import type { AlertLevel, PhaseT } from "@/lib/types";

export type DemoShortcutId = 1 | 2 | 3 | 4 | 5 | 6;

export type DemoShortcuts = {
  run: (id: DemoShortcutId) => void;
  reset: () => void;
  busy: DemoShortcutId | null;
};

/** Jury preset from brief 10c §2B: `Keluarga Pratama` → `Lembang`, `matched: true`. */
const PRESET_MEMBERS = [
  { displayName: "Ayah", role: "ayah", ageGroup: "ADULT", specialNeeds: [] },
  { displayName: "Ibu", role: "ibu", ageGroup: "ADULT", specialNeeds: [] },
  { displayName: "Anak", role: "anak", ageGroup: "KID", specialNeeds: [] },
] as const;

export function useDemoShortcuts({
  tripId,
  phase,
  onLocalAlert,
  onClose,
}: {
  tripId: string | null;
  phase: PhaseT | null;
  onLocalAlert: (payload: AlertPayload) => void;
  onClose: () => void;
}): DemoShortcuts {
  const router = useRouter();
  const { t } = useLang();

  const alertFor = useCallback(
    (level: AlertLevel, visionContext: AlertPayload["visionContext"] = null): AlertPayload =>
      buildLocalAlert(level, {
        title: level === 2 ? t("alertL2Title") : t("alertL3Title"),
        message: t("alertL3Body"),
        item: level === 2 ? t("alertL2Item") : t("alertL3Item"),
        owner: t("alertL3Owner"),
        place: t("alertL3Place"),
      }, { visionContext }),
    [t],
  );

  const fireAlert = useCallback(
    (level: AlertLevel, visionContext: AlertPayload["visionContext"] = null): void => {
      const payload = alertFor(level, visionContext);
      onLocalAlert(payload);
      if (tripId !== null) {
        void api
          .triggerAlert(tripId, {
            level,
            title: payload.title,
            message: payload.message,
            alertKey: payload.alertKey,
          })
          .catch(() => undefined);
      }
    },
    [alertFor, onLocalAlert, tripId],
  );

  const advance = useCallback(
    async (to: PhaseT): Promise<void> => {
      if (tripId === null) return;
      try {
        await api.advancePhase(tripId, to);
      } catch (error) {
        // 409 = the Trip is already past this Phase; the shortcut still navigates.
        if (!(error instanceof ApiError && error.status === 409)) {
          toast.error(t("actionError"));
        }
      }
    },
    [t, tripId],
  );

  const run = useCallback(
    (id: DemoShortcutId): void => {
      switch (id) {
        case 1: {
          saveDraft({
            familyName: "Keluarga Pratama",
            displayName: "Ayah",
            role: "ayah",
            members: PRESET_MEMBERS.map((member) => ({
              ...member,
              specialNeeds: [...member.specialNeeds],
            })),
            origin: { name: "Jakarta", lat: -6.2088, lng: 106.8456 },
            destination: { name: "Lembang", lat: -6.8118, lng: 107.6175 },
            distanceKm: 154,
            vehicleType: "MPV",
            departureAt: "2026-12-13T06:00:00.000Z",
            checkoutAt: "2026-12-14T04:00:00.000Z",
            durationDays: 1,
            lastStep: 4,
          });
          onClose();
          router.push("/setup/4");
          return;
        }
        case 2: {
          onClose();
          if (tripId !== null) {
            void api
              .addStop(tripId, {
                name: "Rest Area KM 57",
                lat: -6.7,
                lng: 107.3,
                stopType: "REST_AREA",
                plannedDurationMin: 25,
                status: "ACTIVE",
              })
              .catch(() => toast.error(t("actionError")));
          }
          fireAlert(2);
          return;
        }
        case 3: {
          onClose();
          void advance("ARRIVAL_OFFLOADING");
          router.push("/trip/vision?context=VEHICLE_OFFLOAD&sample=1");
          return;
        }
        case 4: {
          onClose();
          fireAlert(3);
          return;
        }
        case 5: {
          onClose();
          router.push("/trip/vision?context=ROOM_CHECKOUT&sample=1");
          return;
        }
        case 6: {
          onClose();
          if (phase !== "COMPLETED") void advance("COMPLETED");
          router.push(tripId ? tripDebriefUrl(tripId) : "/debrief");
          return;
        }
      }
    },
    [advance, fireAlert, onClose, phase, router, t, tripId],
  );

  const reset = useCallback((): void => {
    void (async () => {
      try {
        await api.resetDemo();
        toast.success(t("demoResetDone"));
        onClose();
        router.push("/setup/1");
      } catch {
        toast.error(t("actionError"));
      }
    })();
  }, [onClose, router, t]);

  return useMemo(() => ({ run, reset, busy: null }), [reset, run]);
}
