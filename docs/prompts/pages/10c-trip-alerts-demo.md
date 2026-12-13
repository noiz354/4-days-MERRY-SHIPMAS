# 10c — Alert Level 1/2/3 ADHD Alarm & Demo Controls Overlays (`/trip`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §3/§7, `docs/SPEC.md` §4 P1 butir 10 & P2 butir 13, `docs/DESIGN-SYSTEM.md` §5 butir 8 & §6, `docs/adr/0001`–`0003`.

## 1. Tujuan

Dua **Overlay** kritis di `/trip` (Artboard 17 & Artboard 18) yang juga bisa dipicu melalui SSE `alert.triggered` maupun dari `/settings`:
1. **Sistem Eskalasi 3 Alert Level Ramah ADHD (`AlertEscalationManager`):**
   - **Alert Level 1 (Santai — `T-45m` / cuaca ringan):** Toast `sonner` (`role="status"`, ≥ 5 dtk) + 1 *warm chime* Web Audio API + getar `[40, 60, 40]`.
   - **Alert Level 2 (Fokus — `T-15m` / **Stop** `T-5m` / tiba):** Banner tegas di bawah HUD + *double-tone* Web Audio + getar `[150, 80, 150]` + banner simulasi Mi Band / Push bila Telegram belum terhubung.
   - **Alert Level 3 (ADHD Wake-Up Alarm — `T-5m` kritis / Vision barang tertinggal):** **Overlay** *full-screen pulsing takeover* (`--alert-missing` / `--accent-voice`) + ringtone darurat sintetis Web Audio API (0 file MP3, jalan offline) + getar `[250, 100, 250, 100, 400]` berulang yang **tidak tertutup oleh klik luar atau `Escape`** — hanya berhenti setelah user menekan tombol raksasa **`[SAYA SADAR — CEK SEKARANG]`**, disertai tombol **`[Pause / Mute]`** (wajib WCAG 2.2.2).
2. **Demo Controls Drawer (`DemoControlsOverlay`, Artboard 18):**
   - Panel lipat bawah di Jury Demo Mode (dapat dibuka dari tombol `Demo` di HUD `/trip`) berisi **6 pintasan momen penjurian** + link Arize Phoenix Traces + pintasan cepat `Test Level 3 Alarm` & reset demo.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `lib/web-audio-alerts.ts` | Web Audio API synthesizer 0-MP3 untuk 3 pola nada (**Alert Level** 1 chime, Level 2 double-tone, Level 3 urgent pulse loop) + `stopAlarm()` + kontrol mute |
| `components/trip/AlertEscalationManager.tsx` | pendengar event SSE `alert.triggered` & pemicu lokal untuk Level 1 (toast), Level 2 (banner + In-App Mi Band), dan Level 3 (takeover) |
| `components/trip/Level3AlarmOverlay.tsx` | **Overlay** fullscreen takeover merah-oranye berdenyut dengan dismiss gate (`SAYA SADAR`), info item + pemilik + lokasi `pgvector`, tombol `[Pause / Mute]`, dan latar shader/ripple opsional |
| `components/trip/DemoControlsOverlay.tsx` | **Overlay** drawer bawah dengan 6 pintasan juri, label pintasan keyboard (`Kbd`), link Arize Phoenix, dan tombol reset demo |

Endpoint di **Overlay** ini: `POST /api/trips/:tripId/alerts/trigger`, `PATCH /api/trips/:tripId/phase`, `GET /api/demo/trip`, dan SSE `alert.triggered` — semuanya lewat `lib/api.ts`.

## 2. Overlays & state

### A. `Level3AlarmOverlay` (Artboard 17)
- Menutup seluruh viewport (`fixed inset-0 z-50`), latar `--alert-missing` (`#DC2626`) berdenyut lembut ke `#991B1B` (statis saat `prefers-reduced-motion` atau saat `[Pause / Mute]` ditekan).
- Atas: tombol `[Pause / Mute]` (`44×44 px`, kontras tinggi) + badge `T-5m KRITIS`.
- Tengah: `IconRipple` berdenyut + nama item kritis (`24px` 700) + pemilik (`Milik Ayah`) + lokasi terakhir dari memori (`Jok tengah`).
- Bawah: tombol raksasa **`[SAYA SADAR — CEK SEKARANG]`** (`min-h-[68px]`, full width, latar `#FFFFFF` teks `#991B1B`, `16px` 700, hard shadow taktil) — satu-satunya pintu menutup alarm.

