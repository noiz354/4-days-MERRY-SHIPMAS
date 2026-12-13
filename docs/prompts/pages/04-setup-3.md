# 04 — Onboarding Step 3: Rute, Jadwal & Kendaraan (`/setup/3`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§6, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

Step 3 dari 4-Step Host Wizard: host menetapkan asal → tujuan (beserta pintasan ke **Screen** `/map` untuk memilih Pin A/B/C & **Stop**), jadwal berangkat dan check-out (yang otomatis menghitung durasi hari/malam `durationDays`), serta jenis kendaraan (`MPV` / `SUV` / `Sedan` / `Kereta` / `Pesawat`). **Screen** ini juga menjadi titik masuk langsung dari tombol **"Pakai Pembelajaran Ini untuk Trip Berikutnya"** di `/debrief` dengan data Step 1–2 sudah terisi otomatis di `pb.setup`.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/setup/3/page.tsx` | Server Component tipis yang me-render `<SetupStep3 />` |
| `components/setup/SetupStep3.tsx` | input rute asal→tujuan + tombol `Map Picker` (`/map`), pemilih tanggal/jam berangkat & check-out + ringkasan durasi, pilihan kendaraan, `StepShell`, `VoiceSetupButton` |
| `components/setup/RouteInputs.tsx` | pasangan input asal & tujuan + daftar chip **Stop** terpilih dari `/map` |

Endpoint di **Screen** ini: `POST /api/voice` (opsional via `VoiceSetupButton`). Semua perubahan rute/jadwal disimpan di `pb.setup`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header `StepShell` | stepper 4 batang (batang 1–3 `--accent-voice`), teks `3 / 4` `tabular-nums` | atas `12px`, bawah `24px` |
| 2 | Banner prefill (kondisional) | bila datang dari `/debrief` (`?from=debrief`), strip `--accent-voice-soft` menampilkan nama keluarga & jumlah **Member** yang sudah terisi otomatis | bawah `16px` |
| 3 | Judul `h1` | `24px/1.2`, maks 2 baris | bawah `20px` |
| 4 | Blok Rute (Asal → Tujuan + tombol `/map`) | 2 input tinggi `56px` radius `16px` + tombol sekunder `Pilih di Peta` (`min-h-[48px]`, membawa parameter `?return=/setup/3`) + ringkasan chip **Stop** & estimasi `km` bila sudah dipilih di `/map` | bawah `20px` |
| 5 | Blok Jadwal (Berangkat & Check-out) | pemilih tanggal & jam (tinggi ≥ `56px`) + pil otomatis durasi (`2 Hari 1 Malam`, `tabular-nums`) | bawah `20px` |
| 6 | Pemilih Kendaraan | chip/select kendaraan (`MPV`, `SUV`, `Sedan`, `Kereta`, `Pesawat`), setiap opsi ≥ `48px` | bawah `20px` |
| 7 | `VoiceSetupButton` | tombol PTT reusable dari brief `02` | bawah `24px` |
| 8 | Baris `Prev` / `Next` | `Prev` → `/setup/2`, `Next` → `/setup/4` | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Asal, tujuan, jadwal valid (`checkoutAt > departureAt`), kendaraan terpilih | Seluruh field & durasi otomatis tampil rapi | `Next` simpan `pb.setup` → `/setup/4` |
| Loading | `VoiceSetupButton` sedang memproses | Waveform aktif → `Mengisi…` | Rute (`Jakarta` → `Lembang`) & kendaraan (`MPV`) terisi + toast `sonner` |
| Error validasi | Asal/tujuan kosong, atau `checkoutAt <= departureAt` | Pesan error inline `role="alert"` di bawah field salah; fokus pindah ke field pertama yang salah | Perbaiki lalu klik `Next` |
| Offline | `navigator.onLine === false` | Banner offline global; input manual rute, jadwal, kendaraan tetap penuh berjalan | `Next` tetap lanjut `/setup/4`; tombol `/map` tetap membuka fallback offline |
| Empty | Step 3 belum diisi | Input kosong, default berangkat besok `06:00` & check-out lusa `11:00`, kendaraan `MPV` terpilih bawaan | Ketik, pilih `/map`, atau pakai suara |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Route, schedule & vehicle` | `Rute, jadwal & kendaraan` |
| Banner dari debrief | `Family roster loaded from your last trip.` | `Roster keluarga terisi dari perjalanan sebelumnya.` |
| Label asal / tujuan | `Origin` / `Destination` | `Asal` / `Tujuan` |
| Placeholder asal / tujuan | `Jakarta` / `Lembang` | `Jakarta` / `Lembang` |
| Tombol peta | `Pick route & stops on map` | `Pilih rute & stop di peta` |
| Label berangkat / check-out | `Departure` / `Check-out` | `Berangkat` / `Check-out` |
| Label kendaraan | `Vehicle` | `Kendaraan` |
| Error rute kosong | `Enter origin and destination.` | `Isi asal dan tujuan.` |
| Error jadwal | `Check-out must be after departure.` | `Waktu check-out harus setelah berangkat.` |
| Label stepper (aria) | `Step 3 of 4` | `Langkah 3 dari 4` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Input`, `Select`, `Button`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Date/time picker | `adopt/irsyadadl-intentui/src/components/ui/date-picker.tsx#L25-L76` | Adaptasi ke 12 token & ukuran sentuh ≥ `48px` (boleh padukan dengan native `datetime-local` di mobile bila lebih cepat, tetap jaga a11y) |
| Grup input rute asal/tujuan | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-group.tsx#L11-L170` | Ikon penanda asal/tujuan + tombol bersihkan ≥ `44px` |
| PTT auto-fill + toast | `VoiceSetupButton` (`02-setup-1.md`) + `adopt/emilkowalski-sonner` | Re-use jalur suara dari brief `02` |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `SetupStep3.tsx` & `RouteInputs.tsx` | Komposisi rute + ringkasan **Stop** dari `/map` + kalkulasi `durationDays` otomatis. |
| Handler `?from=debrief` | Mempertahankan data Step 1–2 di `pb.setup` sambil mengosongkan tujuan lama untuk **Trip** baru. |

