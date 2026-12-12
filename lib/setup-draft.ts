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
  distanceKm: number;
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

/** Roles a host can add on Step 2 (brief 03 §2 #3). */
export type SetupMemberRole = "ibu" | "anak" | "lainnya";

export const SPECIAL_NEEDS = [
  "mabuk-darat",
  "alergi",
  "jadwal-susu-obat",
  "stroller",
] as const;

export type SpecialNeed = (typeof SPECIAL_NEEDS)[number];

/** 7 additional Members + the host = 8 per Trip (`mock/server.mjs`). */
export const MAX_ADDITIONAL_MEMBERS = 7;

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
  distanceKm: 0,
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

/** Fresh arrays so callers never mutate `EMPTY_DRAFT` through a shared reference. */
function emptyDraft(): SetupDraft {
  return { ...EMPTY_DRAFT, members: [], stops: [], snacks: [] };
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

function stop(value: unknown): SetupStop | null {
  const base = place(value);
  if (!base || !isRecord(value)) return null;
  const result: SetupStop = { ...base };
  if (typeof value.stopType === "string") result.stopType = value.stopType;
  return result;
}

/** Keep map coordinates while the typed name is unchanged. */
export function namedPlace(
  name: string,
  previous: SetupPlace | null,
): SetupPlace | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (previous?.name === trimmed) return previous;
  return { name: trimmed };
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
  if (typeof window === "undefined") return emptyDraft();
  let parsed: unknown;
  try {
    const raw = window.localStorage.getItem(SETUP_KEY);
    if (!raw) return emptyDraft();
    parsed = JSON.parse(raw);
  } catch {
    return emptyDraft();
  }
  if (!isRecord(parsed)) return emptyDraft();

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
          .map(stop)
          .filter((value): value is SetupStop => value !== null)
      : [],
    distanceKm:
      typeof parsed.distanceKm === "number" && parsed.distanceKm >= 0
        ? parsed.distanceKm
        : 0,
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
export function validateMemberName(value: string): "required" | "max" | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return "required";
  if (trimmed.length > NAME_MAX) return "max";
  return null;
}

/** Domain rule: a child defaults to KID, every other added Member is an adult. */
export function defaultAgeGroup(role: SetupMemberRole): AgeGroup {
  return role === "anak" ? "KID" : "ADULT";
}

export function toggleSpecialNeed(needs: string[], need: string): string[] {
  return needs.includes(need)
    ? needs.filter((value) => value !== need)
    : [...needs, need];
}

export function isRosterFull(members: SetupMember[]): boolean {
  return members.length >= MAX_ADDITIONAL_MEMBERS;
}

/** Cap-safe append: a full roster is returned unchanged. */
export function withMember(
  members: SetupMember[],
  member: SetupMember,
): SetupMember[] {
  return isRosterFull(members) ? members : [...members, member];
}

export function withoutMember(
  members: SetupMember[],
  index: number,
): SetupMember[] {
  return members.filter((_, position) => position !== index);
}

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
  if (members.length > 0) {
    patch.members = members.slice(0, MAX_ADDITIONAL_MEMBERS);
  }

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

export const VEHICLE_TYPES = ["MPV", "SUV", "Sedan", "Kereta", "Pesawat"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export function isVehicleType(value: string): value is VehicleType {
  return (VEHICLE_TYPES as readonly string[]).includes(value);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** `datetime-local` value in the host's local timezone. */
function localInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Empty Step 3: departure tomorrow 06:00, check-out the day after 11:00. */
export function defaultSchedule(
  now: Date = new Date(),
): { departureAt: string; checkoutAt: string } {
  const departure = new Date(now);
  departure.setDate(departure.getDate() + 1);
  departure.setHours(6, 0, 0, 0);
  const checkout = new Date(now);
  checkout.setDate(checkout.getDate() + 2);
  checkout.setHours(11, 0, 0, 0);
  return {
    departureAt: localInputValue(departure),
    checkoutAt: localInputValue(checkout),
  };
}

function parseSchedule(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Day count including the departure day; 0 when the range is invalid. */
export function computeDurationDays(
  departureAt: string,
  checkoutAt: string,
): number {
  const departure = parseSchedule(departureAt);
  const checkout = parseSchedule(checkoutAt);
  if (!departure || !checkout || checkout <= departure) return 0;
  const start = Date.UTC(
    departure.getFullYear(),
    departure.getMonth(),
    departure.getDate(),
  );
  const end = Date.UTC(
    checkout.getFullYear(),
    checkout.getMonth(),
    checkout.getDate(),
  );
  return Math.round((end - start) / 86_400_000) + 1;
}

export type Step3Initial = {
  familyName: string;
  memberCount: number;
  origin: SetupPlace | null;
  destination: SetupPlace | null;
  stops: SetupStop[];
  distanceKm: number;
  originName: string;
  destinationName: string;
  departureAt: string;
  checkoutAt: string;
  vehicle: VehicleType;
};

/** Seed Step 3 from `pb.setup`; a debrief entry drops the old destination. */
export function readStep3Initial(fromDebrief: boolean): Step3Initial {
  const draft = loadDraft();
  const schedule = defaultSchedule();
  return {
    familyName: draft.familyName || draft.displayName,
    memberCount: draft.members.length,
    origin: draft.origin,
    destination: fromDebrief ? null : draft.destination,
    stops: fromDebrief ? [] : draft.stops,
    distanceKm: fromDebrief ? 0 : draft.distanceKm,
    originName: draft.origin?.name ?? "",
    destinationName: fromDebrief ? "" : (draft.destination?.name ?? ""),
    departureAt: draft.departureAt || schedule.departureAt,
    checkoutAt: draft.checkoutAt || schedule.checkoutAt,
    vehicle: isVehicleType(draft.vehicleType) ? draft.vehicleType : "MPV",
  };
}

export type Step3Field =
  | "origin"
  | "destination"
  | "departureAt"
  | "checkoutAt";
export type Step3Errors = Partial<Record<Step3Field, "route" | "schedule">>;

export type Step3Validation =
  | { ok: true; durationDays: number }
  | { ok: false; errors: Step3Errors; first: Step3Field };

export function validateStep3(input: {
  originName: string;
  destinationName: string;
  departureAt: string;
  checkoutAt: string;
}): Step3Validation {
  const errors: Step3Errors = {};
  if (!input.originName.trim()) errors.origin = "route";
  if (!input.destinationName.trim()) errors.destination = "route";

  const departure = parseSchedule(input.departureAt);
  const checkout = parseSchedule(input.checkoutAt);
  if (!departure) errors.departureAt = "schedule";
  if (!checkout) errors.checkoutAt = "schedule";
  if (departure && checkout && checkout <= departure) {
    errors.checkoutAt = "schedule";
  }

  const first = (
    ["origin", "destination", "departureAt", "checkoutAt"] as const
  ).find((field) => errors[field]);
  if (first) return { ok: false, errors, first };
  return {
    ok: true,
    durationDays: computeDurationDays(input.departureAt, input.checkoutAt),
  };
}
