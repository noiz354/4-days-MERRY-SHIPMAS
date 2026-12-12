"use client";

import { useMounted } from "@/lib/use-mounted";
import { Step3Form } from "./Step3Form";
import { StepShell } from "./StepShell";

/** 04 — Onboarding Step 3: route, schedule, and vehicle. */
export function SetupStep3() {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <StepShell
        step={3}
        onPrev={() => undefined}
        onNext={() => undefined}
        busy
      >
        <h1 className="text-[24px] font-semibold leading-[1.2]">
          Route, schedule &amp; vehicle
        </h1>
      </StepShell>
    );
  }

  return <Step3Form />;
}
