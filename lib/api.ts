// SOURCE: written new — klien API live (NEXT_PUBLIC_API_MODE=live) hubungkan createTrip/getPreTripFlashback/getFamilyFlashback; mode mock dipertahankan untuk fallback lokal.
import { readSession, saveSession } from "@/lib/session";
import type { VoiceDraft } from "@/lib/setup-draft";
import type {
  AgeGroup,
  Alert,
  AlertLevel,
  DebriefPayload,
  Item,
  Member,
  Memory,
  PhaseT,
  Place,
  SessionInfo,
  Stop,
  TripBundle,
} from "@/lib/types";

/**
 * Single door to the network (STACK-CONTRACT §5).
 * `NEXT_PUBLIC_API_MODE=mock` (default) talks to mock/server.mjs on :4001;
 * `live` talks to the app's own `/api` routes. No Screen may fetch a URL directly.
 */
export const API_MODE =
  process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "mock";

/**
 * Same-origin app mounted under a subpath (NEXT_PUBLIC_BASE_PATH, e.g.
 * `/trippack` behind a prefix-keeping proxy). Empty in mock/root mode.
 * The subpath prefix MUST come first: `NEXT_PUBLIC_API_BASE` is baked as ""
 * by the Dockerfile in same-origin builds, so it can never shadow the prefix.
 * An absolute API base (mock server URL) means the base path is irrelevant.
 */
const APP_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SET_API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

export const API_BASE =
  API_MODE === "mock"
    ? (SET_API_BASE || "http://localhost:4001")
    : SET_API_BASE.startsWith("/") && SET_API_BASE !== APP_BASE_PATH
      ? APP_BASE_PATH + SET_API_BASE
      : SET_API_BASE === ""
        ? APP_BASE_PATH
        : SET_API_BASE;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

async function request<T>(
  path: string,
  { method = "GET", body, auth = true }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = auth ? readSession()?.token : undefined;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Network request failed.");
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (data as { error?: { code?: string; message?: string } } | null)
      ?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "INTERNAL",
      error?.message ?? "Request failed.",
    );
  }
  return data as T;
}

export type GeoPlaceHit = { name: string; displayName: string; lat: number; lng: number };
export type GeoSearchResult = { results: GeoPlaceHit[]; attribution: string };
export type GeoRouteLeg = { distanceKm: number; durationMin: number; geometry: Array<{ lat: number; lng: number }> };
export type GeoRouteResult = { legs: GeoRouteLeg[]; attribution: string };

type DemoSession = {
  tripId: string;
  /** Present on the isolated-session endpoints; absent on deprecated GET /api/demo/trip. */
  code?: string;
  token: string;
  member: SessionInfo["member"];
  expiresAt?: string;
};

export type ActionPayload = {
  tripId: string;
  itemId: string;
  action: "DONE" | "LATER";
  clientActionId: string;
};

export type VoiceInput = {
  text?: string;
  audioBase64?: string;
  audioMimeType?: string;
  lang?: "id" | "en";
};

export type VoiceSetupResult = {
  transcript: string;
  draft: VoiceDraft;
  reply: string;
  lang: "id" | "en";
};

export type TripVoiceAction =
  | { type: "item.updated"; itemId: string; status: "PENDING" | "PACKED" }
  | { type: "item.created"; itemId: string }
  | { type: "memory.created"; memoryId: string }
  | { type: "stop.created"; stop?: Stop; stopId?: string }
  | { type: "stop.updated"; stop?: Stop; stopId?: string }
  | { type: "phase"; phase?: PhaseT; to?: PhaseT }
  | { type: string; [key: string]: unknown };

export type TripVoiceResult = {
  transcript: string;
  reply: string;
  actions: TripVoiceAction[];
  lang: "id" | "en";
};

export type WeatherPlace = {
  name: string;
  lat: number;
  lng: number;
  tempC: number;
  condition: string;
};

export type WeatherSummary = {
  origin: WeatherPlace | null;
  destination: WeatherPlace | null;
  summary: string;
  fetchedAt: string;
};

