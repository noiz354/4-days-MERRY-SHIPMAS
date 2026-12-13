# 07 — Hubungkan Keluarga & Hardware Sync (`/connect`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§9, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§5 butir 2, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** pasca-pembuatan **Trip** (pecahan `06b` dari Artboard 06) khusus host `ADULT`: menampilkan kode 6 digit besar berjarak (`482 • 910`) untuk dibagikan ke keluarga, tombol salin/bagikan tautan `?join=482910`, status real-time **Member** yang sudah bergabung, serta sakelar opsional **Telegram**, **Mi Band**, **Web Push** (`webPush`), dan **Web Bluetooth** (`webBluetooth`) — lengkap dengan tombol jelas **`Lewati Dulu (Pakai In-App Alert)`** menuju `/plan`.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/connect/page.tsx` | Server Component tipis yang me-render `<ConnectScreen />` |
| `components/connect/ConnectScreen.tsx` | kartu kode 6 digit + copy/share, daftar status **Member** bergabung, toggle Telegram/Mi Band, pintasan Push & BLE, CTA lanjut `/plan` |
| `components/connect/FamilyCodeCard.tsx` | tampilan kode besar `482 • 910` (`tabular-nums`), tombol salin & Web Share API fallback |
| `components/connect/QuickHardwareConnect.tsx` | sakelar Telegram/Mi Band + tombol pairing cepat BLE (`webBluetooth`) & subscribe Push (`webPush`) |

Endpoint di **Screen** ini: `GET /api/trips/:tripId`, `PATCH /api/trips/:tripId/connect`, `POST /api/push/subscribe`, dan SSE `GET /api/trips/:tripId/events` — semuanya lewat `lib/api.ts`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header | judul `24px/1.2` + subjudul `15px/1.5` | atas `16px`, bawah `20px` |
| 2 | Kartu Kode 6 Digit | radius `28px`, latar `--surface-card`, kode `32px` 700 `tabular-nums` berjarak (`482 • 910`), 2 tombol `Salin Kode` & `Bagikan Link` (tinggi `48px`, radius `16px`) | bawah `20px` |
| 3 | Status **Member** Bergabung | daftar **Member** + indikator status bergabung (`Status` hijau `--action-done` vs menunggu) yang otomatis terbarui saat anggota join | bawah `20px` |
| 4 | Kartu Koneksi Hardware & Alert | toggle **Grup Telegram**, toggle **Getar Mi Band**, tombol cepat **Aktifkan Push Browser** (bila `webPush` ON), dan tombol **Pair Perangkat Bluetooth** (bila `webBluetooth` ON + browser mendukung `navigator.bluetooth`) | bawah `24px` |
| 5 | CTA Lanjut & Lewati | CTA utama `Lanjut ke Rencana Packing` (`--accent-voice`, `56px` → `/plan`) + tombol sekunder `Lewati Dulu (Pakai In-App Alert)` (`--action-later`, `52px` → `/plan`) | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Sesi `ADULT` aktif & `GET /api/trips/:tripId` sukses | Kode 6 digit, daftar **Member**, dan sakelar koneksi tampil | Salin kode, aktifkan Telegram/Mi Band/Push/BLE, atau lanjut `/plan` |
| Loading | Memuat detail **Trip** atau menyimpan `PATCH /connect` | Skeleton kartu kode & **Member**; toggle `aria-busy="true"` saat disimpan | Tombol lanjut tetap siap setelah **Trip** termuat |
| Error | `PATCH /connect` gagal, atau `403 ROLE_LOCKED` (`KID` membuka `/connect`) | `KID` langsung diarahkan ke `/kid`; error jaringan menampilkan toast `sonner` + retry | Coba lagi atau klik `Lewati Dulu` |
| Offline | `navigator.onLine === false` | Kode 6 digit dari cache lokal tetap bisa dibaca; toggle koneksi menampilkan info butuh internet | Tetap bisa klik `Lewati Dulu` menuju `/plan` |
| Empty | Tidak ada sesi aktif | Redirect halus ke `/` dengan toast "Buat atau gabung perjalanan dulu" | — |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Connect your family` | `Hubungkan keluarga` |
| Subjudul | `Share this 6-digit code so everyone stays in sync.` | `Bagikan kode 6 digit ini agar semua HP tersinkron.` |
| Tombol salin / bagikan | `Copy code` / `Share link` | `Salin kode` / `Bagikan tautan` |
| Toast tersalin | `Code copied!` | `Kode tersalin!` |
| Status bergabung | `Joined` / `Waiting` | `Bergabung` / `Menunggu` |
| Toggle Telegram / Mi Band | `Telegram Family Group` / `Mi Band Wrist Vibration` | `Grup Telegram Keluarga` / `Getar Pergelangan Mi Band` |
| Tombol Push / BLE | `Enable Browser Push` / `Pair Bluetooth Device` | `Aktifkan Push Browser` / `Hubungkan Bluetooth` |
| CTA utama | `Open Trip Planner` | `Buka Rencana Perjalanan` |
| CTA lewati | `Skip for now (use In-App Alert)` | `Lewati dulu (pakai In-App Alert)` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Switch`, `Button`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Indikator status koneksi & online | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L62` | Tampilkan dot status hijau `--action-done` / abu untuk tiap **Member** & perangkat |
| Daftar avatar **Member** | `adopt/codse-animata/animata/list/avatar-list.tsx#L48-L93` | Menampilkan **Member** keluarga dengan indikator bergabung |
| Web Bluetooth pairing (`webBluetooth`) | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L261-L399` | **Power Feature** default `ON`, lazy-loaded saat user menekan tombol Pair; degradasi rapi bila browser tak dukung Web Bluetooth |
| Web Push subscribe (`webPush`) | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L6-L54` | **Power Feature** default `ON`, memanggil `POST /api/push/subscribe` lewat `lib/api.ts` |
| Utilitas salin & toast | `adopt/audiocn-ui/hooks/use-copy-to-clipboard.ts#L47-L50` + `adopt/emilkowalski-sonner` | Haptic ringan + toast konfirmasi saat kode disalin |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `FamilyCodeCard.tsx` | Format kode 6 digit `XXX • XXX` + fallback Clipboard/Web Share API ke URL `/join?join=XXXXXX`. |
| `ConnectScreen.tsx` & `QuickHardwareConnect.tsx` | Komposisi status **Member** SSE + guard `ADULT` + navigasi ke `/plan`. |

