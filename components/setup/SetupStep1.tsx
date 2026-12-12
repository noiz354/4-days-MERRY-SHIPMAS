"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import {
  draftFromVoice,
  loadDraft,
  saveDraft,
  validateStep1,
  type SetupDraft,
  type SetupRole,
  type Step1Error,
  type Step1Field,
} from "@/lib/setup-draft";
import type { VoiceSetupResult } from "@/lib/api";
import { useMounted } from "@/lib/use-mounted";
import { RoleSegments } from "./RoleSegments";
import { SetupTextField } from "./SetupTextField";
import { StepShell } from "./StepShell";
import { VoiceSetupButton } from "./VoiceSetupButton";

const ERROR_KEYS: Record<Step1Error, "errorRequired" | "errorMin" | "errorMax"> = {
  required: "errorRequired",
  min: "errorMin",
  max: "errorMax",
};

const FAMILY_ID = "setup-family-name";
const DISPLAY_ID = "setup-display-name";

function Step1Form() {
  const router = useRouter();
  const { t } = useLang();
  const [initial] = useState<SetupDraft>(loadDraft);
  const [familyName, setFamilyName] = useState(initial.familyName);
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [role, setRole] = useState<SetupRole>(initial.role);
  const [errors, setErrors] = useState<
    Partial<Record<Step1Field, Step1Error>>
  >({});

  const next = () => {
    const result = validateStep1({ familyName, displayName });
    if (!result.ok) {
      setErrors(result.errors);
      document
        .getElementById(result.errors.familyName ? FAMILY_ID : DISPLAY_ID)
        ?.focus();
      return;
    }
    setErrors({});
    saveDraft({
      familyName: result.familyName,
      displayName: result.displayName,
      role,
      lastStep: 1,
    });
    router.push("/setup/2");
  };

  const applyVoice = (result: VoiceSetupResult) => {
    const saved = saveDraft(draftFromVoice(result.draft));
    setFamilyName(saved.familyName);
    setDisplayName(saved.displayName);
    setRole(saved.role);
    setErrors({});
  };

  return (
    <StepShell step={1} onPrev={() => router.push("/")} onNext={next}>
      <h1 className="mb-6 text-[24px] font-semibold leading-[1.2]">
        {t("step1Title")}
      </h1>

      <div className="space-y-6">
        <SetupTextField
          id={FAMILY_ID}
          label={t("familyNameLabel")}
          placeholder={t("familyNamePlaceholder")}
          value={familyName}
          error={
            errors.familyName ? t(ERROR_KEYS[errors.familyName]) : undefined
          }
          onChange={(value) => {
            setFamilyName(value);
            setErrors((previous) => ({ ...previous, familyName: undefined }));
          }}
        />
        <SetupTextField
          id={DISPLAY_ID}
          label={t("yourNameLabel")}
          placeholder={t("yourNamePlaceholder")}
          value={displayName}
          error={
            errors.displayName ? t(ERROR_KEYS[errors.displayName]) : undefined
          }
          onChange={(value) => {
            setDisplayName(value);
            setErrors((previous) => ({ ...previous, displayName: undefined }));
          }}
        />
      </div>

      <div className="mt-6">
        <RoleSegments value={role} onChange={setRole} />
      </div>

      <div className="mt-6">
        <VoiceSetupButton onFilled={applyVoice} />
      </div>
    </StepShell>
  );
}

/** 02 — Onboarding Step 1: host identity + family name. */
export function SetupStep1() {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <StepShell
        step={1}
        onPrev={() => undefined}
        onNext={() => undefined}
        busy
      >
        <h1 className="text-[24px] font-semibold leading-[1.2]">
          Your name and family
        </h1>
      </StepShell>
    );
  }

  return <Step1Form />;
}