export type NewStopInput = {
  name: string;
  lat?: number;
  lng?: number;
  stopType?: string;
  plannedDurationMin?: number;
  status?: Stop["status"];
};

export type StopPatch = {
  status?: Stop["status"];
  plannedDurationMin?: number;
};

export type TripLookupMember = {
  id: string;
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
};

/** `GET /api/trips/by-code/:code` — public roster preview, no token yet. */
export type TripLookup = {
  tripId: string;
  code: string;
  phase: PhaseT;
  origin: Place;
  destination: Place;
  members: TripLookupMember[];
};

export type JoinTripInput = {
  code: string;
  memberId?: string;
  /** Self-onboarding: create this person in the roster when no memberId fits. */
  displayName?: string;
  role?: string;
  ageGroup?: AgeGroup;
};

/** `POST /api/trips/join` — the token this Member's phone keeps. */
export type JoinResult = {
  tripId: string;
  token: string;
  member: Member;
  phase: PhaseT;
};

/** POST /api/trips/:tripId/alerts/trigger — optional item context rides along. */
export type AlertTriggerInput = {
  level: AlertLevel;
  title?: string;
  message?: string;
  itemId?: string;
  alertKey?: string;
};

export type CreateTripMemberInput = {
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
  roleTag?: string;
  specialNeeds?: string[];
};

export type CreateTripInput = {
  familyName: string;
  member: CreateTripMemberInput;
  members?: CreateTripMemberInput[];
  origin: Place | { name: string; lat?: number; lng?: number };
  destination: Place | { name: string; lat?: number; lng?: number };
  departureAt: string;
  checkoutAt: string;
  vehicleType: string;
  distanceKm?: number;
  telegram?: boolean;
  snacks?: string[];
};

export type CreateTripResult = {
  tripId: string;
  code: string;
  token: string;
  member: Member;
  members: Member[];
  items: Item[];
};

export type AgentTraceSummary = {
  id: string;
  functionId: string;
  provider: string;
  mode: "live" | "fallback";
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  toolNames: string[];
  finishReason: string;
  hasMedia: boolean;
  ok: boolean;
  note?: string;
  at: string;
};

export type AgentTelemetryPayload = {
  services: {
    aiProvider: string;
    aiConfigured: boolean;
    textModel: string;
    visionModel: string;
    lightrag: { reachable: boolean; keyAccepted: boolean | null };
    phoenix: boolean;
    telegram: boolean;
    neuralTts: string;
  };
  stats: {
    totalRuns: number;
    liveRuns: number;
    fallbackRuns: number;
    avgLatencyMs: number;
    totalTokens: number;
  };
  recent: AgentTraceSummary[];
};

export type AgentEvalCheck = {
  id: string;
  label: string;
  ok: boolean;
  latencyMs: number;
  detail: string;
};

export type AgentEvalPayload = {
  passed: number;
  total: number;
  provider: string;
  checks: AgentEvalCheck[];
  at: string;
};

export type FlashbackResult = {
  matched: boolean;
  similarity: number;
  tripId: string | null;
  story: string | null;
  /** Past-trip rows for the family (jury seed guarantees >= 200), newest first. */
  pastTrips?: Array<{
    tripId: string;
    destinationName: string;
    originName: string;
    departureAt: string;
    distanceKm: number;
    vehicleType: string;
  }>;
};

export type ConnectPatch = { telegram?: boolean; miband?: boolean };

export type ConnectFlags = { telegram: boolean; miband: boolean };

export type ConnectToggle = keyof ConnectFlags;

export type PushSubscriptionInput = {
  endpoint: string;
  keys?: Record<string, string>;
};

/** Canonical 6-field manual add from brief 09 §1. */
export type NewItemInput = {
  name: string;
  assignedTo: string;
  category: string;
  storageZone: Item["storageZone"];
  offloadPolicy: Item["offloadPolicy"];
  quantity?: number;
};

/** Vision Sweep contexts (brief 11 §1): car offload vs room checkout. */
export type VisionContext = "VEHICLE_OFFLOAD" | "ROOM_CHECKOUT";

