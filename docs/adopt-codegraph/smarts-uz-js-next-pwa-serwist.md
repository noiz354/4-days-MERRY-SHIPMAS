# smarts-uz-js-next-pwa-serwist

**Niche:** Demo/gallery kemampuan PWA di Next.js App Router memakai **Serwist** (penerus next-pwa). Tujuannya memamerkan fitur platform yang jarang dipakai: navigation preload, periodic background sync, background sync, share target, cache-on-demand, device motion, dan install prompt. Bukan library — ini contoh referensi bagi developer yang membangun PWA offline-first.

**Stack:** TypeScript + Next.js (App Router, `"use client"` komponen) + `serwist`/`@serwist/next/worker` + Tailwind + shadcn-style UI (`components/ui/*`) + `lucide-react`.

**Entry point:** `app/sw.ts:11-34` → instansiasi `Serwist` (precache `__SW_MANIFEST`, runtime cache `defaultCache`, fallback `/offline`). Di sisi UI: `app/layout.tsx` memasang `PWASetup`, `app/page.tsx` memasang `PWAInstallPrompt`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `serwist` | `app/sw.ts:11-32` | service worker utama; `skipWaiting`, `clientsClaim`, offline fallback |
| `importScripts` periodic | `app/sw.ts:21` | memuat `/periodic-sw.js` ke SW yang sama |
| `PWASetup` | `components/PWASetup.tsx:6` | registrasi/updater SW di layout |
| `PWAInstallPrompt` | `components/PWAInstallPrompt.tsx:7-24` | tangkap `beforeinstallprompt`, deteksi `display-mode: standalone` |
| `NavigationPreloadDemo` | `app/features/navigation-preload/components/NavigationPreloadDemo.tsx:20-83` | toggle `navigationPreload` + pantau `updatefound`/`statechange` |
| `syncContent` (periodicsync) | `public/periodic-sw.js:5-9` | handler `periodicsync` tag `content-sync` |
| `CacheApiExample` | `app/features/storage/components/CacheApiExample.tsx:135-181` | pakai Cache API manual (`caches.open("articles-cache")`) |

**Alur kerja singkat:**
1. Build Next memakai `@serwist/next` → inject `__SW_MANIFEST` ke `app/sw.ts`.
2. `Serwist` (`sw.ts:11`) precache aset; request dokumen offline diarahkan ke `/offline` (`sw.ts:22-31`).
3. `periodic-sw.js` didaftarkan lewat `importScripts` (`sw.ts:21`) → event `periodicsync` memanggil `syncContent()`.
4. Setiap fitur punya halaman sendiri di `app/features/<fitur>/page.tsx` + komponen demo client.
5. `PWAInstallPrompt` menyimpan event install dan menampilkan tombol; `PWANavigation`/`PWASetup` menangani update SW.

**Yang menarik / gotcha:**
- **Tidak ada satu test pun** di seluruh jalur SW/komponen ("no tests found within 3 caller hops" pada setiap simbol) — semua klaim perilaku bergantung pada browser manual.
- `NavigationPreloadDemo` memakai `console.log` debug dengan helper `debug()` (`:16-18`) dan `useState<any>` untuk prompt (`PWAInstallPrompt.tsx:8`) — kualitas demo, bukan produksi.
- Fitur platform bergantung browser (periodic sync hanya Chromium, butuh PWA ter-install + engagement); tidak ada feature-detect/fallback UI terpusat.
- Cache API dipakai manual paralel dengan runtime caching Serwist (`CacheApiExample.tsx:169`) → dua sumber kebenaran cache.

**Relevansi untuk Family Travel Co-Pilot:** Tiru `app/sw.ts` (fallback `/offline`, `importScripts` modular) dan pola halaman-per-fitur untuk offline itinerary; abaikan demo periodic-sync/device-motion yang tidak portabel.