## 6. Acceptance Criteria

1. **Given** host baru selesai membuat **Trip** (kode `482910`), **When** `/connect` dibuka, **Then** kode tampil sebagai `482 • 910` dalam `tabular-nums`, dan klik `Copy code` menyalin `482910` serta menampilkan toast `Code copied!`.
2. **Given** `/connect` terbuka dengan mock aktif, **When** sakelar `Telegram` atau `Mi Band` diubah, **Then** `PATCH /api/trips/:tripId/connect` dikirim lewat `lib/api.ts` dan status koneksi bertahan saat reload.
3. **Given** `webPush` aktif (default `ON`), **When** tombol `Enable Browser Push` diklik di browser yang mendukung, **Then** request izin muncul (atau fallback info bila tidak didukung) dan langganan dikirim ke `POST /api/push/subscribe`.
4. **Given** `webBluetooth` aktif tetapi browser/device tidak mendukung `navigator.bluetooth`, **When** `/connect` dibuka, **Then** tidak ada error console dan kartu BLE menampilkan status "Perangkat tidak mendukung Bluetooth web" secara rapi.
5. **Given** host klik `Skip for now` atau `Open Trip Planner`, **When** diklik, **Then** URL berpindah ke `/plan` tanpa mewajibkan koneksi Telegram/Mi Band/BLE.
6. **Given** **Member** `KID` mencoba membuka `/connect`, **When** dimuat, **Then** otomatis diarahkan ke `/kid`.
7. **Given** viewport `360×740`, **When** `/connect` dibuka, **Then** `scrollWidth <= 360` dan seluruh kontrol ≥ `44×44 px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `tabular-nums` pada kode 6 digit, target sentuh ≥ `44×44 px`.
- **Satu Pintu Data:** semua panggilan `GET /trips/:id`, `PATCH /connect`, `POST /push/subscribe`, dan SSE lewat `lib/api.ts`.
- **Degradasi Mulus:** tanpa Telegram, Mi Band, Push, atau Web Bluetooth, host selalu bisa melanjutkan ke `/plan` memakai In-App Alert bawaan.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Power Feature`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/07-connect/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek format `482 • 910` `tabular-nums`, klik `Salin kode` + toast, mutasi `PATCH /connect` + persistensi reload, fallback ramah saat `navigator.bluetooth` / Push tak tersedia tanpa error console, klik `Lewati dulu` → `/plan`, redirect `KID` → `/kid`, dan update status **Member** via SSE).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (semua toggle & tombol ≥ `44px`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Pairing Web Bluetooth (`webBluetooth`) ke perangkat BLE fisik & getar nyata Telegram → Mi Band:** tidak dapat disimulasikan secara fisik di browser headless — pastikan jalur kode & fallback tak-didukung lulus otomatis, lalu laporkan pairing BLE + getar Mi Band nyata ke user untuk uji manual.
- **Native Web Share Sheet di HP & izin Push Notification nyata di HTTPS mobile:** laporkan ke user untuk uji di perangkat fisik.