export type VisionDetection = {
  label: string;
  owner: string;
  /** 0–1 model confidence; `>= 0.8` warns, `0.5–0.79` needs HITL. */
  confidence: number;
  area: string;
  /** `[ymin, xmin, ymax, xmax]` on the 0–1000 scale. */
  box_2d: [number, number, number, number];
  action: "WARNING_FOUND" | "NEEDS_CONFIRMATION";
  matchedItemId: string | null;
};

export type VisionResult = {
  scanId: string;
  status: "WARNING" | "NEEDS_CONFIRMATION" | "CLEAN";
  detections: VisionDetection[];
};

export type VisionInput = {
  context: VisionContext;
  imageBase64?: string;
  sample?: boolean;
};

/** A PATCH carries exactly one changed field (brief 09 §1). */
export type ItemPatch = {
  name?: string;
  quantity?: number;
  assignedTo?: string;
  storageZone?: Item["storageZone"];
  offloadPolicy?: Item["offloadPolicy"];
  priority?: string;
};

export const api = {
  mode: API_MODE,

  /** GET /api/session — `null` means the mock answered 204 (no active session). */
  getSession(): Promise<SessionInfo | null> {
    return request<SessionInfo | undefined>("/api/session").then(
      (session) => session ?? null,
    );
  },

  /** POST /api/demo/start — isolated demo session per visitor; stores the session. */
  async startDemo(): Promise<DemoSession> {
    const demo = await request<DemoSession>("/api/demo/start", {
      method: "POST",
      body: {},
      auth: false,
    });
    saveSession({ tripId: demo.tripId, code: demo.code ?? "", token: demo.token });
    return demo;
  },

  /** POST /api/demo/reset — replace the caller's demo trip with a fresh clone. */
  async resetDemo(): Promise<DemoSession> {
    const demo = await request<DemoSession>("/api/demo/reset", {
      method: "POST",
      body: {},
    });
    saveSession({ tripId: demo.tripId, code: demo.code ?? "", token: demo.token });
    return demo;
  },

  /**
   * GET /api/geo/search — live place search via the server proxy
   * (free Nominatim, rate-limited upstream). No session needed.
   */
  searchPlacesLive(query: string, lang: "id" | "en" = "id"): Promise<GeoSearchResult> {
    return request<GeoSearchResult>(
      `/api/geo/search?q=${encodeURIComponent(query)}&lang=${lang}`,
      { auth: false },
    );
  },

  /**
   * POST /api/geo/route — real-road routing via the server proxy
   * (free OSRM). Returns snapped geometry + distance/duration.
   */
  getRouteLegs(points: ReadonlyArray<{ lat: number; lng: number }>): Promise<GeoRouteResult> {
    return request<GeoRouteResult>("/api/geo/route", {
      method: "POST",
      body: { points },
      auth: false,
    });
  },

  /** POST /api/voice — pre-trip wizard auto-fill; no session needed. */
  voiceSetupFill(input: VoiceInput): Promise<VoiceSetupResult> {
    return request<VoiceSetupResult>("/api/voice", {
      method: "POST",
      body: input,
      auth: false,
    });
  },

  /** GET /api/trips/:tripId — trip, roster, items, stops, progress. */
  getTrip(tripId: string): Promise<TripBundle> {
    return request<TripBundle>(`/api/trips/${tripId}`);
  },

  /** GET /api/trips/by-code/:code — public; the code is always a string. */
  getTripByCode(code: string): Promise<TripLookup> {
    return request<TripLookup>(
      `/api/trips/by-code/${encodeURIComponent(code)}`,
      { auth: false },
    );
  },

  /** POST /api/trips/join — public; returns this Member's session token. */
  joinTrip(input: JoinTripInput): Promise<JoinResult> {
    return request<JoinResult>("/api/trips/join", {
      method: "POST",
      body: input,
      auth: false,
    });
  },

  /** GET /api/weather — deterministic route weather, no auth. */
  getWeather(origin: string, destination: string): Promise<WeatherSummary> {
    const query = new URLSearchParams({ origin, destination });
    return request<WeatherSummary>(`/api/weather?${query.toString()}`, {
      auth: false,
    });
  },

  /** POST /api/trips/:tripId/stops — `/map` returns a Stop to `/plan`. */
  addStop(tripId: string, input: NewStopInput): Promise<{ stop: Stop }> {
    return request<{ stop: Stop }>(`/api/trips/${tripId}/stops`, {
      method: "POST",
      body: input,
    });
  },

  /** PATCH /api/trips/:tripId/stops/:stopId — finish or extend a Stop. */
  updateStop(
    tripId: string,
    stopId: string,
    patch: StopPatch,
  ): Promise<{ stop: Stop }> {
    return request<{ stop: Stop }>(
      `/api/trips/${tripId}/stops/${stopId}`,
      { method: "PATCH", body: patch },
    );
  },

  /** POST /plan/generate — the Instant 80% Draft (10 items, 6 core). */
  generatePlan(tripId: string): Promise<{ items: Item[] }> {
    return request<{ items: Item[] }>(`/api/trips/${tripId}/plan/generate`, {
      method: "POST",
    });
  },

  /** POST /plan/brain-dump — keyword extraction from one free sentence. */
  brainDumpPlan(tripId: string, text: string): Promise<{ items: Item[] }> {
    return request<{ items: Item[] }>(`/api/trips/${tripId}/plan/brain-dump`, {
      method: "POST",
      body: { text },
    });
  },

  /** POST /api/trips/:tripId/items — manual 1-line add. */
  createItem(tripId: string, input: NewItemInput): Promise<{ item: Item }> {
    return request<{ item: Item }>(`/api/trips/${tripId}/items`, {
      method: "POST",
      body: input,
    });
  },

  /** PATCH /api/trips/:tripId/items/:itemId — one field at a time. */
  updateItem(
    tripId: string,
    itemId: string,
    patch: ItemPatch,
  ): Promise<{ item: Item }> {
    return request<{ item: Item }>(`/api/trips/${tripId}/items/${itemId}`, {
      method: "PATCH",
      body: patch,
    });
  },

  /** DELETE /api/trips/:tripId/items/:itemId — mock answers `204`. */
  deleteItem(tripId: string, itemId: string): Promise<void> {
    return request<void>(`/api/trips/${tripId}/items/${itemId}`, {
      method: "DELETE",
    });
  },

  /** PATCH /api/trips/:tripId/phase — the `Start Packing Now` switch. */
  advancePhase(tripId: string, to: PhaseT): Promise<{ phase: PhaseT }> {
    return request<{ phase: PhaseT }>(`/api/trips/${tripId}/phase`, {
      method: "PATCH",
      body: { to },
    });
  },

  /** POST /api/trips/:tripId/actions — offline queue replay keeps `clientActionId`. */
  pushAction(payload: ActionPayload): Promise<{ item: Item; deduped: boolean }> {
    return request<{ item: Item; deduped: boolean }>(
      `/api/trips/${payload.tripId}/actions`,
      {
        method: "POST",
        body: {
          itemId: payload.itemId,
          action: payload.action,
          clientActionId: payload.clientActionId,
        },
      },
    );
  },

  /** PATCH /api/trips/:tripId/connect — ADULT-only hardware flags. */
  updateConnect(
    tripId: string,
    patch: ConnectPatch,
  ): Promise<{ telegram: boolean; miband: boolean }> {
    return request<{ telegram: boolean; miband: boolean }>(
      `/api/trips/${tripId}/connect`,
      { method: "PATCH", body: patch },
    );
  },

  /** POST /api/push/subscribe — browser PushSubscription payload. */
  subscribePush(
    subscription: PushSubscriptionInput,
  ): Promise<{ subscribed: true; id: string }> {
    return request<{ subscribed: true; id: string }>("/api/push/subscribe", {
      method: "POST",
      body: subscription,
    });
  },

  /** POST /api/trips/:tripId/voice — active Trip walkie-talkie command. */
  sendTripVoice(
    tripId: string,
    input: { text?: string; audioBase64?: string; audioMimeType?: string; lang: "id" | "en" },
  ): Promise<TripVoiceResult> {
    return request<TripVoiceResult>(`/api/trips/${tripId}/voice`, {
      method: "POST",
      body: input,
    });
  },

  /**
   * POST /api/trips/:tripId/vision — cloud Vision Sweep analysis (brief 11).
   * The only network door for photo analysis; `413` surfaces as `ApiError`.
   */
  analyzeVision(tripId: string, input: VisionInput): Promise<VisionResult> {
    return request<VisionResult>(`/api/trips/${tripId}/vision`, {
      method: "POST",
      body: input,
    });
  },

  /** GET /api/trips/:tripId/memories — pgvector memory pins for WebAR. */
  getTripMemories(tripId: string): Promise<{ memories: Memory[] }> {
    return request<{ memories: Memory[] }>(
      `/api/trips/${tripId}/memories`,
    );
  },

  /** GET /api/trips/:tripId/debrief — Garmin summary + analytics payload. */
  getTripDebrief(tripId: string): Promise<DebriefPayload> {
    return request<DebriefPayload>(`/api/trips/${tripId}/debrief`);
  },

  /** POST /api/trips/:tripId/memories — save an extra FAMILY_EPISODE learning. */
  createTripMemory(
    tripId: string,
    input: { content: string; scope: Memory["scope"]; tags?: string[] },
  ): Promise<{ memory: Memory }> {
    return request<{ memory: Memory }>(`/api/trips/${tripId}/memories`, {
      method: "POST",
      body: input,
    });
  },

  /** POST /api/trips/:tripId/alerts/trigger — ADULT only; emits SSE `alert.triggered`. */
  triggerAlert(
    tripId: string,
    payload: AlertTriggerInput,
  ): Promise<{ alert: Alert }> {
    return request<{ alert: Alert }>(`/api/trips/${tripId}/alerts/trigger`, {
      method: "POST",
      body: payload,
    });
  },

  /** POST /api/trips — create trip from setup wizard; caller persists session. */
  createTrip(input: CreateTripInput): Promise<CreateTripResult> {
    return request<CreateTripResult>("/api/trips", {
      method: "POST",
      body: input,
      auth: false,
    });
  },

  /** GET /api/flashback — pre-trip flashback before a trip exists. */
  getPreTripFlashback(familyName: string, destination: string): Promise<FlashbackResult> {
    const query = new URLSearchParams({ familyName, destination });
    return request<FlashbackResult>(`/api/flashback?${query.toString()}`, { auth: false });
  },

  /** GET /api/families/:familyKey/flashback — authenticated cross-trip flashback. */
  getFamilyFlashback(familyKey: string, destination: string): Promise<FlashbackResult> {
    const query = new URLSearchParams({ destination });
    return request<FlashbackResult>(
      `/api/families/${encodeURIComponent(familyKey)}/flashback?${query.toString()}`,
    );
  },

  /** POST /api/tts — Neural TTS audio blob (null on 204/error/mock for browser fallback). */
  async synthesizeSpeech(
    text: string,
    lang: "id" | "en",
    signal?: AbortSignal,
  ): Promise<Blob | null> {
    if (API_MODE === "mock") return null;
    try {
      const response = await fetch(`${API_BASE}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang }),
        signal,
      });
      if (response.status !== 200) return null;
      const blob = await response.blob();
      return blob.size > 0 ? blob : null;
    } catch {
      return null;
    }
  },

  /** GET /api/agent/telemetry — live AI provider, LightRAG, and recent agent traces. */
  getAgentTelemetry(): Promise<AgentTelemetryPayload> {
    return request<AgentTelemetryPayload>("/api/agent/telemetry", { auth: false });
  },

  /** POST /api/agent/eval — live AI self-eval smoke suite for judges. */
  runAgentEval(): Promise<AgentEvalPayload> {
    return request<AgentEvalPayload>("/api/agent/eval", {
      method: "POST",
      body: {},
      auth: false,
    });
  },

  /** SSE cannot set an Authorization header, so the trip token rides in the query. */
  tripEventsUrl(tripId: string, token: string): string {
    const query = new URLSearchParams({ token });
    return `${API_BASE}/api/trips/${tripId}/events?${query.toString()}`;
  },
};
