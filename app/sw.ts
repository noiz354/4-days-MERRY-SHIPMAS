// SOURCE: adapted from adopt/smarts-uz-js-next-pwa-serwist/app/sw.ts (MIT); heavy assets CacheFirst per B4-02.
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { CacheFirst, Serwist } from "serwist";
import { defaultCache } from "@serwist/next/worker";

// Adopted from adopt/smarts-uz-js-next-pwa-serwist/app/sw.ts, trimmed to the
// shell this app needs: offline Screen fallback, no extra importScripts.
declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { cleanupOutdatedCaches: true },
  // B4-02: heavy lazy assets (/models/**, ort*.mjs, *.wasm) excluded from precache
  // in next.config.ts; cache on first use instead.
  runtimeCaching: [
    {
      matcher: /\/(models)\//,
      handler: new CacheFirst({ cacheName: "heavy-assets" }),
    },
    ...defaultCache,
  ],
  skipWaiting: true,
  clientsClaim: true,
  disableDevLogs: true,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();

// Web Push display: without this handler a push wakes the SW but shows nothing.
// Payload (relay + direct): {title, body, tripId?} — see lib/server/integrations/web-push.ts.
self.addEventListener("push", (event) => {
  let data: { title?: string; body?: string; tripId?: string } = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data?.text() };
  }
  const title = data.title ?? "Family Travel Co-Pilot";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body ?? "",
      icon: "/icon.svg",
      tag: data.tripId,
      data: { tripId: data.tripId, url: data.tripId ? `/trip/${data.tripId}` : "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data as { url?: string } | undefined)?.url ?? "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(url) && "focus" in client) return client.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
