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

/** `/join?join=482910` on the current origin, under the app basePath when mounted (build-time env, "" at root). */
export function joinUrl(code: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${origin}${basePath}/join?join=${normalizeTripCode(code)}`;
}
