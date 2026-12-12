"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { api, type ConnectFlags } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { vibrate } from "@/lib/haptics";
import { usePowerFeature } from "@/lib/power-features";
import type { Session } from "@/lib/session";
import { PanelHeader } from "./PanelHeader";
import { SettingRow } from "./SettingRow";
import { Switch } from "@/components/ui/switch";

const BluetoothPairButton = dynamic(
  () => import("@/components/hardware/BluetoothPairButton"),
  {
    ssr: false,
    loading: () => <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />,
  },
);

const BluetoothDeviceCard = dynamic(
  () => import("./BluetoothDeviceCard"),
  {
    ssr: false,
    loading: () => <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />,
  },
);

/** Panel 2 — Hardware Sync: Telegram/Mi Band via `PATCH /connect`, lazy BLE. */
export function BluetoothSyncPanel({
  session,
}: {
  session: Session | null;
}): ReactElement {
  const { t } = useLang();
  const webBluetooth = usePowerFeature("webBluetooth");
  const [flags, setFlags] = useState<ConnectFlags>({ telegram: false, miband: false });
  const [saving, setSaving] = useState<keyof ConnectFlags | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    void api
      .getTrip(session.tripId)
      .then((bundle) => {
        if (cancelled) return;
        setFlags({
          telegram: Boolean(bundle.trip.telegramConnected),
          miband: Boolean(bundle.trip.mibandEnabled),
        });
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const toggle = useCallback(
    async (key: keyof ConnectFlags, next: boolean) => {
      if (!session || saving) return;
      setSaving(key);
      setFlags((current) => ({ ...current, [key]: next }));
      try {
        const saved = await api.updateConnect(session.tripId, {
          [key]: next,
        } as Partial<ConnectFlags>);
        setFlags({ telegram: saved.telegram, miband: saved.miband });
      } catch {
        setFlags((current) => ({ ...current, [key]: !next }));
        toast.error(t("settingsConnectSaveFailed"), { duration: Infinity });
      } finally {
        setSaving(null);
      }
    },
    [session, saving, t],
  );

  const testVibrate = useCallback(() => {
    vibrate([250, 100, 250, 100, 400]);
    toast.success(t("settingsVibrated"));
  }, [t]);

  if (!session) {
    return (
      <Card aria-labelledby="settings-hardware-title">
        <PanelHeader id="settings-hardware-title" title={t("settingsHardwarePanel")} />
        <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
          {t("settingsNoTrip")}
        </p>
      </Card>
    );
  }

  return (
    <Card aria-labelledby="settings-hardware-title">
      <PanelHeader id="settings-hardware-title" title={t("settingsHardwarePanel")} />
      <div className="flex flex-col gap-3">
        {(["telegram", "miband"] as const).map((key) => (
          <SettingRow
            key={key}
            id={`hw-${key}`}
            title={t(key === "telegram" ? "telegramToggle" : "mibandToggle")}
            hint={t(key === "telegram" ? "telegramHint" : "mibandHint")}
            control={
              <span role="status" className="flex items-center gap-2">
                <StatusPill
                  online={flags[key]}
                  label={flags[key] ? "ON" : "OFF"}
                />
                <Switch
                  id={`hw-${key}-ctl`}
                  aria-label={t(key === "telegram" ? "telegramToggle" : "mibandToggle")}
                  aria-busy={saving === key || undefined}
                  checked={flags[key]}
                  disabled={saving !== null || loadError}
                  onCheckedChange={(next) => void toggle(key, next)}
                />
              </span>
            }
          />
        ))}
        <button
          type="button"
          onClick={testVibrate}
          className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[16px] bg-action-later px-4 text-[15px] font-semibold text-[#2D2D30] shadow-[0_6px_0_0_#C7C5BE] transition-[transform,box-shadow,background-color] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#C7C5BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {t("settingsTestVibrate")}
        </button>
        {webBluetooth ? (
          <>
            <BluetoothPairButton />
            <BluetoothDeviceCard />
          </>
        ) : (
          <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
            {t("bluetoothUnsupported")}
          </p>
        )}
      </div>
    </Card>
  );
}
