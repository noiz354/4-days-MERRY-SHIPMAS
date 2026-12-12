/** Adapted from `adopt/kud-planning-poker/src/lib/room-code.ts` — codes stay strings. */

/** Keeps leading zeros (`"004821"`) and drops anything a paste may add. */
export function normalizeTripCode(code: string): string {
  return code.replace(/\D/g, "").slice(0, 6);
}

/** `482910` → `482 • 910`; a non-6-digit value renders unchanged. */
export function formatTripCode(code: string): string {
  const digits = normalizeTripCode(code);
  return digits.length === 6
    ? `${digits.slice(0, 3)} • ${digits.slice(3)}`
    : code;
}

/** `/join?join=482910` on the current origin. */
export function joinUrl(code: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/join?join=${normalizeTripCode(code)}`;
}