### B. `DemoControlsOverlay` (Artboard 18)
Drawer bawah (`rounded-t-[28px]`, `--surface-card`), bisa ditutup dengan `Escape`, geser bawah, atau tombol tutup `44×44 px`. Berisi **6 tombol pintasan + label `Kbd` (`1`–`6`)**:
1. `1` **Test Cross-Trip Flashback** → buka `/setup/4` dengan preset `Keluarga Pratama` → `Lembang` (`matched: true`).
2. `2` **Trigger Rain + Rest Area T-5m** → picu **Alert Level** 2 + tambah/aktifkan **Stop** `Rest Area KM 57` (`POST /stops` + `POST /alerts/trigger`).
3. `3` **Arrival Offloading + Sample Car Photo** → pindah ke `ARRIVAL_OFFLOADING` & pintasan `/trip/vision?context=VEHICLE_OFFLOAD&sample=1`.
4. `4` **Trigger T-5m ADHD Wake-Up Alarm** → `POST /alerts/trigger` (`level: 3`), langsung buka `Level3AlarmOverlay` + bunyi Web Audio + banner simulasi Mi Band.
5. `5` **Sample Room Vision Sweep (HITL)** → buka `/trip/vision?context=ROOM_CHECKOUT&sample=1`.
6. `6` **Open Garmin Trip Debrief + Phoenix Traces** → buka `/debrief` + tautan eksternal `NEXT_PUBLIC_PHOENIX_URL` (dengan fallback info bila env kosong).

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Level 1 Aktif | SSE `alert.triggered` (`level: 1`) | Toast `sonner` + 1 chime + getar `[40,60,40]` | Auto-dismiss ≥ 5 dtk (jeda saat hover/focus) |
| Level 2 Aktif | SSE `alert.triggered` (`level: 2`) | Banner tegas + *double-tone* + In-App Simulated Mi Band Banner bila Telegram nonaktif | Tap `Mengerti` menutup banner |
| Level 3 Aktif | SSE `alert.triggered` (`level: 3`) | Fullscreen takeover + bunyi berulang + getar; klik backdrop & `Escape` **diblokir** | Tap `[Pause / Mute]` membisukan & menghentikan kedipan; tap `[SAYA SADAR]` menutup alarm & membuka item/Vision terkait |
| Demo Drawer Terbuka | Klik tombol `Demo` di HUD | Drawer 6 pintasan + `Kbd` + link Arize Phoenix | Klik pintasan atau tekan `Escape` menutup drawer |
| Offline | `navigator.onLine === false` | Web Audio API tetap berbunyi 100% offline (0 MP3); tombol `Test Alarm` lokal tetap jalan | Alarm tetap dapat dihentikan dengan `SAYA SADAR` |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| L3 Badge | `CRITICAL ALERT — T-5m` | `PERINGATAN KRITIS — T-5m` |
| L3 CTA Dismiss Gate | `I'M AWAKE — CHECK NOW` | `SAYA SADAR — CEK SEKARANG` |
| L3 Mute/Pause | `Pause / Mute` | `Jeda / Bisukan` |
| Simulasi Mi Band | `Mi Band alert (in-app simulation — connect Telegram in Settings)` | `Getar Mi Band (simulasi in-app — hubungkan Telegram di Pengaturan)` |
| Demo Drawer judul | `Demo Controls` | `Kontrol Demo Juri` |
| Demo 1–6 | `1. Cross-Trip Flashback` · `2. Rain + Rest Area T-5m` · `3. Arrival Offloading + Car Photo` · `4. T-5m ADHD Wake-Up Alarm` · `5. Room Vision HITL` · `6. Garmin Debrief + Phoenix` | `1. Uji Flashback Trip Lalu` · `2. Hujan + Rest Area T-5m` · `3. Offloading + Foto Bagasi` · `4. Alarm ADHD Level 3 T-5m` · `5. Vision Kamar (HITL)` · `6. Debrief Garmin + Phoenix` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Drawer`, `Dialog`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Overlays** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Takeover + dismiss gate (`onEscapeKeyDown`, `onInteractOutside`) | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L47-L81`, `adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L1059-L1063` | Kunci dismiss kecuali lewat tombol `SAYA SADAR` |
| Animasi fullscreen modal & pulsing ripple | `adopt/codse-animata/animata/overlay/modal.tsx#L8-L83`, `adopt/codse-animata/animata/button/icon-ripple.tsx#L30-L55` | Patuh `prefers-reduced-motion` dan tombol `[Pause / Mute]` |
| Drawer bawah + label pintasan keyboard | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L48-L73`, `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/kbd.tsx#L3-L16`, `adopt/irsyadadl-intentui/src/components/ui/keyboard.tsx#L6-L17` | Tambahkan handler `keydown Escape` pada Demo Controls Drawer (lihat temuan `RUNTIME-VERIFIED.md` #54) |
| Shader denyut opsional (`shaderAmbience`) | `adopt/scrolltide-shaders-skill/skills/scrolltide-shaders/SKILL.md` | **Power Feature** default `ON`, berhenti statis saat `[Pause / Mute]` atau `prefers-reduced-motion` |
| Toast Level 1 & Web Push bridge | `adopt/emilkowalski-sonner`, `adopt/david-randoll-push-notification-nextjs`, `adopt/binwiederhier-ntfy` | Kirim/simulasikan notifikasi push bila `webPush` ON |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `lib/web-audio-alerts.ts` | Synthesizer Web Audio API 0-MP3 untuk 3 **Alert Level** (jalan 100% offline). |
| `AlertEscalationManager.tsx` & `DemoControlsOverlay.tsx` | Penghubung SSE `alert.triggered` + orkestrasi 6 pintasan skenario demo juri. |

