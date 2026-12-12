/**
 * Adapted from `adopt/google-xrblocks/.../PhoneControllerPage.ts` L519:
 * vibration is an optional capability, never a crash.
 */
export function vibrate(pattern: VibratePattern): void {
  if (typeof navigator === "undefined") return;
  if (typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* Optional capability. */
  }
}

export function vibrateDone(): void {
  vibrate(30);
}

export function vibrateLater(): void {
  vibrate([15, 40, 15]);
}

export function vibratePttStart(): void {
  vibrate([20]);
}
