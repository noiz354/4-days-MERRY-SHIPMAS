import type { AgeGroup } from "@/lib/types";

/** Roles a host can pick on Step 1 (`docs/prompts/pages/02-setup-1.md` §3). */
export type SetupRole = "ayah" | "ibu" | "dewasa";

export type SetupPlace = { name: string; lat?: number; lng?: number };

export type SetupStop = SetupPlace & { stopType?: string };

export type SetupMember = {
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
  specialNeeds: string[];
};

/** Full 4-step wizard draft, persisted under `pb.setup` (never holds a token). */
export type SetupDraft = {
  familyName: string;
  displayName: string;
  role: SetupRole;
  members: SetupMember[];
  origin: SetupPlace | null;
  destination: SetupPlace | null;
  stops: SetupStop[];
  departureAt: string;
  checkoutAt: string;
  durationDays: number;
  vehicleType: string;
  snacks: string[];
  telegram: boolean;
  lastStep: 1 | 2 | 3 | 4;
};

export type Step1Field = "familyName" | "displayName";
export type Step1Error = "required" | "min" | "max";

export const SETUP_KEY = "pb.setup";
export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const CANONICAL_SNACKS = ["susu", "buah", "snack_gurih"] as const;

const AGE_GROUPS: AgeGroup[] = ["ADULT", "KID", "TODDLER", "SENIOR"];
const ROLES: SetupRole[] = ["ayah", "ibu", "dewasa"];

export const EMPTY_DRAFT: SetupDraft = {
  familyName: "",
  displayName: "",
  role: "ayah",
  members: [],
  origin: null,
  destination: null,
  stops: [],
  departureAt: "",
  checkoutAt: "",
  durationDays: 0,
  vehicleType: "",
  snacks: [],
  telegram: false,
  lastStep: 1,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function place(value: unknown): SetupPlace | null {
  if (!isRecord(value) || typeof value.name !== "string") return null;
  const result: SetupPlace = { name: value.name };
  if (typeof value.lat === "number") result.lat = value.lat;
  if (typeof value.lng === "number") result.lng = value.lng;
  return result;
}

function member(value: unknown): SetupMember | null {
  if (!isRecord(value) || typeof value.displayName !== "string") return null;
  const ageGroup = AGE_GROUPS.find((group) => group === value.ageGroup) ?? "ADULT";
  return {
    displayName: value.displayName,
    role: text(value.role) || "lainnya",
    ageGroup,
    specialNeeds: Array.isArray(value.specialNeeds)
      ? value.specialNeeds.filter((need): need is string => typeof need === "string")
      : [],
  };
}

/** Read + normalise `pb.setup`; corrupted storage falls back to an empty draft. */
export function loadDraft(): SetupDraft {
  if (typeof window === "undefined") return { ...EMPTY_DRAFT };
  let parsed: unknown;
  try {
    const raw = window.localStorage.getItem(SETUP_KEY);
    if (!raw) return { ...EMPTY_DRAFT };
    parsed = JSON.parse(raw);
  } catch {
    return { ...EMPTY_DRAFT };
  }
  if (!isRecord(parsed)) return { ...EMPTY_DRAFT };

  const role = ROLES.find((value) => value === parsed.role) ?? "ayah";
  const lastStep = [1, 2, 3, 4].find((value) => value === parsed.lastStep) ?? 1;
  return {
    familyName: text(parsed.familyName),
    displayName: text(parsed.displayName),
    role,
    members: Array.isArray(parsed.members)
      ? parsed.members.map(member).filter((value): value is SetupMember => value !== null)
      : [],
    origin: place(parsed.origin),
    destination: place(parsed.destination),
    stops: Array.isArray(parsed.stops)
      ? parsed.stops
          .map(place)
          .filter((value): value is SetupPlace => value !== null)
      : [],
    departureAt: text(parsed.departureAt),
    checkoutAt: text(parsed.checkoutAt),
    durationDays:
      typeof parsed.durationDays === "number" ? parsed.durationDays : 0,
    vehicleType: text(parsed.vehicleType),
    snacks: Array.isArray(parsed.snacks)
      ? parsed.snacks.filter((snack): snack is string => typeof snack === "string")
      : [],
    telegram: parsed.telegram === true,
    lastStep: lastStep as SetupDraft["lastStep"],
  };
}

/** Merge-write so a later step never erases earlier answers (brief 03 §1). */
export function saveDraft(patch: Partial<SetupDraft>): SetupDraft {
  const next = { ...loadDraft(), ...patch };
  try {
    window.localStorage.setItem(SETUP_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: the wizard still works for this page view */
  }
  return next;
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(SETUP_KEY);
  } catch {
    /* nothing to clear */
  }
}

function nameError(value: string): Step1Error | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return "required";
  if (trimmed.length < NAME_MIN) return "min";
  if (trimmed.length > NAME_MAX) return "max";
  return null;
}

export type Step1Validation =
  | { ok: true; familyName: string; displayName: string }
  | { ok: false; errors: Partial<Record<Step1Field, Step1Error>> };

export function validateStep1(input: {
  familyName: string;
  displayName: string;
}): Step1Validation {
  const errors: Partial<Record<Step1Field, Step1Error>> = {};
  const familyError = nameError(input.familyName);
  const displayError = nameError(input.displayName);
  if (familyError) errors.familyName = familyError;
  if (displayError) errors.displayName = displayError;
  if (familyError || displayError) return { ok: false, errors };
  return {
    ok: true,
    familyName: input.familyName.trim(),
    displayName: input.displayName.trim(),
  };
}

/** Shape returned by `POST /api/voice` (pre-trip auto-fill). */
export type VoiceDraft = {
  familyName?: unknown;
  displayName?: unknown;
  role?: unknown;
  members?: unknown;
  origin?: unknown;
  destination?: unknown;
  vehicleType?: unknown;
  snacks?: unknown;
};

/** Map the voice payload onto the draft; unknown fields are dropped, never coerced. */
export function draftFromVoice(voice: VoiceDraft): Partial<SetupDraft> {
  const patch: Partial<SetupDraft> = {};
  if (typeof voice.familyName === "string" && voice.familyName.trim()) {
    patch.familyName = voice.familyName.trim();
  }
  if (typeof voice.displayName === "string" && voice.displayName.trim()) {
    patch.displayName = voice.displayName.trim();
  }
  const role = ROLES.find((value) => value === voice.role);
  if (role) patch.role = role;

  const members = Array.isArray(voice.members)
    ? voice.members
        .map(member)
        .filter((value): value is SetupMember => value !== null)
    : [];
  if (members.length > 0) patch.members = members;

  const origin = place(voice.origin);
  if (origin) patch.origin = origin;
  const destination = place(voice.destination);
  if (destination) patch.destination = destination;

  if (typeof voice.vehicleType === "string" && voice.vehicleType) {
    patch.vehicleType = voice.vehicleType;
  }
  if (Array.isArray(voice.snacks)) {
    const snacks = voice.snacks.filter(
      (value): value is string => typeof value === "string",
    );
    patch.snacks = CANONICAL_SNACKS.filter((snack) => snacks.includes(snack));
  }
  return patch;
}
