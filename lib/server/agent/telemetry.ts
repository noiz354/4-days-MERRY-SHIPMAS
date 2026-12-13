// SOURCE: written new — lightweight in-memory ring buffer for live AI agent telemetry in Demo Drawer.

export type AgentTraceEntry = {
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

export type AgentTelemetrySummary = {
  totalRuns: number;
  liveRuns: number;
  fallbackRuns: number;
  avgLatencyMs: number;
  totalTokens: number;
  recent: AgentTraceEntry[];
};

const MAX_TRACES = 30;

type TraceStore = {
  __agentTraces?: AgentTraceEntry[];
  __agentTraceSeq?: number;
};

function store(): AgentTraceEntry[] {
  const g = globalThis as TraceStore;
  if (!g.__agentTraces) g.__agentTraces = [];
  return g.__agentTraces;
}

function nextId(): string {
  const g = globalThis as TraceStore;
  g.__agentTraceSeq = (g.__agentTraceSeq ?? 0) + 1;
  return `tr_${Date.now().toString(36)}_${g.__agentTraceSeq}`;
}

export function recordAgentTrace(
  entry: Omit<AgentTraceEntry, "id" | "at"> & { at?: string },
): AgentTraceEntry {
  const full: AgentTraceEntry = {
    ...entry,
    id: nextId(),
    at: entry.at ?? new Date().toISOString(),
  };
  const list = store();
  list.unshift(full);
  if (list.length > MAX_TRACES) list.length = MAX_TRACES;
  return full;
}

export function recordFallbackTrace(
  functionId: string,
  note: string,
  latencyMs = 0,
): AgentTraceEntry {
  return recordAgentTrace({
    functionId,
    provider: "deterministic",
    mode: "fallback",
    latencyMs,
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    toolNames: [],
    finishReason: "fallback",
    hasMedia: false,
    ok: true,
    note,
  });
}

export function getAgentTelemetrySummary(limit = 12): AgentTelemetrySummary {
  const list = store();
  const totalRuns = list.length;
  let liveRuns = 0;
  let fallbackRuns = 0;
  let latencySum = 0;
  let totalTokens = 0;
  for (const item of list) {
    if (item.mode === "live") {
      liveRuns += 1;
      latencySum += item.latencyMs;
    } else {
      fallbackRuns += 1;
    }
    totalTokens += item.totalTokens;
  }
  const avgLatencyMs = liveRuns > 0 ? Math.round(latencySum / liveRuns) : 0;
  return {
    totalRuns,
    liveRuns,
    fallbackRuns,
    avgLatencyMs,
    totalTokens,
    recent: list.slice(0, Math.max(1, limit)),
  };
}

export function resetAgentTracesForTests(): void {
  const g = globalThis as TraceStore;
  g.__agentTraces = [];
  g.__agentTraceSeq = 0;
}
