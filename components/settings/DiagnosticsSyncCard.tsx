"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { toast } from "sonner";
import { StatusPill } from "@/components/ui/status-pill";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/lib/i18n";
import { flushQueue, readQueue, type QueuedAction } from "@/lib/offline-queue";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useMounted } from "@/lib/use-mounted";
import { useWakeLock } from "@/lib/use-wake-lock";

type NetInfo = {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
};

function readNetInfo(): NetInfo | null {
  if (typeof navigator === "undefined") return null;
  const conn = (navigator as Navigator & { connection?: NetInfo }).connection;
  return conn ?? null;
}

function wakeSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  return "wakeLock" in navigator;
}

/** Panel 4b — Wake Lock, network quality, offline queue, new-version banner. */
export function DiagnosticsSyncCard(): ReactElement {
  const { t } = useLang();
  const online = useOnlineStatus();
  const [wakeOn, setWakeOn] = useState(false);
  const [queue, setQueue] = useState<QueuedAction[]>(() => (typeof window === "undefined" ? [] : readQueue()));
  const [syncing, setSyncing] = useState(false);
  const [net, setNet] = useState<NetInfo | null>(null);
  const [newVersion, setNewVersion] = useState(false);

  useWakeLock(wakeOn);
  const mounted = useMounted();
  const wakeOk = mounted && wakeSupported();

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: EventTarget }).connection;
    if (!conn) return;
    const onChange = () => setNet(readNetInfo());
    onChange();
    conn.addEventListener?.("change", onChange);
    return () => conn.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const onWaiting = () => setNewVersion(true);
    document.addEventListener("sw-waiting", onWaiting);
    return () => document.removeEventListener("sw-waiting", onWaiting);
  }, []);

  const syncNow = async () => {
    setSyncing(true);
    try {
      const sent = await flushQueue();
      setQueue(readQueue());
      toast.success(t("settingsQueueSynced", { n: String(sent) }));
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3 py-2">
        <div className="min-w-0 flex-1">
          <label id="wake-label" htmlFor="wake-ctl" className="text-[15px] font-medium leading-[1.3]">
            {wakeOk ? (wakeOn ? t("settingsWakeOn") : t("settingsWakeOff")) : t("settingsWakeUnsupported")}
          </label>
          <p className="text-[13px] leading-[1.4] text-ink-muted">
            <StatusPill online={wakeOn} label={wakeOn ? t("settingsWakeOn") : t("settingsWakeOff")} waiting={!wakeOk} />
          </p>
        </div>
        <Switch
          id="wake-ctl"
          aria-labelledby="wake-label"
          checked={wakeOn}
          disabled={!wakeOk}
          onCheckedChange={setWakeOn}
        />
      </div>

      <dl className="flex flex-col gap-1 rounded-[16px] border border-border-input/30 px-3 py-3 text-[13px] leading-[1.5]">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">{t("offline")}</dt>
          <dd className="font-semibold tabular-nums">{online ? t("mapStatusOnline") : t("mapStatusOffline")}</dd>
        </div>
        {net ? (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">{t("settingsNetType")}</dt>
              <dd className="font-medium uppercase tabular-nums">{net.effectiveType ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">{t("settingsNetDownlink")}</dt>
              <dd className="font-medium tabular-nums">{net.downlink ?? "—"} Mbps</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">{t("settingsNetRtt")}</dt>
              <dd className="font-medium tabular-nums">{net.rtt ?? "—"} ms</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted">{t("settingsNetSaveData")}</dt>
              <dd className="font-medium tabular-nums">{net.saveData ? "ON" : "OFF"}</dd>
            </div>
          </>
        ) : (
          <p role="status" className="text-ink-muted">{t("settingsNetLimited")}</p>
        )}
      </dl>

      <div className="rounded-[16px] border border-border-input/30 px-3 py-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <p className="text-[15px] font-medium leading-[1.3]">
            {t("settingsQueueTitle")} · <span className="tabular-nums">{queue.length}</span>
          </p>
          <button
            type="button"
            disabled={!online || syncing || queue.length === 0}
            onClick={() => void syncNow()}
            aria-busy={syncing || undefined}
            className="inline-flex min-h-11 items-center justify-center rounded-[16px] bg-action-later px-3 text-[13px] font-semibold text-[#2D2D30] shadow-[0_4px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill disabled:opacity-60"
          >
            {t("settingsQueueSync")}
          </button>
        </div>
        {queue.length === 0 ? (
          <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
            {t("settingsQueueEmpty")}
          </p>
        ) : (
          <ul className="mt-1 space-y-1 text-[13px] leading-[1.5] text-ink-muted">
            {queue.map((action) => (
              <li key={action.clientActionId} className="tabular-nums">
                {action.action} · {action.itemId.slice(0, 8)}…
              </li>
            ))}
          </ul>
        )}
      </div>

      {newVersion ? (
        <div
          role="status"
          className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-accent-voice/25 bg-accent-voice-soft px-3 py-2"
        >
          <p className="text-[13px] font-medium leading-[1.5] text-[#9A3412]">
            {t("settingsNewVersion")}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[16px] bg-white px-3 text-[13px] font-bold text-[#9A3412] shadow-[0_4px_0_0_#C2410C] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
          >
            {t("settingsRefresh")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
