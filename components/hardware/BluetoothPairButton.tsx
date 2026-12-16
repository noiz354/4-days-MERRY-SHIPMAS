"use client";

import { useState } from "react";
import { Bluetooth, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { useMounted } from "@/lib/use-mounted";

/**
 * Adapted from `adopt/smarts-uz-js-next-pwa-serwist/.../web-bluetooth/page.tsx`.
 * Lazy-loaded by `/connect`; unsupported browsers get a quiet inline note.
 */
type BluetoothRequest = {
  requestDevice: (options: {
    acceptAllDevices: boolean;
    optionalServices?: string[];
  }) => Promise<{ id: string; name?: string }>;
};

function readBluetooth(): BluetoothRequest | null {
  if (typeof navigator === "undefined") return null;
  const value: unknown = (navigator as Navigator & { bluetooth?: unknown })
    .bluetooth;
  if (typeof value !== "object" || value === null) return null;
  if (!("requestDevice" in value)) return null;
  const request = value.requestDevice;
  if (typeof request !== "function") return null;
  // Bind: Web Bluetooth rejects a detached requestDevice ("Illegal invocation").
  return { requestDevice: request.bind(value) as BluetoothRequest["requestDevice"] };
}

export default function BluetoothPairButton() {
  const { t } = useLang();
  const mounted = useMounted();
  const [state, setState] = useState<"idle" | "pairing" | "paired">("idle");
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [error, setError] = useState(false);

  if (!mounted) {
    return <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />;
  }

  const bluetooth = readBluetooth();
  if (!bluetooth) {
    return (
      <p
        role="status"
        className="rounded-[16px] border border-border-input/30 bg-bg-canvas/70 px-3 py-2 text-[13px] leading-[1.5] text-ink-muted"
      >
        {t("bluetoothUnsupported")}
      </p>
    );
  }

  const pair = async () => {
    setState("pairing");
    setError(false);
    try {
      const device = await bluetooth.requestDevice({ acceptAllDevices: true });
      setDeviceName(device.name ?? t("bluetoothUnknownDevice"));
      setState("paired");
      navigator.vibrate?.(15);
    } catch (reason: unknown) {
      setState("idle");
      // A cancelled chooser is not an error worth shouting about.
      if (reason instanceof DOMException && reason.name === "NotFoundError") return;
      setError(true);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="secondary"
        size="compact"
        className="min-h-11 w-full"
        onClick={() => void pair()}
        disabled={state === "pairing"}
        aria-busy={state === "pairing" || undefined}
      >
        {state === "pairing" ? (
          <Loader2 aria-hidden className="size-4 animate-spin" strokeWidth={2.5} />
        ) : (
          <Bluetooth aria-hidden className="size-4" strokeWidth={2.5} />
        )}
        {state === "pairing" ? t("bluetoothPairing") : t("pairBluetooth")}
      </Button>
      {state === "paired" && deviceName ? (
        <p role="status" className="text-[13px] font-medium text-action-done">
          {t("bluetoothConnected", { name: deviceName })}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-[13px] text-alert-missing">
          {t("bluetoothError")}
        </p>
      ) : null}
    </div>
  );
}
