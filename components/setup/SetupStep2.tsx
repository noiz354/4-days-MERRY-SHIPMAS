"use client";

import { useMounted } from "@/lib/use-mounted";
import { Step2Form } from "./Step2Form";
import { StepShell } from "./StepShell";

/** 03 — Onboarding Step 2: family roster + special needs. */
export function SetupStep2() {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <StepShell
        step={2}
        onPrev={() => undefined}
        onNext={() => undefined}
        busy
      >
        <h1 className="text-[24px] font-semibold leading-[1.2]">
          Who&apos;s coming along?
        </h1>
      </StepShell>
    );
  }

  return <Step2Form />;
}
