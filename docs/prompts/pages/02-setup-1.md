# 02 — Onboarding Step 1: Identitas & Nama Keluarga (`/setup/1`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (token §3, Power Features §4, adapter `lib/api.ts` §5, Guardrail §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§6, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§4, `docs/adr/0001`–`0003`.

## 1. Tujuan

Step 1 dari 4-Step Host Wizard: host mengisi nama keluarga, nama panggilannya, dan perannya (`Ayah` / `Ibu` / `Dewasa Lainnya`), atau cukup menekan tombol **"Isi via Suara"** (rekam PTT nyata lewat `lobe-tts` + `audiocn-ui` + fallback `localWhisper` → `POST /api/voice`) untuk mengisi otomatis draft onboarding. Isian disimpan ke `localStorage` kunci `pb.setup` sehingga refresh di tengah wizard tidak mengembalikan host ke awal. **Trip** baru dibuat di `/setup/4` lewat `POST /api/trips`.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/setup/1/page.tsx` | Server Component tipis yang me-render `<SetupStep1 />` |
| `components/setup/StepShell.tsx` | shell wizard bersama untuk `/setup/1`–`/setup/4`: header `N / 4` + stepper 4 batang + baris `Prev`/`Next` |
| `components/setup/VoiceSetupButton.tsx` | tombol PTT "Isi via Suara" reusable untuk `/setup/1`–`/setup/4` (`useAudioRecorder` + `LiveWaveform` + fallback `localWhisper` + `POST /api/voice`) |
| `components/setup/SetupStep1.tsx` | **Screen** Step 1: 2 field teks, segmented peran, `VoiceSetupButton`, validasi inline, toast `sonner` |
| `lib/setup-draft.ts` | tipe `SetupDraft` lengkap (Step 1–4 + `lastStep`), `loadDraft()`, `saveDraft()`, `clearDraft()`, `validateStep1()` |

Endpoint di **Screen** ini: `POST /api/voice` (hanya saat user menekan "Isi via Suara", lewat `lib/api.ts`). Bahasa mengikuti `pb.lang` dari brief `01-entry.md`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header `StepShell` | `flex items-center justify-between`, tinggi `44px`; kiri stepper 4 batang (`gap 8px`, tiap batang `4px` `rounded-full`, `flex-1`), kanan teks `1 / 4` `13px` 600 `tabular-nums` | atas `12px`, bawah `24px` |
| 2 | Judul `h1` | `24px/1.2`, maks 2 baris | bawah `24px` |
| 3 | Field 1 (Nama keluarga) | label `13px` 600 + input tinggi `56px`, radius `16px`, border `--border-input`, latar `--surface-card`, padding `0 16px`, teks `16px`; error inline `13px` `--alert-missing` di bawahnya | label→input `8px`, field→field `24px` |
| 4 | Field 2 (Nama kamu) | sama dengan #3 | bawah `24px` |
| 5 | Segmented peran | 3 item sama lebar (`Ayah` \| `Ibu` \| `Dewasa Lainnya`), tinggi `56px`, radius `16px` di sisi luar; terpilih `--accent-voice-soft` teks `#9A3412` border `--accent-voice`, tak terpilih transparan + `--border-input` | bawah `24px` |
| 6 | Tombol `VoiceSetupButton` | tombol full width, tinggi `56px`, radius `16px`, latar `--accent-voice-soft` teks `#9A3412` `15px` 600; saat merekam menampilkan `LiveWaveform` mini oranye & timer `tabular-nums` | bawah `24px` |
| 7 | Baris `Prev` / `Next` | grid 2 kolom `1fr 1fr`, `gap 12px`; tinggi `56px`, radius `16px`, teks `16px` 600; `Prev` `--action-later` teks `#2D2D30`, `Next` `--accent-voice` teks putih | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | `pb.setup` berisi Step 1 valid | 2 field terisi, 1 peran terpilih, `Next` aktif | `Next` validasi → simpan `pb.setup` → `/setup/2` |
| Loading / Recording | "Isi via Suara" ditekan/ditahan | Merekam audio (`LiveWaveform` aktif + haptic `[20]`) lalu status `Mengisi…` (`aria-busy="true"`) saat memanggil `lib/api.ts` `voiceSetupFill()` | Draft Step 1–4 terisi, toast sukses `sonner` tampil, user bebas menyunting |
| Error validasi | `Next` diklik saat field kosong / `< 2` / `> 40` char | Pesan inline `role="alert"` di bawah field salah; fokus pindah ke field salah pertama | Perbaiki lalu klik `Next` |
| Error mic / voice API | Izin mikrofon ditolak atau `POST /api/voice` gagal | Toast `sonner` informatif + fallback input manual tetap aktif (bila `localWhisper` aktif saat offline, coba transkripsi lokal) | User lanjut mengetik manual tanpa macet |
| Offline | `navigator.onLine === false` | Banner offline global tampil; seluruh input, validasi, penyimpanan `pb.setup`, dan `Next` → `/setup/2` tetap jalan 100% lokal. Bila `localWhisper` `ON`, tombol suara memakai transkripsi lokal atau menampilkan info fallback | Navigasi wizard tidak terblokir |
| Empty | `pb.setup` kosong | Field kosong, peran `Ayah` terpilih bawaan, `1 / 4` | Ketik manual atau gunakan "Isi via Suara" |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Your name and family` | `Nama kamu dan keluarga` |
| Label field 1 | `Family name` | `Nama keluarga` |
| Placeholder field 1 | `Pratama family` | `Keluarga Pratama` |
| Label field 2 | `Your name` | `Nama kamu` |
| Placeholder field 2 | `First name` | `Nama panggilan` |
| Segmen 1 | `Dad` | `Ayah` |
| Segmen 2 | `Mom` | `Ibu` |
| Segmen 3 | `Other adult` | `Dewasa Lainnya` |
| Tombol suara (idle) | `Hold to fill by voice` | `Tahan untuk isi via Suara` |
| Tombol suara (rekam) | `Listening… release to fill` | `Mendengarkan… lepas untuk isi` |
| Tombol suara (sibuk) | `Filling…` | `Mengisi…` |
| Toast sukses | `Voice filled your trip details. Change anything you like.` | `Suara sudah mengisi data perjalanan. Ubah bila perlu.` |
| Toast mic ditolak | `Microphone blocked. You can type your details below.` | `Izin mikrofon ditolak. Isi manual di bawah.` |
| Error nama kosong | `Enter a name.` | `Isi nama.` |
| Error nama > 40 karakter | `Use 40 characters or fewer.` | `Maksimal 40 karakter.` |
| Tombol kiri / kanan | `Prev` / `Next` | `Prev` / `Next` |
| Label stepper (aria) | `Step 1 of 4` | `Langkah 1 dari 4` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Input`, `ToggleGroup`, `Button`) **bebas dipilih coding agent** dari `adopt/*` (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` yang dipakai **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Indikator stepper 4 langkah | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/stepper.tsx#L77-L477` | Rujukan stepper informatif `1 / 4` (sesuaikan warna ke `--accent-voice` & `--action-later`) |
| Rekam audio PTT blob | `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79`, `src/core/utils/getRecordMineType.ts#L1-L23` | Rekam lintas browser saat tombol ditahan; lepas → kirim blob base64 ke `lib/api.ts` `voiceSetupFill()` |
| Waveform & status mic | `adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375`, `hooks/use-microphone.ts#L5-L103` | Visual gelombang suara live saat merekam + 6 state mic; patuh `prefers-reduced-motion` |
| Transkripsi offline (`localWhisper`) | `adopt/huggingface-transformers.js-examples/realtime-whisper-webgpu/src/worker.js#L14-L101` | **Power Feature** default `ON`, lazy-loaded Web Worker saat PTT digunakan dalam mode offline/browser-STT; fallback ke kirim blob langsung ke `POST /api/voice` atau input manual |
| Toast konfirmasi & error | `adopt/emilkowalski-sonner/src/index.tsx#L604-L899` | Pakai `toast.success` / `toast.error` dari `Toaster` global brief `01` |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `components/setup/StepShell.tsx` | Shell wizard 4 langkah (`Prev`/`Next` + header progres) yang dipakai bersama oleh `/setup/1`–`/setup/4`. |
| `lib/setup-draft.ts` | Skema `SetupDraft` lengkap (Step 1–4) dan persistensi `localStorage` (`pb.setup`). |
| `components/setup/VoiceSetupButton.tsx` | Komposisi PTT + `LiveWaveform` + `lib/api.ts` (`POST /api/voice`) + pengisian otomatis `SetupDraft`. |
| Validasi 2–40 karakter | Aturan domain field nama pada Step 1. |

## 6. Acceptance Criteria

1. **Given** `npm run dev` dan storage bersih, **When** `/setup/1` dibuka, **Then** teks `1 / 4` dan 4 batang stepper tampil (batang pertama `--accent-voice`), peran `Ayah` terpilih bawaan, dan console bersih.
2. **Given** `/setup/1` terbuka, **When** `Prev` diklik, **Then** URL kembali ke `/`.
3. **Given** kedua field kosong, **When** `Next` diklik, **Then** dua error inline `role="alert"` tampil, URL tetap `/setup/1`, dan fokus pindah ke input `Family name`.
4. **Given** `Family name` berisi 41 karakter dan `Your name` valid, **When** `Next` diklik, **Then** hanya error batas 40 karakter pada field pertama tampil dan fokus berada di field itu.
5. **Given** `Family name` = `Keluarga Pratama`, `Your name` = `Ayah`, peran = `ayah`, **When** `Next` diklik, **Then** URL menjadi `/setup/2` dan `pb.setup` di `localStorage` menyimpan ketiga nilai tersebut; reload `/setup/1` memulihkan nilai yang sama.
6. **Given** mock server aktif dan izin mic diberikan (atau simulasi klik/lepas PTT), **When** `VoiceSetupButton` ditekan dan dilepas, **Then** `LiveWaveform` aktif selama merekam, 1 request `POST /api/voice` dikirim lewat `lib/api.ts`, draft terisi (`Keluarga Pratama`, `Ayah`, `ayah` + pra-isi Step 2–4), dan toast `sonner` muncul.
7. **Given** izin mic ditolak browser, **When** `VoiceSetupButton` ditekan, **Then** toast informatif tampil tanpa crash dan kedua field teks tetap bisa diisi manual.
8. **Given** DevTools `Offline`, **When** field diisi manual dan `Next` diklik, **Then** draft tetap tersimpan di `pb.setup` dan URL berpindah ke `/setup/2` tanpa error.
9. **Given** viewport `360×740`, **When** `/setup/1` dibuka, **Then** `document.documentElement.scrollWidth <= 360`, semua input/tombol ≥ `44px`, urutan `Tab` logis dengan ring fokus `2px`, dan tidak ada `transition-property: all`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, target sentuh ≥ 44×44 px, kontras ≥ 4.5:1, fokus keyboard terlihat, dan hentikan animasi `LiveWaveform` saat `prefers-reduced-motion: reduce`.
- **Satu Pintu Data:** panggilan suara hanya lewat `lib/api.ts` (`voiceSetupFill()` → `POST /api/voice`), berfungsi identik di mode `mock` maupun `live`.
- **Degradasi Mulus:** izin mikrofon ditolak, perangkat tanpa WebGPU/Whisper, atau mode offline tidak pernah memblokir host mengetik manual dan melanjutkan wizard.
- **Persistensi Aman:** `pb.setup` tidak dihapus saat unmount, `Escape`, atau reload; hanya dibersihkan di `/setup/4` setelah `POST /api/trips` sukses.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/02-setup-1/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek validasi kosong & 41 karakter + pindah fokus ke field salah pertama, persistensi `pb.setup` lintas reload, `Prev` → `/`, `Next` → `/setup/2`, simulasi `POST /api/voice` dengan fake media stream Chrome, penolakan izin mic, mode `Offline`, `prefers-reduced-motion: reduce`, dan `0` console error).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (semua input/tombol ≥ 44px, `role="alert"` pada error inline, urutan `Tab`, kontras ≥ 4.5:1).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Kualitas rekaman mikrofon nyata & transkripsi `localWhisper` (WebGPU/WASM) di HP/Safari iOS:** uji otomatis memakai fake media stream & mock `POST /api/voice`; akurasi penangkapan suara asli dan kecepatan unduh/inferensi Whisper di perangkat fisik wajib dilaporkan ke user untuk uji manual.
