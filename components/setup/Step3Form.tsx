"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { VoiceSetupResult } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import {
  computeDurationDays,
  draftFromVoice,
  isVehicleType,
  namedPlace,
  readStep3Initial,
  saveDraft,
  validateStep3,
  type Step3Errors,
  type Step3Field,
  type VehicleType,
} from "@/lib/setup-draft";
import { DebriefPrefillBanner } from "./DebriefPrefillBanner";
import { RouteInputs } from "./RouteInputs";
import { SchedulePicker } from "./SchedulePicker";
import { StepShell } from "./StepShell";
import { VehicleSelector } from "./VehicleSelector";
import { VoiceSetupButton } from "./VoiceSetupButton";

const FIELD_IDS: Record<Step3Field, string> = {
  origin: "setup-origin",
  destination: "setup-destination",
  departureAt: "setup-departure",
  checkoutAt: "setup-checkout",
};

export function Step3Form() {
  const router = useRouter();
  const { t } = useLang();
  const [initial] = useState(() =>
    readStep3Initial(
      new URLSearchParams(window.location.search).get("from") === "debrief",
    ),
  );
  const [fromDebrief] = useState(
    () =>
      new URLSearchParams(window.location.search).get("from") === "debrief",
  );
  const [originName, setOriginName] = useState(initial.originName);
  const [destinationName, setDestinationName] = useState(
    initial.destinationName,
  );
  const [departureAt, setDepartureAt] = useState(initial.departureAt);
  const [checkoutAt, setCheckoutAt] = useState(initial.checkoutAt);
  const [vehicle, setVehicle] = useState<VehicleType>(initial.vehicle);
  const [errors, setErrors] = useState<Step3Errors>({});

  /* A new Trip from `/debrief` keeps Step 1–2 but drops the old destination. */
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("from") !== "debrief") {
      return;
    }
    saveDraft({ destination: null, stops: [], distanceKm: 0 });
  }, []);

  const patch = (durationDays: number) => ({
    origin: namedPlace(originName, initial.origin),
    destination: namedPlace(destinationName, initial.destination),
    stops: initial.stops,
    distanceKm: initial.distanceKm,
    departureAt,
    checkoutAt,
    durationDays,
    vehicleType: vehicle,
    lastStep: 3 as const,
  });

  const clearError = (field: Step3Field) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const persist = () => {
    saveDraft(patch(computeDurationDays(departureAt, checkoutAt)));
  };

  const next = () => {
    const result = validateStep3({
      originName,
      destinationName,
      departureAt,
      checkoutAt,
    });
    if (!result.ok) {
      setErrors(result.errors);
      document.getElementById(FIELD_IDS[result.first])?.focus();
      return;
    }
    setErrors({});
    saveDraft(patch(result.durationDays));
    router.push("/setup/4");
  };

  const applyVoice = (result: VoiceSetupResult) => {
    const saved = saveDraft({ ...draftFromVoice(result.draft), lastStep: 3 });
    setOriginName(saved.origin?.name ?? originName);
    setDestinationName(saved.destination?.name ?? destinationName);
    if (isVehicleType(saved.vehicleType)) setVehicle(saved.vehicleType);
    setErrors({});
  };

  return (
    <StepShell
      step={3}
      onPrev={() => {
        persist();
        router.push("/setup/2");
      }}
      onNext={next}
    >
      {fromDebrief ? (
        <DebriefPrefillBanner
          familyName={initial.familyName}
          memberCount={initial.memberCount}
        />
      ) : null}

      <h1 className="text-[24px] font-semibold leading-[1.2]">
        {t("step3Title")}
      </h1>

      <div className="mt-5 space-y-5">
        <RouteInputs
          origin={originName}
          destination={destinationName}
          stops={initial.stops}
          distanceKm={initial.distanceKm}
          error={
            errors.origin || errors.destination ? t("routeError") : undefined
          }
          onOriginChange={(value) => {
            setOriginName(value);
            clearError("origin");
            clearError("destination");
          }}
          onDestinationChange={(value) => {
            setDestinationName(value);
            clearError("destination");
            clearError("origin");
          }}
          onPickMap={() => {
            persist();
            router.push("/map?return=/setup/3");
          }}
        />

        <SchedulePicker
          departureAt={departureAt}
          checkoutAt={checkoutAt}
          error={
            errors.departureAt || errors.checkoutAt
              ? t("scheduleError")
              : undefined
          }
          onDepartureChange={(value) => {
            setDepartureAt(value);
            clearError("departureAt");
            clearError("checkoutAt");
          }}
          onCheckoutChange={(value) => {
            setCheckoutAt(value);
            clearError("checkoutAt");
            clearError("departureAt");
          }}
        />

        <VehicleSelector value={vehicle} onChange={setVehicle} />
      </div>

      <div className="mt-6">
        <VoiceSetupButton onFilled={applyVoice} />
      </div>
    </StepShell>
  );
}
