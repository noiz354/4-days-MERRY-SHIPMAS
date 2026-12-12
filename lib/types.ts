export const PHASES = [
  "DRAFT",
  "PRE_DEPARTURE",
  "TRANSIT",
  "ARRIVAL_OFFLOADING",
  "STAY",
  "PRE_CHECKOUT",
  "FINAL_SWEEP",
  "COMPLETED",
] as const;

export type PhaseT = (typeof PHASES)[number];

export type AgeGroup = "ADULT" | "KID" | "TODDLER" | "SENIOR";

export type Member = {
  id: string;
  tripId: string;
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
  roleTag?: string;
  specialNeeds?: string[];
  joined?: boolean;
};

export type Place = { id: string; name: string; lat: number; lng: number };

export type Trip = {
  id: string;
  familyKey: string;
  familyName: string;
  code: string;
  origin: Place;
  destination: Place;
  departureAt: string;
  checkoutAt: string;
  vehicleType: string;
  phase: PhaseT;
  distanceKm: number;
  createdAt: string;
  completedAt?: string;
  telegramConnected?: boolean;
  mibandEnabled?: boolean;
};

export type ItemStatus = "PENDING" | "PACKED";
export type OffloadPolicy = "MUST_OFFLOAD" | "STAY_IN_VEHICLE" | "CHECKOUT_ONLY";
export type StorageZone = "CABIN" | "TRUNK" | "PERSONAL_BAG" | "ROOM";

export type Item = {
  id: string;
  tripId: string;
  name: string;
  assignedTo: string;
  category: string;
  storageZone: StorageZone;
  offloadPolicy: OffloadPolicy;
  isPerishable: boolean;
  priority: string;
  iconKey: string;
  quantity: number;
  status: ItemStatus;
  locationNote: string | null;
  remindCount: number;
  updatedAt: string;
  /** Core-6 Gate seed flag (`docs/adhd-draft-system.md` §3). */
  isCoreMustHave?: boolean;
  /** Shown with the `From past trip` badge / `PAST` tab. */
  fromPastTrip?: boolean;
};

export type Stop = {
  id: string;
  tripId: string;
  /**
   * Wire shape from `mock/server.mjs` (and `docs/MOCK-API.md`): the name and
   * coordinates live under `place` — there is no top-level `name`/`lat`/`lng`.
   * `lib/trip-wire.ts#readStopEvent` narrows to this shape.
   */
  place: Place;
  stopType: string;
  plannedDurationMin: number;
  startedAt: string | null;
  completedAt: string | null;
  status: "ACTIVE" | "COMPLETED" | "PLANNED";
};

export type Memory = {
  id: string;
  content: string;
  scope: "TRIP_ACTIVE" | "FAMILY_EPISODE";
  similarity: number;
  createdAt: string;
  tags?: string[];
};

/** ADHD escalation tier (GLOSSARY: Alert Level). */
export type AlertLevel = 1 | 2 | 3;

export type Alert = {
  id: string;
  tripId: string;
  level: AlertLevel;
  title: string;
  message: string;
  itemId?: string;
  createdAt: string;
};

export type SessionInfo = {
  tripId: string;
  member: Member;
  phase: PhaseT;
};

export type TripProgress = { done: number; total: number; percent: number };

export type TripBundle = {
  trip: Trip;
  me: Pick<Member, "id" | "displayName" | "role" | "ageGroup">;
  members: Member[];
  items: Item[];
  stops: Stop[];
  progress: TripProgress;
};

/** `GET /api/trips/:tripId/debrief` — Garmin summary + Full Analytics source data. */
export type DebriefPhase = { phase: PhaseT; completedAt: string };

export type DebriefPayload = {
  distanceKm: number;
  durationMin: number;
  stopsCount: number;
  readinessScore: number;
  savedItems: string[];
  learnings: string[];
  route: { origin: Place; destination: Place; stops: Place[] };
  phases: DebriefPhase[];
};
