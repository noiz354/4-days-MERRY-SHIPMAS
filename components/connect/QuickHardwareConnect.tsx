"use client";

import dynamic from "next/dynamic";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { ConnectFlags, ConnectToggle } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { usePowerFeature } from "@/lib/power-features";

const BluetoothPairButton = dynamic(
  () => import("@/components/hardware/BluetoothPairButton"),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />
    ),
  },
);

const PushSubscribeControl = dynamic(
  () => import("@/components/hardware/PushSubscribeControl"),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />
    ),
  },
);

/** Optional sync rails; every switch is ADULT-only and saves through `lib/api.ts`. */
export function QuickHardwareConnect({
  flags,
  saving,
  offline,
  onToggle,
}: {
  flags: ConnectFlags;
  saving: ConnectToggle | null;
  offline: boolean;
  onToggle: (key: ConnectToggle, next: boolean) => void;
}) {
  const { t } = useLang();
  const webPush = usePowerFeature("webPush");
  const webBluetooth = usePowerFeature("webBluetooth");

  return (
    <Card aria-labelledby="hardware-title">
      <CardHeader>
        <div>
          <CardTitle id="hardware-title">{t("hardwareTitle")}</CardTitle>
          <CardDescription>{t("hardwareSubtitle")}</CardDescription>
        </div>
      </CardHeader>

      <div className="flex flex-col gap-3">
        {(["telegram", "miband"] as const).map((key) => (
          <div
            key={key}
            className="flex min-h-14 items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3"
          >
            <div className="min-w-0">
              <p className="text-[15px] font-medium leading-[1.3]">
                {key === "telegram" ? t("telegramToggle") : t("mibandToggle")}
              </p>
              <p className="text-[13px] leading-[1.4] text-ink-muted">
                {key === "telegram" ? t("telegramHint") : t("mibandHint")}
              </p>
            </div>
            <Switch
              checked={flags[key]}
              onCheckedChange={(next) => onToggle(key, next)}
              disabled={offline || saving !== null}
              aria-busy={saving === key || undefined}
              aria-label={key === "telegram" ? t("telegramToggle") : t("mibandToggle")}
            />
          </div>
        ))}

        {offline ? (
          <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
            {t("offlineToggleNote")}
          </p>
        ) : null}

        {webPush ? <PushSubscribeControl /> : null}
        {webBluetooth ? <BluetoothPairButton /> : null}
      </div>
    </Card>
  );
}