## 6. Acceptance Criteria

1. **Given** `pb.setup` berisi Step 1–2, **When** `/setup/3` dibuka, **Then** stepper menunjukkan `3 / 4`, tombol `Pick route & stops on map` terlihat, dan durasi hari/malam terhitung otomatis dari jadwal.
2. **Given** `/setup/3` terbuka, **When** `Pick route & stops on map` diklik, **Then** URL berpindah ke `/map?return=/setup/3` dan isian sementara tidak hilang.
3. **Given** user kembali dari `/map` setelah memilih `Jakarta` → `Lembang` dengan 1 **Stop** (`Rest Area KM 57`), **When** `/setup/3` dirender, **Then** asal, tujuan, koordinat, chip **Stop**, dan jarak `km` langsung tampil dari `pb.setup`.
4. **Given** waktu `checkoutAt` diset lebih awal dari `departureAt`, **When** `Next` diklik, **Then** pesan error inline tampil dan URL tetap `/setup/3`.
5. **Given** seluruh field valid, **When** `Next` diklik, **Then** `pb.setup` menyimpan `origin`, `destination`, `stops`, `departureAt`, `checkoutAt`, `durationDays`, dan `vehicleType`, lalu URL menjadi `/setup/4`.
6. **Given** user datang dari `/debrief` lewat `/setup/3?from=debrief`, **When** **Screen** dibuka, **Then** banner prefill keluarga tampil dan Step 1–2 sudah terisi di `pb.setup`.
7. **Given** viewport `360×740`, **When** `/setup/3` dibuka, **Then** `scrollWidth <= 360`, semua input/tombol ≥ `44px`, dan tidak ada `transition-property: all`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `tabular-nums` pada tanggal/jam/durasi/jarak, kontras ≥ 4.5:1.
- **Satu Pintu Data:** panggilan suara lewat `lib/api.ts`; koordinat dan **Stop** tersimpan di `pb.setup`.
- **Degradasi Mulus:** bila geocode/peta tidak tersedia (offline), host tetap bisa mengetik asal & tujuan secara manual dan melanjutkan ke `/setup/4`.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Stop`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/04-setup-3/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek kalkulasi `durationDays` otomatis, error validasi `checkoutAt <= departureAt`, navigasi `/map?return=/setup/3` + pemulihan `origin`/`destination`/`stops`/`distanceKm` saat kembali, masuk lewat `/setup/3?from=debrief` menampilkan banner prefill, persistensi `pb.setup`, dan `0` console error).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (`tabular-nums` pada tanggal/durasi/jarak, tinggi input & chip kendaraan ≥ `48px`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Interaksi native date/time picker di iOS Safari vs Android Chrome:** bila coding agent memadukan input native mobile, verifikasi keyboard/tap picker di HP fisik dieskalasikan ke user.
