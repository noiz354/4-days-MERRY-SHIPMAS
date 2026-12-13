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
