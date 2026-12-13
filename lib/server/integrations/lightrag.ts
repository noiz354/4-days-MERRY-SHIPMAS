// SOURCE: adapted as-is from adopt/actovia-ai-actovia/src/main/lib/knowledge-base/lightrag-client.ts:1-146 (MIT)
// + endpoint list adopt/lalitsuryan-lightragmcp/index.js:429-501 (MIT)
// + health key check adopt/chacharin-mcp-lightrag/app/lightrag.py:186-205 (MIT)
// Never throws: every failure path returns null / unreachable.
import { serverFetch } from "@/lib/server/http";

export type LightRagHealth = { reachable: boolean; keyAccepted: boolean | null };
export type LightRagQuery = { context: string; references: Array<{ id: string; source: string }> };

const TIMEOUTS = { interactive: 3000, flashback: 4000, prefetch: 5000, health: 2000 } as const;

let consecutiveFailures = 0;
let breakerOpenUntil = 0;

export function resetLightragBreakerForTests(): void {
  consecutiveFailures = 0;
  breakerOpenUntil = 0;
}

function baseUrl(): string {
  return (process.env.LIGHTRAG_BASE_URL || "").replace(/\/+$/, "");
}

function apiKey(): string {
  return process.env.LIGHTRAG_API_KEY || "";
}

function breakerAllows(): boolean {
  return Date.now() >= breakerOpenUntil;
}

function recordFailure(): void {
  consecutiveFailures += 1;
  if (consecutiveFailures >= 2) breakerOpenUntil = Date.now() + 30_000;
}

function recordSuccess(): void {
  consecutiveFailures = 0;
  breakerOpenUntil = 0;
}

async function call<T>(
  path: string,
  init: { method?: string; body?: unknown; timeoutMs: number },
): Promise<{ status: number; body: T } | null> {
  const base = baseUrl();
  if (!base || !breakerAllows()) return null;
  const headers: Record<string, string> = { accept: "application/json" };
  if (init.body !== undefined) headers["content-type"] = "application/json";
  const key = apiKey();
  if (key) headers["x-api-key"] = key;
  try {
    const res = await serverFetch(`${base}${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      timeoutMs: init.timeoutMs,
    });
    if (!res.ok) {
      recordFailure();
      return { status: res.status, body: {} as T };
    }
    recordSuccess();
    const body = (await res.json().catch(() => ({}))) as T;
    return { status: res.status, body };
  } catch {
    recordFailure();
    return null;
  }
}

export async function insertMemoryDoc(input: {
  text: string; fileSource: string; timeoutMs?: number;
}): Promise<{ trackId: string } | null> {
  const res = await call<{ track_id?: string }>("/documents/text", {
    method: "POST",
    body: { text: input.text, file_source: input.fileSource },
    timeoutMs: input.timeoutMs ?? TIMEOUTS.prefetch,
  });
  const trackId = res?.body?.track_id;
  return trackId ? { trackId } : null;
}

export async function queryLightRag(input: {
  query: string; mode?: string; topK?: number; chunkTopK?: number; timeoutMs?: number;
}): Promise<LightRagQuery | null> {
  const res = await call<{ response?: string; references?: Array<{ reference_id?: string; file_path?: string }> }>(
    "/query",
    {
      method: "POST",
      body: {
        query: input.query,
        mode: input.mode ?? "local",
        only_need_context: true,
        include_references: true,
        top_k: input.topK ?? 4,
        chunk_top_k: input.chunkTopK ?? 3,
        max_total_tokens: 2500,
      },
      timeoutMs: input.timeoutMs ?? TIMEOUTS.interactive,
    },
  );
  if (!res || res.status < 200 || res.status >= 300) return null;
  return {
    context: res.body.response ?? "",
    references: (res.body.references ?? []).map((r) => ({ id: r.reference_id ?? "", source: r.file_path ?? "" })),
  };
}

let healthCache: { value: LightRagHealth; expiresAt: number } | null = null;

export async function checkLightRagHealth(): Promise<LightRagHealth> {
  if (healthCache && healthCache.expiresAt > Date.now()) return healthCache.value;
  const base = baseUrl();
  if (!base) return { reachable: false, keyAccepted: null };
  try {
    const keyHeaders: Record<string, string> = { accept: "application/json" };
    const key = apiKey();
    if (key) keyHeaders["x-api-key"] = key;
    const res = await serverFetch(`${base}/health`, { headers: keyHeaders, timeoutMs: TIMEOUTS.health });
    const reachable = res.ok;
    if (!reachable) {
      finish({ reachable: false, keyAccepted: null });
      return { reachable: false, keyAccepted: null };
    }
    const k = await serverFetch(`${base}/documents/pipeline_status`, { headers: keyHeaders, timeoutMs: TIMEOUTS.health });
    const value: LightRagHealth = k.status === 401 || k.status === 403
      ? { reachable: true, keyAccepted: false }
      : k.status === 200 ? { reachable: true, keyAccepted: true } : { reachable: true, keyAccepted: null };
    finish(value);
    return value;
  } catch {
    return { reachable: false, keyAccepted: null };
  }
  function finish(value: LightRagHealth): void {
    healthCache = { value, expiresAt: Date.now() + 10_000 };
  }
}
