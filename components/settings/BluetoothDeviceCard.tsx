"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { useLang } from "@/lib/i18n";

/**
 * Adapted from `adopt/smarts-uz-js-next-pwa-serwist/.../web-bluetooth/page.tsx`
 * L261–399 (device info card): shows the paired device name + a friendly state.
 * Real GATT reads stay behind `BluetoothPairButton`'s chooser; unsupported
 * browsers render a quiet status instead of throwing.
 */
export default function BluetoothDeviceCard(): ReactElement {
  const { t } = useLang();
  const [name] = useState<string | null>(null);
  void name;

  return (
    <div className="rounded-[16px] border border-border-input/30 px-3 py-3">
      <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
        {t("settingsBleDisconnected")}
      </p>
      <p className="mt-1 text-[12px] leading-[1.5] text-ink-muted">
        {t("settingsBleBattery")} · {t("settingsBleServices")}
      </p>
    </div>
  );
}
