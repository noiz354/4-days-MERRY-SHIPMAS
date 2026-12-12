# web-push-libs-web-push

**Niche:** Library Node.js untuk mengirim **Web Push** ke browser/service worker: membungkus enkripsi payload (RFC 8291 `aes128gcm`), autentikasi VAPID (RFC 8292), dan POST ke push service (FCM/Mozilla/Apple). Target: backend yang perlu mengirim notifikasi push ke PWA tanpa SDK vendor. Posisinya: dependensi library murni (bukan app), dipakai sisi server.

**Stack:** JavaScript ESM (Node `>=16`), `node:crypto` (ECDH prime256v1), `http_ece` untuk enkripsi, `jws` untuk JWT VAPID, `asn1.js` untuk konversi EC key ke PEM, `https` bawaan; test pakai `mocha`/`chai`.

**Entry point:** `src/index.js:1-13` → export `sendNotification`, `generateRequestDetails`, `setVapidDetails`, `setGCMAPIKey`, `encrypt`, `getVapidHeaders`, `generateVAPIDKeys`, `WebPushError`, `supportedContentEncodings`. CLI: `src/cli.js:43,61`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `webPush` (singleton) + binding export | `src/index.js:8-13` | facade; state GCM/VAPID disimpan di instance |
| `generateRequestDetails` | `src/web-push-lib.js:80-111` | validasi subscription, tentukan encoding default `AES_128_GCM`, TTL, urgency |
| `setVapidDetails` / `setGCMAPIKey` | `src/web-push-lib.js:48-63` / `:23-36` | set kredensial global; `null` untuk reset |
| `sendNotification` | `src/web-push-lib.js:333-396` | POST via `https.request` (`:363`); non-2xx → `WebPushError` (`:371-382`) |
| `encrypt` | `src/encryption-helper.js:4-58` | validasi `p256dh` 65 byte & `auth` ≥16 byte, ECDH + salt 16 byte |
| `getVapidHeaders` | `src/vapid-helper.js` | bangun header `Authorization: vapid t=...,k=...` (JWT ES256) |
| `generateVAPIDKeys` | `src/vapid-helper.js:38-64` | buat pasangan key base64url, dengan padding manual |
| `WebPushError` | `src/web-push-error.js:1-5` | error membawa `statusCode`, `headers`, `body`, `endpoint` |

**Alur kerja singkat:**
1. Server set kredensial sekali: `setVapidDetails(subject, publicKey, privateKey)` (`web-push-lib.js:48`).
2. `sendNotification(subscription, payload, options)` (`:333`) → `generateRequestDetails` (`:80`).
3. Payload divalidasi & dienkripsi `encrypt` (`encryption-helper.js:4`) dengan `auth`+`p256dh` dari subscription.
4. Header VAPID dibuat `getVapidHeaders`; TTL/urgency/topic dipilih dari `supportedContentEncodings` dan `supportedUrgency` (`web-push-lib.js:106-107`).
5. `https.request` (`:363`) mengirim; respons 2xx resolve, selain itu `reject(new WebPushError(...))` (`:371-382`).

**Yang menarik / gotcha:**
- **State global per proses**: `gcmAPIKey`/`vapidDetails` adalah variabel modul (`web-push-lib.js:102-103` menyalinnya per request) — satu proses tidak bisa melayani banyak akun VAPID sekaligus dengan mudah.
- Ada perbaikan padding key eksplisit dengan komentar bug historis (#295, `vapid-helper.js:45-58`) — detail kripto yang mudah terlewat.
- Error non-2xx **selalu** jadi `WebPushError` berisi body mentah (`:372-382`); pemanggil harus memetakan 404/410 (subscription mati) sendiri — tidak ada helper cleanup.
- Masa berlaku JWT VAPID dibatasi 24 jam (`vapid-helper.js:14-15`, default 12 jam) sesuai spec; melebihi → error validasi.
- Test nyata ada (`test/testSendNotification.js`, `test/test-vapid-helper.js`, `test/testBrowsers.js`) — termasuk jalur CLI.

**Relevansi untuk Family Travel Co-Pilot:** Adopsi langsung sebagai dependensi untuk push pengingat itinerary; bungkus dengan lapisan pemetaan 404/410 → hapus subscription, dan jangan pakai state global bila multi-tenant.
