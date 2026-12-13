"use client";

import { useState } from "react";
import { BellRing, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { useMounted } from "@/lib/use-mounted";

/**
 * Adapted from `adopt/david-randoll-push-notification-nextjs/.../
 * NotificationSubscriptionStatus.tsx` + `UnsupportedNotificationMessage.tsx`.
 * Permission → service worker → `POST /api/push/subscribe` (never throws).
 */
type PushSupport = "supported" | "unsupported" | "insecure";

function readSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  if (!window.isSecureContext) return "insecure";
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "unsupported";
  }
  return "supported";
}

export default function PushSubscribeControl() {
  const { t } = useLang();
  const mounted = useMounted();
  const [state, setState] = useState<"idle" | "busy" | "subscribed">("idle");

  if (!mounted) {
    return <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />;
  }

  const support = readSupport();
  if (support !== "supported") {
    return (
      <p
        role="status"
        className="rounded-[16px] border border-border-input/30 bg-bg-canvas/70 px-3 py-2 text-[13px] leading-[1.5] text-ink-muted"
      >
        {support === "insecure" ? t("pushInsecure") : t("pushUnsupported")}
      </p>
    );
  }

  const enable = async () => {
    setState("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState("idle");
        toast.error(t("pushDenied"), { duration: Infinity });
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      const applicationServerKey = vapidKey
        ? Uint8Array.from(atob(vapidKey.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(vapidKey.length / 4) * 4, "=")), (c) => c.charCodeAt(0))
        : undefined;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        ...(applicationServerKey ? { applicationServerKey } : {}),
      });
      const json = subscription.toJSON();
      if (!json.endpoint) throw new Error("Push subscription has no endpoint.");
      await api.subscribePush({ endpoint: json.endpoint, keys: json.keys });
      setState("subscribed");
      toast.success(t("pushEnabledText"));
    } catch {
      setState("idle");
      toast.error(t("pushError"), { duration: Infinity });
    }
  };

  if (state === "subscribed") {
    return (
      <p
        role="status"
        className="flex min-h-11 items-center gap-2 rounded-[16px] border border-action-done/30 bg-action-done/10 px-3 text-[13px] font-medium text-action-done"
      >
        <Check aria-hidden className="size-4" strokeWidth={2.5} />
        {t("pushEnabledText")}
      </p>
    );
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="compact"
      className="min-h-11 w-full"
      onClick={() => void enable()}
      disabled={state === "busy"}
      aria-busy={state === "busy" || undefined}
    >
      {state === "busy" ? (
        <Loader2 aria-hidden className="size-4 animate-spin" strokeWidth={2.5} />
      ) : (
        <BellRing aria-hidden className="size-4" strokeWidth={2.5} />
      )}
      {t("enablePush")}
    </Button>
  );
}
