import type { AgeGroup, PhaseT } from "@/lib/types";

/**
 * 8-phase order from `PHASES`. A typed record (not an array index) keeps the
 * compiler honest if a Phase is ever added, and keeps this module import-free
 * so `node --test` can load it without the `@/` alias.
 */
const PHASE_STEP: Record<PhaseT, number> = {
  DRAFT: 1,
  PRE_DEPARTURE: 2,
  TRANSIT: 3,
  ARRIVAL_OFFLOADING: 4,
  STAY: 5,
  PRE_CHECKOUT: 6,
  FINAL_SWEEP: 7,
  COMPLETED: 8,
};

export type JoinRedirect = "/kid" | "/plan" | "/debrief" | "/trip";

/** The UI shows `1`–`8`; raw Phase enums never reach the screen. */
export function phaseStepNumber(phase: PhaseT): number {
  return PHASE_STEP[phase];
}

/** Kids get their own Screen; adults land on the Screen that matches Phase. */
export function resolveJoinRedirect(
  ageGroup: AgeGroup,
  phase: PhaseT,
): JoinRedirect {
  if (ageGroup === "KID" || ageGroup === "TODDLER") return "/kid";
  if (phase === "DRAFT") return "/plan";
  if (phase === "COMPLETED") return "/debrief";
  return "/trip";
}
