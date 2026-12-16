// SOURCE: written new — zero-key Shelled AI remote MCP client (Streamable HTTP, JSON-RPC 2.0).
// Stateless: all 5 endpoints answer initialize + tools/list without Mcp-Session-Id (verified live
// 2026-12-15), so one request = initialize-optional + single JSON-RPC call. Never throws: failures
// return {ok:false,error} so chat-path callers degrade instead of breaking the sub-20s response.
// ponytail: no @modelcontextprotocol/sdk dep — hand-rolled JSON-RPC over serverFetch; add the SDK
// only if a server starts requiring session/sSE streaming.
import { serverFetch } from "@/lib/server/http";

export type ShelledServerId = "eye-art" | "lizard-video" | "sheep-music" | "qr-mcp" | "voice-studio";
export type ShelledTier = "fast" | "heavy";

export type ShelledServer = { id: ShelledServerId; url: string; tier: ShelledTier };

export const SHELLED_SERVERS: readonly ShelledServer[] = [
  { id: "eye-art", url: "https://eye.art/api/eye-mcp", tier: "fast" },
  { id: "qr-mcp", url: "https://qrmcp.tools/mcp", tier: "fast" },
  { id: "voice-studio", url: "https://app.shelled.ai/api/voice-studio/mcp", tier: "fast" },
  { id: "lizard-video", url: "https://lizard.video/mcp", tier: "heavy" },
  { id: "sheep-music", url: "https://sheep.music/mcp", tier: "heavy" },
] as const;

export const FAST_TOOL_TIMEOUT_MS = 12_000;
export const FAST_TOTAL_BUDGET_MS = 15_000;
export const HEAVY_TOOL_TIMEOUT_MS = 30_000;

export type McpTool = { name: string; description?: string; inputSchema?: Record<string, unknown> };
export type McpTextContent = { type: string; text?: string; [key: string]: unknown };

export type McpResult<T> =
  | { ok: true; server: ShelledServerId; data: T; elapsedMs: number }
  | { ok: false; server: ShelledServerId; error: string; elapsedMs: number };

