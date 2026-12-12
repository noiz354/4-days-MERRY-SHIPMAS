# 01 — Entry Screen (`/`): 3 Jalur + Gate Resume

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (baseline, token §3, Power Features §4, adapter `lib/api.ts` §5, Guardrail §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§6, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§4/§5 butir 0/§6, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** `/` yang dapat dibuka tanpa sesi: tiga jalur masuk (**Demo Juri**, **Mulai Trip Baru**, **Gabung Kode 6 Digit**), toggle bahasa `EN / ID`, **Overlay** gate resume saat sesi aktif terdeteksi, serta kerangka aplikasi global (`app/layout.tsx`, `app/globals.css`, `Toaster`, `OfflineBanner`, `lib/api.ts`, `lib/power-features.ts`, `lib/i18n.ts`, `lib/offline-queue.ts`, dan wiring PWA Serwist).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/layout.tsx` | `<html lang>` dinamis, font `Outfit`, `MotionConfig reducedMotion="user"`, `Toaster` (`sonner`), `OfflineBanner`, `InstallBanner` opsional |
| `app/globals.css` | 12 token `STACK-CONTRACT.md` §3 + `@theme` Tailwind 4 (boleh petakan alias token shadcn ke 12 token kontrak) |
| `app/sw.ts`, `app/manifest.ts`, `app/offline/page.tsx` | Serwist PWA shell + fallback **Screen** offline (diadaptasi dari `adopt/smarts-uz-js-next-pwa-serwist` & `adopt/bentwnghk-speakAI`) |
| `app/page.tsx` | Server Component tipis yang me-render `<EntryScreen />` |
| `components/entry/EntryScreen.tsx` | layout hero + 3 CTA + strip status sesi/offline + latar shader opsional |
| `components/entry/EntryShaderBg.tsx` | **Power Feature** `shaderAmbience` (lazy WebGL2 loop tertutup, patuh `prefers-reduced-motion`) |
| `components/entry/LanguageToggle.tsx` | toggle `EN / ID` |
| `components/entry/ResumeOverlay.tsx` | **Overlay** gate resume "Lanjutkan perjalanan?" |
| `lib/api.ts` | adapter tunggal `NEXT_PUBLIC_API_MODE=mock\|live` (`getSession()`, `startDemo()`, dan dasar metode API kontrak `docs/MOCK-API.md`) |
| `lib/types.ts` | tipe entitas (`Session`, `Trip`, `Member`, `Item`, `Stop`, `Memory`, `Alert`, `PhaseT`) |
| `lib/power-features.ts` | state & hook 6 **Power Feature** (default `ON`, tersimpan di `pb.powerFeatures`) |
| `lib/i18n.ts` | kamus & state bahasa `EN / ID` (`pb.lang`) |
| `lib/offline-queue.ts` | cache trip lokal + antrean aksi offline dengan `clientActionId` & auto-sync |

Endpoint di **Screen** ini: `GET /api/session`, `GET /api/demo/trip` — semua lewat `lib/api.ts`. **Trip** baru dibuat di `/setup/4` (`POST /api/trips`), bukan di Entry.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Baris brand + toggle | `flex items-center justify-between`, tinggi `44px`; wordmark teks `13px`; toggle `EN / ID` (2 segmen ≥ `44×44`) di kanan | atas `12px`, bawah `24px` |
| 2 | Strip status (kondisional) | full width, radius `16px`, padding `12px 16px`, teks `13px`; muncul untuk error/offline atau indikator cek sesi | bawah `24px` |
| 3 | Hero Card | wadah fokus full width, radius `28px`, padding `24px`, latar `--surface-card`, hard shadow `6px` + bayangan lembut; di belakangnya **Power Feature** `shaderAmbience` hangat berbasis `--bg-canvas` bila aktif | — |
| 3a | Badge hero | pill `28px`, padding `4px 12px`, teks `12px`, `--accent-voice-soft` teks `#9A3412` | — |
| 3b | Judul `h1` | `24px/1.2`, maks 2 baris | atas `12px` |
| 3c | Subjudul | `15px/1.5`, maks 3 baris | atas `8px` |
| 3d | CTA utama (Demo Juri) | tombol full width, tinggi `64px`, radius `16px`, `--accent-voice` teks putih, `16px` 600 | atas `24px` |
| 4 | CTA Mulai | tombol full width, tinggi `56px`, radius `16px`, `--action-later` teks `#2D2D30` | atas `24px` |
| 5 | CTA Gabung | tombol full width, tinggi `56px`, radius `16px`, `--action-later` teks `#2D2D30` | atas `12px` |
| 6 | Catatan kaki | teks `13px`, warna redup, maks 2 baris | atas `24px` |

**Overlay** gate resume (state ideal + sesi aktif): sheet bawah, `inset-x` `24px`, radius `28px`, padding `24px`; judul `20px`, isi `15px`, tombol `Lanjutkan` tinggi `56px` (`--accent-voice`), `Nanti saja` tinggi `56px` (`--action-later`) dengan jarak `12px`. Opsi keluar **Trip** berada di `/settings`, bukan di **Overlay** ini. Muncul dengan geser-naik `150ms ease-out` di atas backdrop `--hud-pill` 60%; saat `prefers-reduced-motion` aktif, transisi hanya opacity.

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | `GET /api/session` → `204` | **Screen** penuh: hero + 3 CTA, tanpa strip, tanpa **Overlay** resume | Klik 3 CTA jalan |
| Ideal + sesi aktif | `GET /api/session` → `200 {tripId, member, phase}` | **Overlay** gate resume muncul di atas Entry | `Lanjutkan` → `/trip` (atau `/plan` bila `DRAFT`, `/kid` bila `KID`); `Nanti saja` / `Escape` menutup **Overlay** |
| Loading | Respons sesi belum tiba | 3 CTA tetap aktif; indikator `12px` (`role="status"`, `aria-live="polite"`) di bawah header | Klik CTA tidak terblokir |
| Error | `/api/session` gagal jaringan/`5xx` atau `401` | Strip `--alert-missing` + tombol `Coba lagi` (`44px`); sesi kedaluwarsa → strip netral + tautan `Masukkan kode` → `/join`. 3 CTA tetap tampil | `Coba lagi` panggil ulang `getSession()` |
| Offline | `navigator.onLine === false` atau fetch gagal jaringan | Banner `--hud-pill` teks putih "Mode Offline — tersimpan di HP ini"; gate resume dilewati | Toggle bahasa tetap jalan; klik Demo tampilkan toast error `sonner` |
| Empty | Tanpa sesi & tanpa data lokal | Sama dengan Ideal | — |

## 3. Copy EN/ID

Default `EN` (sesuai Jury Demo Mode). `{destination}` dan `{phase}` hanya disisipkan bila ada di respons sesi.

| Elemen | EN | ID |
|---|---|---|
| Judul | `Your family trip, one card at a time.` | `Perjalanan keluarga, satu kartu sekali waktu.` |
| Subjudul | `Pick a way to start. No typing, no long lists.` | `Pilih cara mulai. Tanpa mengetik, tanpa daftar panjang.` |
| Badge hero | `Jury demo` | `Demo juri` |
| CTA 1 (Demo) | `Start Jury Demo Mode` | `Mulai Mode Demo Juri` |
| CTA 2 (Mulai) | `Start a new trip` | `Mulai perjalanan baru` |
| CTA 3 (Gabung) | `Join with a 6-digit code` | `Gabung dengan kode 6 digit` |
| Toggle | `EN` / `ID` | `EN` / `ID` |
| Loading | `Checking your last trip…` | `Memeriksa perjalanan terakhir…` |
| Error gagal | `Couldn't check your last trip.` | `Gagal memeriksa perjalanan terakhir.` |
| Tombol retry | `Try again` | `Coba lagi` |
| Error sesi lama | `That trip is gone.` | `Perjalanan itu sudah tidak ada.` |
| Tautan sesi lama | `Enter a code` | `Masukkan kode` |
| Overlay judul | `Continue your trip?` | `Lanjutkan perjalanan?` |
| Overlay isi | `{destination} — {phase}. Pick up where your family stopped.` | `{destination} — {phase}. Lanjutkan dari titik terakhir keluarga.` |
| Overlay utama | `Continue` | `Lanjutkan` |
| Overlay kedua | `Not now` | `Nanti saja` |
| Banner offline | `Offline — saved on this phone` | `Mode Offline — tersimpan di HP ini` |
| Catatan kaki | `After the trip starts, this screen keeps working without signal.` | `Setelah perjalanan mulai, layar ini tetap jalan tanpa sinyal.` |
| CTA sibuk | `Opening demo…` | `Membuka demo…` |
| Error aksi | `Didn't go through. Try once more.` | `Belum berhasil. Coba sekali lagi.` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Card`, `ToggleGroup`, `Dialog`/sheet) **bebas dipilih coding agent** dari `adopt/*` (ADR-0003). Komponen spesialisasi & platform yang dipakai **Screen** dan layout global ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Toast global | `adopt/emilkowalski-sonner/src/index.tsx#L604-L899` (`Toaster`) | Pasang paket `sonner` di `app/layout.tsx`; toast status ≥5 dtk, toast error manual dismiss |
| Reduced motion hook | `adopt/codse-animata/hooks/use-prefers-reduced-motion.ts#L1-L26` | Pasangkan dengan `<MotionConfig reducedMotion="user">` di `app/layout.tsx` |
| Banner status jaringan + PWA offline | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68`, `app/sw.ts#L22-L31`, `app/offline/page.tsx#L6-L23` | Adaptasi ke 12 token kontrak; tetap tampilkan banner offline saat `navigator.onLine === false` (lihat temuan `RUNTIME-VERIFIED.md` #62) |
| Banner PWA Install opsional | `adopt/bentwnghk-speakAI/src/components/install-prompt.tsx#L9-L50` | Muncul halus bila event `beforeinstallprompt` tersedia; bisa di-dismiss |
| Latar shader ambient (`shaderAmbience`) | `adopt/scrolltide-shaders-skill/skills/scrolltide-shaders/SKILL.md` | **Power Feature** default `ON`, lazy-loaded (`dynamic(..., { ssr: false })`), palet hangat berbasis `--bg-canvas`, `maxDpr`, berhenti statis saat `prefers-reduced-motion`, fallback matte bila `OFF` |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `lib/api.ts` & `lib/types.ts` | Adapter tunggal `NEXT_PUBLIC_API_MODE=mock\|live` sesuai kontrak `docs/MOCK-API.md`. |
| `lib/power-features.ts` | Store & React hook untuk 6 **Power Feature** (default `ON`, `pb.powerFeatures`). |
| `lib/i18n.ts` | Kamus `EN / ID` + persistensi `pb.lang`. |
| `lib/offline-queue.ts` | Antrean aksi offline (`clientActionId`) + auto-sync saat online kembali. |
| Komposisi `EntryScreen.tsx` & `ResumeOverlay.tsx` | Susunan spesifik 3 jalur + gate resume **Family Travel Co-Pilot**. |

## 6. Acceptance Criteria

1. **Given** aplikasi jalan (`npm run dev`) dan storage bersih, **When** `/` dibuka, **Then** tiga CTA terlihat (`Start Jury Demo Mode`, `Start a new trip`, `Join with a 6-digit code`), tinggi kontrol ≥ `44px`, CTA hero ≥ `58px`, dan console bersih tanpa error.
2. **Given** storage bersih, **When** `/` dimuat, **Then** seluruh copy berbahasa `EN`, segmen `EN` aktif, dan `<html lang="en">`.
3. **Given** **Screen** dalam `EN`, **When** segmen `ID` diklik, **Then** seluruh copy berubah ke `ID` dalam ≤ `200 ms` tanpa reload dan `<html lang="id">`; setelah reload tetap `ID` (`pb.lang`).
4. **Given** **Screen** termuat, **When** `Tab` ditekan berurutan, **Then** fokus bergerak logis (`EN` → `ID` → Demo → Mulai → Gabung) dengan ring fokus `2px` kontras ≥ 3:1 di `--bg-canvas`.
5. **Given** mock aktif dan tanpa sesi, **When** `Start Jury Demo Mode` diklik, **Then** tombol `disabled` + `aria-busy="true"` berlabel `Opening demo…`, 1 request `GET /api/demo/trip` lewat `lib/api.ts`, token sesi tersimpan, dan URL berpindah ke `/trip` dalam ≤ `3 dtk`.
6. **Given** tanpa sesi, **When** `Start a new trip` diklik, **Then** URL menjadi `/setup/1` tanpa request jaringan; **When** `Join with a 6-digit code` diklik, **Then** URL menjadi `/join`.
7. **Given** `GET /api/session` mengembalikan sesi aktif, **When** `/` dibuka, **Then** **Overlay** `Continue your trip?` tampil ≤ `1 dtk`, fokus berpindah ke `Continue`, `Tab` berputar di antara `Continue` dan `Not now`, `Escape` atau `Not now` menutup **Overlay** tanpa menghapus sesi, dan `Continue` membawa ke route **Phase** aktif (`/trip`, `/plan`, atau `/kid`).
8. **Given** `shaderAmbience` aktif (default `ON`), **When** `/` dibuka di browser dengan WebGL2, **Then** latar ambient render tanpa menghalangi kontras teks; **When** `prefers-reduced-motion: reduce` aktif atau `pb.powerFeatures.shaderAmbience === false`, **Then** shader berhenti/tidak dimuat dan latar jatuh mulus ke `--bg-canvas`.
9. **Given** mock server dimatikan, **When** `/` dimuat, **Then** strip error `Couldn't check your last trip.` + tombol `Try again` tampil, 3 CTA tetap bisa diklik, dan `Try again` memicu ulang `getSession()`.
10. **Given** DevTools `Offline`, **When** `/` dimuat ulang, **Then** banner `Offline — saved on this phone` tampil ≤ `1 dtk`, **Overlay** resume dilewati, dan toggle bahasa tetap berfungsi.
11. **Given** viewport `360×740`, **When** `/` dibuka, **Then** `document.documentElement.scrollWidth <= 360`, margin horizontal `24px`, tidak ada teks `< 12px`, dan tidak ada elemen dengan `transition-property: all`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, kontras teks ≥ 4.5:1, target sentuh ≥ 44×44 px, fokus keyboard terlihat, dan `prefers-reduced-motion`.
- **Satu Pintu Data:** seluruh `fetch` lewat `lib/api.ts` (berfungsi di `mock` maupun `live`); tidak ada URL API keras di komponen.
- **Degradasi Mulus:** bila WebGL2, Service Worker, atau `beforeinstallprompt` tidak tersedia, **Screen** tetap berjalan penuh tanpa error console.
- **Kosakata Kanonik:** semua simbol, copy, dan catatan memakai istilah `GLOSSARY.md` (`Screen`, `Overlay`, `Trip`, `Phase`, `Power Feature`).

## 8. Protokol Verifikasi (Agent Skills & Eskalasi Uji Manual)

Sebelum menandai brief ini selesai, coding agent **wajib** menjalankan skill berikut sesuai `STACK-CONTRACT.md` §8:
- **Audit AC & implementasi:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek 3 CTA, toggle `EN`/`ID` + `<html lang>` + reload `pb.lang`, 1 request `GET /api/demo/trip` → `/trip`, **Overlay** gate resume + `Tab`/`Escape`, simulasi `Offline`, `prefers-reduced-motion: reduce`, `scrollWidth <= 360`, dan `0` console error).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` + `better-interface` (kontras ≥ 4.5:1, tinggi CTA ≥ 58px / kontrol ≥ 44px, urutan `Tab` + ring fokus `2px`, nol `transition-property: all`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Banner `beforeinstallprompt` (PWA Install):** event browser native tidak selalu terpicu di Chromium headless — pastikan wiring komponen terverifikasi di kode, lalu minta user uji manual di Chrome Android/desktop HTTPS.
- **Kelancaran FPS & tampilan WebGL2 `shaderAmbience` di HP nyata:** uji otomatis cukup memastikan kanvas ter-render tanpa error dan berhenti saat `prefers-reduced-motion` / toggle `OFF`; kehalusan visual di layar HP dilaporkan sebagai `MANUAL-TEST-REQUIRED`.
