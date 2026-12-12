import type { SessionInfo } from "@/lib/types";

/** The only persisted session shape: exactly these three keys (no member cache). */
export type Session = {
  tripId: string;
  code: string;
  token: string;
};

const KEY = "pb.session";

export function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (
      typeof parsed.tripId !== "string" ||
      typeof parsed.code !== "string" ||
      typeof parsed.token !== "string"
    ) {
      return null;
    }
    return { tripId: parsed.tripId, code: parsed.code, token: parsed.token };
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  window.localStorage.setItem(
    KEY,
    JSON.stringify({
      tripId: session.tripId,
      code: session.code,
      token: session.token,
    } satisfies Session),
  );
}

export function clearSession() {
  window.localStorage.removeItem(KEY);
}

/** Route the resume gate should send an active Member to. */
export function resumeRoute(session: SessionInfo): string {
  if (session.phase === "DRAFT") return "/plan";
  if (session.member.ageGroup === "KID" || session.member.ageGroup === "TODDLER") {
    return "/kid";
  }
  return "/trip";
}
