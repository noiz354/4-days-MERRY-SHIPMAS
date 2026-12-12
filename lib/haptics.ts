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

const ALERT_PATTERNS = {
  1: [40, 60, 40],
  2: [150, 80, 150],
  3: [250, 100, 250, 100, 400],
} as const satisfies Record<1 | 2 | 3, number[]>;

const ALERT_REPEAT_MS = 1600;

/**
 * Returns the stop function. Level 3 repeats until stopped (or muted), so the
 * caller owns the timer; L1/L2 fire once.
 */
export function vibrateAlertLevel(level: 1 | 2 | 3): () => void {
  const pattern = [...ALERT_PATTERNS[level]];
  vibrate(pattern);
  if (level !== 3) return () => undefined;
  const timer = window.setInterval(() => vibrate(pattern), ALERT_REPEAT_MS);
  return () => {
    window.clearInterval(timer);
    vibrate(0);
  };
}
