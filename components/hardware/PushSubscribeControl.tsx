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

/** A pending subscribe must fail visibly instead of spinning forever. */
const PUSH_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("push-timeout")), ms),
    ),
  ]);
}

/**
 * Nothing registers the Serwist SW globally, so `serviceWorker.ready` stays
 * pending forever on a fresh profile — register it explicitly first.
 * Scope defaults to the SW script's directory, which keeps `/trippack`
 * correct under the prefix-stripping Caddy mount.
 */
async function ensureRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration();
  if (existing) return existing;
  const swUrl = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/sw.js`;
  return navigator.serviceWorker.register(swUrl);
}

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

  // Already blocked in site settings: requestPermission() can never re-ask,
  // so asking just re-shows the same dead-end toast on every click.
  const permissionDenied = Notification.permission === "denied";

  const enable = async () => {
    setState("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState("idle");
        toast.error(
          permission === "denied" ? t("pushDenied") : t("pushError"),
          { id: "push-permission", duration: 6000 },
        );
        return;
      }
      const registration = await withTimeout(
        ensureRegistration(),
        PUSH_TIMEOUT_MS,
      );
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
      await withTimeout(
        api.subscribePush({ endpoint: json.endpoint, keys: json.keys }),
        PUSH_TIMEOUT_MS,
      );
      setState("subscribed");
      toast.success(t("pushEnabledText"));
    } catch {
      setState("idle");
      toast.error(t("pushError"), { id: "push-permission", duration: 6000 });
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

  if (permissionDenied) {
    return (
      <p
        role="status"
        className="rounded-[16px] border border-border-input/30 bg-bg-canvas/70 px-3 py-2 text-[13px] leading-[1.5] text-ink-muted"
      >
        {t("pushDenied")}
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