export type McpToolCallResult = {
  content: McpTextContent[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

type RpcBody = {
  jsonrpc?: string;
  id?: number;
  result?: Record<string, unknown>;
  error?: { code?: number; message?: string };
};

const startedAt = (): number => Date.now();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRpcBody(text: string): RpcBody | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    return isRecord(parsed) ? parsed : null;
  } catch {
    // SSE framing fallback: last `data:` payload wins.
    const dataLines = trimmed.split("\n").filter((line) => line.startsWith("data:"));
    if (dataLines.length) {
      const last = dataLines[dataLines.length - 1]?.slice(5).trim() ?? "";
      try {
        const parsed: unknown = JSON.parse(last);
        return isRecord(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function rpc<T>(
  server: ShelledServer,
  method: string,
  params: Record<string, unknown>,
  timeoutMs: number,
): Promise<McpResult<T>> {
  const t0 = startedAt();
  const fail = (error: string): McpResult<T> => ({
    ok: false,
    server: server.id,
    error,
    elapsedMs: Date.now() - t0,
  });
  let res: Response;
  try {
    res = await serverFetch(server.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      timeoutMs,
    });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    return fail(timedOut ? `timeout after ${timeoutMs}ms` : `network: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!res.ok) return fail(`http ${res.status}`);
  const body = parseRpcBody(await res.text());
  if (!body) return fail("unparseable response");
  if (body.error) return fail(`rpc ${body.error.code ?? "?"}: ${body.error.message ?? "unknown error"}`);
  if (!isRecord(body.result)) return fail("missing result");
  return { ok: true, server: server.id, data: body.result as T, elapsedMs: Date.now() - t0 };
}

export function shelledServer(id: ShelledServerId): ShelledServer {
  const found = SHELLED_SERVERS.find((s) => s.id === id);
  if (!found) throw new Error(`unknown Shelled server: ${id}`);
  return found;
}

export async function listShelledTools(
  id: ShelledServerId,
  timeoutMs: number = FAST_TOOL_TIMEOUT_MS,
): Promise<McpResult<McpTool[]>> {
  const res = await rpc<{ tools?: unknown }>(shelledServer(id), "tools/list", {}, timeoutMs);
  if (!res.ok) return res;
  const tools = Array.isArray(res.data.tools)
    ? res.data.tools.filter(
        (t): t is McpTool => isRecord(t) && typeof t.name === "string",
      )
    : [];
  return { ...res, data: tools };
}

export async function callShelledTool(
  id: ShelledServerId,
  name: string,
  args: Record<string, unknown>,
  timeoutMs?: number,
): Promise<McpResult<McpToolCallResult>> {
  const server = shelledServer(id);
  const budget = timeoutMs ?? (server.tier === "heavy" ? HEAVY_TOOL_TIMEOUT_MS : FAST_TOOL_TIMEOUT_MS);
  return rpc<McpToolCallResult>(server, "tools/call", { name, arguments: args }, budget);
}

/** Fast tier only, parallel, hard overall deadline — safe on the chat request path. */
export async function callFastToolsParallel(
  calls: Array<{ server: ShelledServerId; tool: string; args: Record<string, unknown>}>,
  totalBudgetMs: number = FAST_TOTAL_BUDGET_MS,
): Promise<Array<McpResult<McpToolCallResult>>> {
  const clipped = calls.map((call) => {
    if (shelledServer(call.server).tier !== "fast") {
      return Promise.resolve<McpResult<McpToolCallResult>>({
        ok: false,
        server: call.server,
        error: "heavy server must not run on the chat path; use enqueueHeavyJob",
        elapsedMs: 0,
      });
    }
    return callShelledTool(call.server, call.tool, call.args, Math.min(FAST_TOOL_TIMEOUT_MS, totalBudgetMs));
  });
  return Promise.race([
    Promise.all(clipped),
    new Promise<Array<McpResult<McpToolCallResult>>>((resolve) =>
      setTimeout(
        () =>
          resolve(
            calls.map((call) => ({
              ok: false as const,
              server: call.server,
              error: `fast budget ${totalBudgetMs}ms exceeded`,
              elapsedMs: totalBudgetMs,
            })),
          ),
        totalBudgetMs,
      ),
    ),
  ]);
}

export type HeavyJobStatus = "queued" | "running" | "succeeded" | "failed";
export type HeavyJob = {
  id: string;
  server: ShelledServerId;
  tool: string;
  args: Record<string, unknown>;
  status: HeavyJobStatus;
  result?: McpResult<McpToolCallResult>;
  enqueuedAt: number;
};

const heavyJobs = new Map<string, HeavyJob>();
let jobSeq = 0;

/** Heavy tier (video/music): fire-and-forget background job, poll via getHeavyJob. Never blocks chat. */
export function enqueueHeavyJob(
  id: ShelledServerId,
  tool: string,
  args: Record<string, unknown>,
): { jobId: string; job: HeavyJob } {
  if (shelledServer(id).tier !== "heavy") {
    throw new Error(`${id} is fast tier; call callShelledTool directly`);
  }
  jobSeq += 1;
  const job: HeavyJob = {
    id: `heavy-${Date.now()}-${jobSeq}`,
    server: id,
    tool,
    args,
    status: "queued",
    enqueuedAt: Date.now(),
  };
  heavyJobs.set(job.id, job);
  job.status = "running";
  void callShelledTool(id, tool, args).then((result) => {
    job.result = result;
    job.status = result.ok ? "succeeded" : "failed";
  });
  return { jobId: job.id, job };
}

export function getHeavyJob(jobId: string): HeavyJob | null {
  return heavyJobs.get(jobId) ?? null;
}
