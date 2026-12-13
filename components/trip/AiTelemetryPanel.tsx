"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Activity, CheckCircle2, Play, RefreshCw, Sparkles, XCircle } from "lucide-react";
import { api, type AgentEvalPayload, type AgentTelemetryPayload } from "@/lib/api";
import { useLang } from "@/lib/i18n";

export type AiTelemetryPanelProps = {
  open: boolean;
};

function Badge({ label, active }: { label: string; active: boolean }): ReactElement {
  return (
    <span
      className={
        active
          ? "inline-flex items-center gap-1 rounded-full bg-status-done/15 px-2 py-0.5 text-[11px] font-semibold text-status-done"
          : "inline-flex items-center gap-1 rounded-full bg-border-input/20 px-2 py-0.5 text-[11px] font-semibold text-ink-muted"
      }
    >
      <span aria-hidden className={active ? "size-1.5 rounded-full bg-status-done" : "size-1.5 rounded-full bg-ink-muted"} />
      {label}
    </span>
  );
}

/** Live AI Brain Telemetry & Self-Eval panel embedded inside the Jury Demo Drawer. */
export function AiTelemetryPanel({ open }: AiTelemetryPanelProps): ReactElement {
  const { lang } = useLang();
  const [data, setData] = useState<AgentTelemetryPayload | null>(null);
  const [evalRes, setEvalRes] = useState<AgentEvalPayload | null>(null);
  const [busy, setBusy] = useState<"refresh" | "eval" | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void api.getAgentTelemetry()
      .then((next) => { if (!cancelled) setData(next); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [open]);

  const handleRefresh = async (): Promise<void> => {
    setBusy("refresh");
    try {
      setData(await api.getAgentTelemetry());
    } catch {
      /* mock mode or offline */
    } finally {
      setBusy(null);
    }
  };

  const handleEval = async (): Promise<void> => {
    setBusy("eval");
    try {
      const res = await api.runAgentEval();
      setEvalRes(res);
      setData(await api.getAgentTelemetry());
    } catch {
      /* mock mode or offline */
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      aria-label={lang === "id" ? "Telemetri AI Live" : "Live AI Telemetry"}
      className="mt-3 rounded-[16px] border border-border-input/40 bg-bg-canvas/70 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <Sparkles aria-hidden className="size-4 text-brand-primary" strokeWidth={2.2} />
          <span>Live AI Stack &amp; Traces</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={busy !== null}
            aria-label={lang === "id" ? "Muat ulang telemetri" : "Refresh telemetry"}
            className="inline-flex size-8 items-center justify-center rounded-[10px] border border-border-input/40 text-ink active:translate-y-[1px]"
          >
            <RefreshCw aria-hidden className={busy === "refresh" ? "size-3.5 animate-spin" : "size-3.5"} />
          </button>
          <button
            type="button"
            onClick={() => void handleEval()}
            disabled={busy !== null}
            className="inline-flex h-8 items-center gap-1 rounded-[10px] bg-brand-primary px-2.5 text-[11px] font-semibold text-white active:translate-y-[1px] disabled:opacity-60"
          >
            <Play aria-hidden className="size-3" />
            {busy === "eval"
              ? (lang === "id" ? "Menguji..." : "Running...")
              : (lang === "id" ? "Uji AI Live" : "Run AI Eval")}
          </button>
        </div>
      </div>

      {data ? (
        <>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge label={`LLM: ${data.services.aiProvider}`} active={data.services.aiConfigured} />
            <Badge label="LightRAG" active={data.services.lightrag.reachable} />
            <Badge label="Phoenix" active={data.services.phoenix} />
            <Badge label={`TTS: ${data.services.neuralTts}`} active />
            <Badge label="TG 2-Way" active={data.services.telegram} />
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[11px]">
            <div className="rounded-[10px] bg-surface-card px-2 py-1.5">
              <div className="text-ink-muted">Live Runs</div>
              <div className="font-semibold tabular-nums text-ink">{data.stats.liveRuns}/{data.stats.totalRuns}</div>
            </div>
            <div className="rounded-[10px] bg-surface-card px-2 py-1.5">
              <div className="text-ink-muted">Avg Latency</div>
              <div className="font-semibold tabular-nums text-ink">{data.stats.avgLatencyMs} ms</div>
            </div>
            <div className="rounded-[10px] bg-surface-card px-2 py-1.5">
              <div className="text-ink-muted">Tokens</div>
              <div className="font-semibold tabular-nums text-ink">{data.stats.totalTokens}</div>
            </div>
          </div>

          {data.recent.length > 0 ? (
            <ul className="mt-2 flex max-h-28 flex-col gap-1 overflow-y-auto text-[11px]">
              {data.recent.slice(0, 5).map((tr) => (
                <li key={tr.id} className="flex items-center justify-between gap-2 rounded-[8px] bg-surface-card px-2 py-1">
                  <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-ink">
                    <Activity aria-hidden className="size-3 shrink-0 text-brand-primary" />
                    <span className="truncate">{tr.functionId}</span>
                    {tr.toolNames.length > 0 ? (
                      <span className="truncate text-[10px] text-ink-muted">[{tr.toolNames.join(",")}]</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-muted">
                    {tr.mode === "live" ? `${tr.latencyMs}ms · ${tr.totalTokens}t` : "fallback"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[11px] text-ink-muted">
              {lang === "id"
                ? "Belum ada trace AI di sesi ini. Tekan Uji AI Live atau pakai Voice/Vision/Brain-dump."
                : "No AI traces yet. Tap Run AI Eval or try Voice/Vision/Brain-dump."}
            </p>
          )}
        </>
      ) : null}

      {evalRes ? (
        <div className="mt-2 rounded-[10px] border border-border-input/30 bg-surface-card p-2 text-[11px]">
          <div className="flex items-center justify-between font-semibold text-ink">
            <span>AI Live Eval</span>
            <span className="tabular-nums">{evalRes.passed}/{evalRes.total} PASS</span>
          </div>
          <ul className="mt-1 flex flex-col gap-1">
            {evalRes.checks.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1 truncate text-ink">
                  {c.ok
                    ? <CheckCircle2 aria-hidden className="size-3.5 shrink-0 text-status-done" />
                    : <XCircle aria-hidden className="size-3.5 shrink-0 text-brand-accent" />}
                  <span className="truncate">{c.label}</span>
                </span>
                <span className="shrink-0 truncate text-[10px] text-ink-muted">{c.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
