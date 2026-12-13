# 13 — Pengaturan, Hardware Sync, Platform & Power Features (`/settings`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5, `docs/SPEC.md` §4 P1 butir 10, `docs/DESIGN-SYSTEM.md` §5 butir 6, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** kendali pusat khusus **Member** `ADULT` (`KID` dialihkan ke `/kid`, Artboard 11) yang menyatukan 5 panel bergrup:
1. **Alarm ADHD & Eskalasi:** sakelar **Alert Level** 3 ADHD Alarm, tombol **`Test Alarm`** (Level 1/2/3 via Web Audio + `POST /alerts/trigger`), tombol `Mute`, jadwal `T-45m / T-15m / T-5m`, dan Respons Suara AI (TTS).
2. **Hardware Sync (Telegram, Mi Band & Web Bluetooth):** sakelar Telegram & Mi Band (`PATCH /connect`), tombol `Test Getar Sekarang`, serta **Web Bluetooth (`webBluetooth`)** pairing + kartu info perangkat (baterai, servis, karakteristik).
3. **Power Features (6 Toggle — ADR-0002, bawaan `ON`):** sakelar `ON / OFF` terpisah untuk `onDeviceYolo`, `webar3d`, `webPush`, `webBluetooth`, `localWhisper`, dan `shaderAmbience` — dengan keterangan dampak performa & tombol "Matikan Semua Fitur Berat (Mode Ringan)".
4. **Platform PWA, Push & Diagnostik Koneksi:** tombol **Install PWA** + status terpasang + **Panduan Add to Home Screen iOS**, langganan **Web Push (VAPID / ntfy)** + alert permission diminta/ditolak/install-dulu + **Panduan Brave** + browser tidak didukung + kontrol **App Badge**, kartu status **Screen Wake Lock**, **Detail Kualitas Jaringan** (tipe, downlink, RTT, data saver), **Viewer Antrean Offline + tombol Sync Manual**, dan banner versi baru tersedia.
5. **Bahasa & Sesi Trip:** toggle bahasa `EN / ID` (`pb.lang`) dan tombol **`Keluar Trip`** (satu-satunya tempat keluar **Trip** aktif, membersihkan token sesi lalu kembali ke `/`).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/settings/page.tsx` | Server Component tipis yang me-render `<SettingsScreen />` |
| `components/settings/SettingsScreen.tsx` | 5 panel bergrup bergaya taktil + guard `ADULT` |
| `components/settings/PowerFeaturesPanel.tsx` | 6 toggle **Power Feature** terhubung ke `lib/power-features.ts` + tombol Mode Ringan |
| `components/settings/PlatformPwaPanel.tsx` | PWA Install + panduan iOS, Web Push + panduan Brave + App Badge, Wake Lock card, NetworkInfo, Offline Sync Queue viewer, New Version banner |
| `components/settings/BluetoothSyncPanel.tsx` | pairing BLE + kartu info perangkat (baterai/servis) dari `smarts-uz` |
| `components/settings/AlarmHardwarePanel.tsx` | toggle Telegram/Mi Band, `Test Alarm` Level 1/2/3, `Test Getar`, jadwal eskalasi, TTS, Bahasa, `Keluar Trip` |

Endpoint di **Screen** ini: `GET /api/trips/:tripId`, `PATCH /api/trips/:tripId/connect`, `POST /api/push/subscribe`, `POST /api/trips/:tripId/alerts/trigger` — semuanya lewat `lib/api.ts`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `32px` + `env(safe-area-inset-bottom)`. Setiap panel berupa kartu `--surface-card` radius `24px`, padding `20px`, jarak antar panel `16px`, dan setiap baris toggle memiliki tinggi sentuh ≥ `52px` (`label` + deskripsi 1 baris + kontrol switch/tombol).

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Sesi `ADULT` aktif | Seluruh 5 panel tampil; ke-6 **Power Feature** default `ON`; kartu diagnostik menampilkan data browser nyata | Ubah toggle, uji alarm, pairing BLE, subscribe push, atau keluar **Trip** |
| Loading | Menyimpan `PATCH /connect` atau `POST /push/subscribe` | Switch/tombol terkait `aria-busy="true"` | Panel lain tetap interaktif |
| Error / Unsupported | Browser tidak mendukung Web Bluetooth / Web Push / Wake Lock / `navigator.connection` | Kartu terkait menampilkan panduan/status ramah (`UnsupportedNotificationMessage`, `BraveGoogleServicesGuide`, `IosInstallGuide`) tanpa error console | Fitur lain tetap berjalan penuh |
| Offline | `navigator.onLine === false` | Banner offline + `NetworkInfo` menampilkan status offline + `OfflineSyncQueue` menampilkan daftar aksi pending & tombol `Sync Sekarang` saat online; 6 toggle **Power Feature**, bahasa, dan `Test Alarm` Web Audio tetap berjalan lokal | Tidak ada crash saat offline |
| Empty | Tidak ada **Trip** aktif (dibuka langsung) | Panel **Power Features**, Bahasa, dan Platform PWA tetap bisa diatur; bagian Telegram/Mi Band & `Keluar Trip` menampilkan info "Belum ada trip aktif" | Kembali ke `/` |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Settings & Hardware` | `Pengaturan & Perangkat` |
| Panel 1–5 | `ADHD Alarm & Escalation` · `Hardware Sync` · `Power Features` · `PWA, Push & Network` · `Language & Trip` | `Alarm ADHD & Eskalasi` · `Sinkronisasi Perangkat` · `Fitur Lanjutan (Power Features)` · `PWA, Push & Jaringan` · `Bahasa & Perjalanan` |
| Tombol Test Alarm | `Test Level 3 Alarm` | `Uji Alarm Level 3` |
| Tombol Mode Ringan | `Turn off all heavy features` | `Matikan semua fitur berat` |
| Label 6 Power Features | `On-Device YOLO Vision` · `WebAR 3D Spatial Overlay` · `Web Push & ntfy Alerts` · `Web Bluetooth Sync` · `Local Browser Whisper STT` · `WebGL2 Shader Ambience` | `YOLO Vision di Perangkat` · `Overlay WebAR 3D` · `Notifikasi Web Push & ntfy` · `Sinkronisasi Web Bluetooth` · `Whisper Lokal di Browser` · `Latar Shader WebGL2` |
| Tombol Keluar Trip | `Leave current trip` | `Keluar dari perjalanan ini` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Switch`, `Button`, `Card`) **bebas dipilih coding agent** (ADR-0003). Seluruh kontrol platform, notifikasi, BLE, wake lock, dan diagnostik berasal dari `adopt/*` (termasuk `smarts-uz` & `ntfy` sesuai ADR-0001):

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Panel settings bergrup, baris toggle, alert permission & versi baru | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L70-L99`, `#L342-L364`, `Navigation.jsx#L384-L423`, `#L452-L466` | Adaptasi dari MUI ke Tailwind 4 + 12 token `STACK-CONTRACT.md` §3 |
| Status koneksi dot/badge | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L62` | Indikator online/terhubung untuk Telegram, Mi Band, BLE, Push |
| Web Push VAPID + panduan iOS/Brave/unsupported | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L6-L54`, `IosInstallGuide.tsx#L9-L49`, `BraveGoogleServicesGuide.tsx#L12-L85`, `UnsupportedNotificationMessage.tsx#L4-L40`, `adopt/web-push-libs-web-push` | Kirim subscription ke `POST /api/push/subscribe` lewat `lib/api.ts` |
| PWA Install, Network Info, Offline Queue, Wake Lock Card, App Badge, Web Bluetooth | `adopt/smarts-uz-js-next-pwa-serwist/components/PWAInstallPrompt.tsx#L12-L81`, `app/features/network-info/components/NetworkInfo.tsx#L123-L240`, `background-sync/components/BackgroundSyncExample.tsx#L272-L339`, `screen-wake-lock/components/ScreenWakeExamle.tsx#L119-L220`, `badge/components/BadgeApiExample.tsx#L34-L100`, `web-bluetooth/page.tsx#L261-L399` | Seluruh modul berat (`web-bluetooth`) lazy-loaded; guard setiap Web API agar tidak error di browser yang tidak mendukung |
| Hook Screen Wake Lock | `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts#L13-L99` | Terhubung langsung ke kartu status Wake Lock |
| Toast & Web Audio Alarm | `adopt/emilkowalski-sonner` + `lib/web-audio-alerts.ts` (`10c`) | — |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `PowerFeaturesPanel.tsx` | Binding 6 toggle ke `lib/power-features.ts` (`pb.powerFeatures`, default semua `true`) + tombol reset Mode Ringan. |
| `SettingsScreen.tsx` & aksi `Keluar Trip` | Pembersihan token sesi + redirect ke `/` dan guard `ADULT`. |

## 6. Acceptance Criteria

1. **Given** `ADULT` membuka `/settings` dengan storage bersih, **When** **Screen** dirender, **Then** seluruh 6 toggle **Power Feature** berada dalam posisi `ON` (`true`) dan tersimpan di `pb.powerFeatures`.
2. **Given** user mematikan toggle `On-Device YOLO Vision` dan `WebGL2 Shader Ambience`, **When** halaman di-reload lalu user membuka `/` dan `/trip/vision`, **Then** kedua fitur tetap `OFF` dan worker/shader tidak dimuat.
3. **Given** user menekan `Turn off all heavy features`, **When** diklik, **Then** ke-6 toggle **Power Feature** menjadi `OFF` serentak dan toast konfirmasi tampil.
4. **Given** mock aktif, **When** `Test Level 3 Alarm` diklik, **Then** `POST /api/trips/:tripId/alerts/trigger` (`level: 3`) dikirim dan `Level3AlarmOverlay` + bunyi Web Audio langsung muncul dan bisa dihentikan lewat `SAYA SADAR`.
5. **Given** browser desktop tanpa Web Bluetooth / Web Push, **When** `/settings` dibuka, **Then** tidak ada error console dan kartu terkait menampilkan pesan panduan/status ramah.
6. **Given** user mengubah bahasa `EN` ↔ `ID` di `/settings`, **When** diklik, **Then** seluruh copy **Screen** berubah seketika dan tersimpan di `pb.lang`.
7. **Given** user klik `Leave current trip` dan mengonfirmasi, **When** selesai, **Then** token sesi dihapus dan URL berpindah ke `/` tanpa **Overlay** resume.
8. **Given** **Member** `KID` membuka `/settings`, **When** dimuat, **Then** langsung diarahkan ke `/kid`.
9. **Given** viewport `360×740`, **When** `/settings` dibuka, **Then** `scrollWidth <= 360` dan semua switch/tombol ≥ `44×44 px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, setiap switch memiliki `aria-label`/asosiasi label jelas, fokus keyboard terlihat, `tabular-nums` pada RTT/downlink/jadwal.
- **Satu Pintu Data:** seluruh mutasi koneksi, push subscribe, dan pemicu alert hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** setiap browser API (`bluetooth`, `wakeLock`, `setAppBadge`, `Notification`, `connection`) dicek keberadaannya sebelum dipanggil sehingga nol exception di Safari/Firefox/Chrome desktop maupun mobile.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Alert Level`, `Power Feature`, `Overlay`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/13-settings/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek 6 toggle **Power Feature** default `ON` di `pb.powerFeatures`, mematikan `onDeviceYolo` & `shaderAmbience` persisten lintas reload & efeknya terasa di `/` dan `/trip/vision`, tombol `Turn off all heavy features` mematikan keenamnya serentak, `Test Level 3 Alarm` memicu `POST /alerts/trigger` + `Level3AlarmOverlay`, guard API tak-didukung tanpa console error, toggle bahasa `EN`↔`ID`, `Leave current trip` menghapus `pb.session` → `/`, dan `KID` → `/kid`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (semua switch punya `aria-label`/label jelas, target sentuh ≥ `44×44 px`, `tabular-nums`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Web Bluetooth (`webBluetooth`) pairing nyata & baca karakteristik baterai perangkat BLE fisik:** wajib uji manual oleh user di Chrome Android/desktop dengan perangkat BLE asli.
- **Web Push (`webPush`) VAPID end-to-end, App Badge ikon home screen, Panduan Brave, & iOS Add-to-Home-Screen:** tidak bisa diuji penuh di browser headless; laporkan ke user beserta langkah uji HTTPS di perangkat nyata.
- **Telegram `Test Getar Sekarang` → Xiaomi Mi Band fisik & Screen Wake Lock jangka panjang:** wajib uji manual oleh user.