## 6. Acceptance Criteria

1. **Given** `/trip` terbuka dan Demo Controls dibuka, **When** pintasan `4` (`Trigger T-5m ADHD Wake-Up Alarm`) diklik, **Then** `POST /api/trips/:tripId/alerts/trigger` (`level: 3`) dikirim, `Level3AlarmOverlay` menutup layar penuh, Web Audio berbunyi, dan menekan `Escape` atau mengklik luar tombol **tidak** menutup alarm.
2. **Given** `Level3AlarmOverlay` sedang aktif dan berbunyi, **When** tombol `Pause / Mute` diklik, **Then** bunyi Web Audio dan animasi denyut langsung berhenti sementara **Overlay** tetap terlihat; **When** tombol `I'M AWAKE — CHECK NOW` diklik, **Then** audio berhenti tuntas dan **Overlay** tertutup.
3. **Given** **Alert Level** 1 dipicu, **When** event `alert.triggered` tiba, **Then** toast `sonner` (`role="status"`) tampil ≥ `5 dtk` dan 1 chime terdengar tanpa menutup **Screen**.
4. **Given** **Alert Level** 2 dipicu saat Telegram tidak terhubung, **When** event tiba, **Then** banner fokus + In-App Simulated Mi Band Banner tampil dan dapat ditutup dengan 1 tap.
5. **Given** `DemoControlsOverlay` terbuka, **When** `Escape` ditekan, **Then** drawer tertutup bersih; keenam pintasan juri (`1`–`6`) masing-masing memicu navigasi/aksi yang dijanjikan tanpa error console.
6. **Given** DevTools `Offline`, **When** uji alarm Level 3 dijalankan secara lokal, **Then** Web Audio API tetap menghasilkan nada darurat tanpa gagal memuat berkas MP3 eksternal.
7. **Given** viewport `360×740`, **When** `Level3AlarmOverlay` dan `DemoControlsOverlay` dibuka bergantian, **Then** `scrollWidth <= 360` dan tombol `SAYA SADAR` memiliki tinggi ≥ `64px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, wajib sediakan tombol `[Pause / Mute]` yang segera menghentikan bunyi & animasi (WCAG 2.2.2), kontras tombol `SAYA SADAR` ≥ 4.5:1.
- **Satu Pintu Data:** pemicu alert & SSE melalui `lib/api.ts`.
- **Degradasi Mulus:** bila browser memblokir autoplay `AudioContext` sebelum gesture, tampilkan tombol "Bunyikan / Bisukan" tanpa exception; bila `NEXT_PUBLIC_PHOENIX_URL` belum diisi, tautan Phoenix menampilkan info konfigurasi.
- **Kosakata Kanonik:** gunakan `Alert Level`, `Overlay`, `Trip`, `Phase`, `Stop`, `Power Feature` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/10c-trip-alerts-demo/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek Level 1 toast `role="status"` ≥ 5 dtk, Level 2 banner + simulasi Mi Band saat Telegram off, Level 3 fullscreen takeover: `Escape` & klik backdrop **diblokir**, `[Pause / Mute]` menghentikan denyut & audio, hanya `[SAYA SADAR]` yang menutup **Overlay**; `DemoControlsOverlay`: `Escape` menutup drawer dan seluruh 6 pintasan juri berjalan tanpa console error; serta uji Level 3 saat `Offline`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` + `better-interface` (WCAG 2.2.2 `[Pause / Mute]`, kontras tombol `SAYA SADAR` ≥ 4.5:1, tinggi ≥ `64px`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Kenyaringan, pola nada Web Audio API, dan pola getar darurat `[250,100,250,100,400]` di speaker & motor HP fisik:** uji otomatis memverifikasi state `AudioContext`/oscillator & pemanggilan `navigator.vibrate`, sedangkan pengalaman audio/getar nyata wajib diuji manual oleh user.
- **Keterkiriman notifikasi Telegram → getar fisik Xiaomi Mi Band:** wajib uji manual oleh user saat backend/bot live aktif.
