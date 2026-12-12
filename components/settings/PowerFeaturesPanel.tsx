"use client";

import type { ReactElement } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/lib/i18n";
import {
  POWER_FEATURES,
  setAllPowerFeatures,
  setPowerFeature,
  usePowerFeatures,
  type PowerFeatureKey,
} from "@/lib/power-features";
import type { Lang } from "@/lib/i18n";
import { PanelHeader } from "./PanelHeader";

/** Panel 3 — the 6 ADR-0002 Power Feature toggles (default ON, `pb.powerFeatures`). */
type PfCopy = { label: Record<Lang, string>; hint: Record<Lang, string> };

const PF_COPY: Record<PowerFeatureKey, PfCopy> = {
  onDeviceYolo: {
    label: { en: "On-Device YOLO Vision", id: "YOLO Vision di Perangkat" },
    hint: {
      en: "Heavy — on-device object detection. May slow low-end phones.",
      id: "Berat — deteksi objek di perangkat. Bisa melambatkan HP rendah.",
    },
  },
  webar3d: {
    label: { en: "WebAR 3D Spatial Overlay", id: "Overlay WebAR 3D" },
    hint: {
      en: "Camera overlay. Needs a supported AR browser.",
      id: "Overlay kamera. Butuh browser AR yang didukung.",
    },
  },
  webPush: {
    label: { en: "Web Push & ntfy Alerts", id: "Notifikasi Web Push & ntfy" },
    hint: {
      en: "Background phone notifications; needs install/permission.",
      id: "Notifikasi latar HP; butuh install/izin.",
    },
  },
  webBluetooth: {
    label: { en: "Web Bluetooth Sync", id: "Sinkronisasi Web Bluetooth" },
    hint: {
      en: "Pairs nearby BLE devices; not on every desktop.",
      id: "Pair perangkat BLE terdekat; tidak di semua desktop.",
    },
  },
  localWhisper: {
    label: { en: "Local Browser Whisper STT", id: "Whisper Lokal di Browser" },
    hint: {
      en: "Heavy model download on first use.",
      id: "Unduhan model berat pada penggunaan pertama.",
    },
  },
  shaderAmbience: {
    label: { en: "WebGL2 Shader Ambience", id: "Latar Shader WebGL2" },
    hint: {
      en: "Animated background; disabling helps battery life.",
      id: "Latar animasi; dimatikan menghemat baterai.",
    },
  },
};

export function PowerFeaturesPanel(): ReactElement {
  const { lang, t } = useLang();
  const [features] = usePowerFeatures();
  const anyOn = POWER_FEATURES.some((key) => features[key]);

  return (
    <Card aria-labelledby="settings-power-title">
      <PanelHeader id="settings-power-title" title={t("settingsPowerPanel")} />
      <div className="flex flex-col gap-3">
        {POWER_FEATURES.map((key) => {
          const copy = PF_COPY[key];
          const labelId = `pf-${key}-label`;
          return (
            <div
              key={key}
              role="row"
              className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3 py-2"
            >
              <div className="min-w-0">
                <label
                  id={labelId}
                  htmlFor={`${labelId}-ctl`}
                  className="text-[15px] font-medium leading-[1.3]"
                >
                  {copy.label[lang]}
                </label>
                <p className="text-[13px] leading-[1.4] text-ink-muted">{copy.hint[lang]}</p>
              </div>
              <Switch
                id={`${labelId}-ctl`}
                aria-label={copy.label[lang]}
                aria-labelledby={labelId}
                checked={features[key]}
                onCheckedChange={(next) => setPowerFeature(key, next)}
              />
            </div>
          );
        })}
        <Button
          type="button"
          variant="secondary"
          size="action"
          className="min-h-[52px] w-full"
          disabled={!anyOn}
          onClick={() => {
            setAllPowerFeatures(false);
            toast.success(t("settingsLightModeDone"));
          }}
        >
          {t("settingsLightMode")}
        </Button>
      </div>
    </Card>
  );
}
