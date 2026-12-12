# david-randoll-push-notification-nextjs

**Niche:** Referensi kecil "web push notification yang benar-benar jalan di semua browser": mendaftarkan service worker, meminta izin, subscribe ke push service dengan VAPID, lalu mengirim notifikasi dari server Next.js. Nilai utamanya bukan fitur, tapi **penanganan quirk platform** (iOS butuh Home Screen install, Brave mematikan push secara default, subscription mati balas 410). Posisinya contoh/referensi satu halaman, bukan library.

**Stack:** Next.js App Router + TypeScript + React 19 · `web-push` (server, VAPID) · Service Worker `notification-sw.js` · komponen + context React untuk status izin.

**Entry point:** `src/app/layout.tsx` memasang `NotificationProvider` · `src/app/page.tsx` merender UI status · route server `src/app/api/web-push/send/route.ts:5` `POST`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `POST` | src/app/api/web-push/send/route.ts:5-26 | terima `{subscription,title,message}`, kirim, petakan error push service |
| `sendNotification` | src/notifications/NotificationSender.ts:18-... | bangun `PushPayload` (title, body, icon, url, badge) lalu `webpush.sendNotification` |
| `registerAndSubscribe` | src/notifications/NotificationPush.ts:36-65 | request izin → register SW → `pushManager.subscribe` |
| `isNotificationSupported` | src/notifications/NotificationPush.ts:3-... | cek `serviceWorker`+`PushManager`+`showNotification` |
| `getUnsupportedReason` | src/notifications/NotificationPush.ts:23-26 | bedakan `insecure-context` vs `unsupported-browser` |
| `isIosDevice` / `isStandalone` / `requiresHomeScreenInstall` | src/notifications/PlatformDetection.ts:15-... | deteksi iPadOS yang menyamar jadi Mac, dan tab vs PWA |
| `isPushServiceError` | src/notifications/BrowserDetection.ts:30 | klasifikasi error transport (mis. Brave) |
| `NotificationProvider` / `handleSubscribe` | src/notifications/useNotification.tsx:29-62 | satu sumber state izin/subscribe untuk semua komponen |

**Alur kerja singkat:**
1. Setelah mount (bukan saat render) provider menghitung `getUnsupportedReason()`, `requiresHomeScreenInstall()`, dan `isBraveBrowser()` (src/notifications/useNotification.tsx:66-74).
2. Bila notifikasi didukung dan izin sudah `granted`, `handleSubscribe()` dipanggil otomatis (useNotification.tsx:75-82).
3. `registerAndSubscribe` meminta izin **dulu**, baru mendaftarkan service worker — urutan ini wajib di Safari karena gesture klik berakhir bila ada `await` lain (src/notifications/NotificationPush.ts:39-54).
4. `pushManager.subscribe({userVisibleOnly:true, applicationServerKey: NEXT_PUBLIC_VAPID_PUBLIC_KEY})` menghasilkan `PushSubscription` (NotificationPush.ts:56-59).
5. Client mem-POST subscription ke `/api/web-push/send`; server memanggil `webpush.sendNotification` dengan payload JSON (NotificationSender.ts:18-23, route.ts:9).
6. Bila push service membalas 404/410, route mengembalikan **410 + pesan "subscribe again"** agar client membuang subscription basi (route.ts:13-20).

**Yang menarik / gotcha:**
- Komentar di kode adalah dokumentasi bug nyata: urutan izin-vs-register SW untuk Safari (NotificationPush.ts:39-42) dan deteksi iPad via `platform === "MacIntel" && maxTouchPoints > 1` (PlatformDetection.ts:17-19). Ini bagian yang paling mahal untuk ditemukan sendiri.
- Subscription **tidak dipersist** di mana pun: komentar eksplisit "for a production app you would save the subscription to the user" (useNotification.tsx:46-47). Server menerima subscription dari body request, jadi siapa pun bisa mengirim push ke subscription mana pun — jangan ditiru apa adanya.
- `sendNotification` dipanggil 2× per request (route.ts:9 di dalam try), dan `jsonify`-style error di jalur Photoshop tidak ada — di sini penanganannya justru rapi (410 vs 502).
- Nol test (`codegraph explore "test spec playwright"` → kosong), padahal logika platform-detection adalah kandidat unit test paling jelas.

**Relevansi untuk Family Travel Co-Pilot:** tiru. Notifikasi "waktunya berangkat / perubahan jadwal" butuh tepat pola ini: deteksi dukungan, izin sebelum await, dan penanganan 410 untuk membuang subscription mati.
