# 03 — Onboarding Step 2: Roster Keluarga & Kebutuhan Khusus (`/setup/2`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§6, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

Step 2 dari 4-Step Host Wizard: host menambahkan **Member** lain yang ikut **Trip** (pasangan, anak, balita, lansia — maksimal 7 tambahan, total 8 **Member** sesuai `mock/server.mjs`) beserta kelompok usia (`ADULT` / `KID` / `TODDLER` / `SENIOR`) dan chip kebutuhan khusus (*mabuk darat*, *alergi*, *jadwal susu/obat*, *stroller*). Semua perubahan tersimpan langsung ke `pb.setup` di `localStorage`; tombol `VoiceSetupButton` tetap tersedia untuk mengisi roster lewat suara.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/setup/2/page.tsx` | Server Component tipis yang me-render `<SetupStep2 />` |
| `components/setup/SetupStep2.tsx` | daftar kartu **Member** dinamis, form tambah cepat, chip kebutuhan khusus, `StepShell`, `VoiceSetupButton` |
| `components/setup/MemberCard.tsx` | kartu ringkas tiap **Member** (nama, peran, kelompok usia, chip kebutuhan khusus, tombol hapus ≥ `44×44 px`) |
| `components/setup/SpecialNeedsChips.tsx` | pemilih multi-chip kebutuhan khusus (`tag-group` dari `adopt/`) |

Endpoint di **Screen** ini: `POST /api/voice` (hanya saat `VoiceSetupButton` digunakan, lewat `lib/api.ts`).

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header `StepShell` | stepper 4 batang (batang 1–2 `--accent-voice`), teks `2 / 4` `tabular-nums` | atas `12px`, bawah `24px` |
| 2 | Judul `h1` + subjudul | `24px/1.2` + `15px/1.5` (info host dari Step 1 ditampilkan sebagai kartu terkunci paling atas) | bawah `20px` |
| 3 | Daftar kartu **Member** | daftar vertikal (`gap 12px`), tiap kartu radius `20px`, latar `--surface-card`, padding `16px`; memuat nama, peran (`Ibu` / `Anak` / `Lainnya`), kelompok usia (`ADULT`/`KID`/`TODDLER`/`SENIOR`), chip kebutuhan khusus, dan tombol hapus `44×44 px` | bawah `16px` |
| 4 | Kartu "Tambah anggota" | tombol/panel tambah **Member** cepat (`min-h-[56px]`, radius `16px`, border dashed `--border-input`); bila sudah 7 tambahan tampil info batas maks 8 | bawah `20px` |
| 5 | `VoiceSetupButton` | tombol PTT reusable dari brief `02` | bawah `24px` |
| 6 | Baris `Prev` / `Next` | dari `StepShell`: `Prev` → `/setup/1`, `Next` → `/setup/3` | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Host + 1–7 **Member** di `pb.setup` | Kartu host terkunci + kartu tiap **Member** + chip kebutuhan khusus aktif | Edit/hapus/tambah **Member**, klik `Next` → `/setup/3` |
| Loading | `VoiceSetupButton` mengirim rekaman | Waveform aktif lalu status `Mengisi…` | Roster terisi otomatis (`Ibu`, `Anak` + `mabuk-darat`), toast `sonner` tampil |
| Error validasi | Nama **Member** baru kosong / `> 40` char, atau `> 7` tambahan | Error inline `role="alert"` pada kartu terkait | Fokus ke input yang salah |
| Offline | `navigator.onLine === false` | Banner offline global; seluruh edit roster tetap berjalan lokal di `pb.setup` | `Next` tetap lanjut ke `/setup/3` |
| Empty | Belum ada tambahan selain host | Tampil kartu host + 1 kartu ajakan "Tambah anggota keluarga" (host solo tetap boleh klik `Next`) | Tambah **Member** atau langsung `Next` |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Who's coming along?` | `Siapa saja yang ikut?` |
| Subjudul | `Add family members and special needs so cards match each person.` | `Tambah anggota keluarga dan kebutuhan khusus agar kartu tepat sasaran.` |
| Badge host | `Host (You)` | `Host (Kamu)` |
| Tombol tambah | `Add family member` | `Tambah anggota keluarga` |
| Label nama | `Name` | `Nama` |
| Label usia | `Age group` | `Kelompok usia` |
| Opsi usia | `Adult` / `Kid` / `Toddler` / `Senior` | `Dewasa` / `Anak` / `Balita` / `Lansia` |
| Chip kebutuhan | `Motion sickness` · `Allergy` · `Milk/meds schedule` · `Stroller` | `Mabuk darat` · `Alergi` · `Jadwal susu/obat` · `Stroller` |
| Error batas maks | `Maximum 8 members per trip.` | `Maksimal 8 anggota per perjalanan.` |
| Label hapus (aria) | `Remove {name}` | `Hapus {name}` |
| Label stepper (aria) | `Step 2 of 4` | `Langkah 2 dari 4` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Input`, `Card`, `Select`, `Button`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Multi-select chip kebutuhan khusus | `adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L16-L60` | Adaptasi ke 12 token (`--accent-voice-soft` saat terpilih); mendukung pilihan ganda + tag kustom |
| Pola daftar dinamis tambah/hapus | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L46-L160` | Pola state array tambah/hapus dengan validasi per baris |
| PTT auto-fill + toast | `VoiceSetupButton` (`02-setup-1.md`) + `adopt/emilkowalski-sonner` | Re-use modul PTT (`lobe-tts` + `audiocn-ui` + `localWhisper`) |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `SetupStep2.tsx` & `MemberCard.tsx` | Komposisi kartu roster dengan batasan 1 host + maks 7 **Member** dan penyimpanan ke `pb.setup`. |
| Pemetaan peran & kelompok usia | Aturan domain penentuan hak `ADULT` vs `KID`/`TODDLER`. |

## 6. Acceptance Criteria

1. **Given** `pb.setup` berisi data Step 1, **When** `/setup/2` dibuka, **Then** stepper menunjukkan `2 / 4`, kartu host tampil terkunci di atas, dan tombol `Add family member` terlihat (tinggi ≥ `44px`).
2. **Given** `/setup/2` terbuka, **When** user menambah `Ibu` (`ADULT`) dan `Anak` (`KID`) lalu memilih chip `Mabuk darat` untuk `Anak`, **Then** `pb.setup.members` menyimpan kedua **Member** beserta `specialNeeds: ["mabuk-darat"]`, dan reload halaman memulihkan keduanya utuh.
3. **Given** 2 **Member** tambahan ada di daftar, **When** tombol hapus pada satu **Member** diklik, **Then** kartu terhapus, fokus berpindah aman ke tombol tambah/kartu berikutnya, dan `pb.setup` ikut terbarui.
4. **Given** sudah ada 7 **Member** tambahan (total 8 termasuk host), **When** user mencoba menambah lagi, **Then** pesan batas maksimal 8 tampil dan tombol tambah dinonaktifkan.
5. **Given** `pb.setup` Step 2 kosong (solo host), **When** `Next` diklik, **Then** URL pindah ke `/setup/3` tanpa error; **When** `Prev` diklik dari `/setup/2`, **Then** URL kembali ke `/setup/1` tanpa menghapus data.
6. **Given** mock aktif, **When** `VoiceSetupButton` ditekan dan dilepas, **Then** `POST /api/voice` mengisi roster `Ibu` & `Anak` (`mabuk-darat`) dan toast `sonner` muncul.
7. **Given** viewport `360×740`, **When** `/setup/2` dibuka dengan 4 **Member**, **Then** `scrollWidth <= 360`, seluruh chip & tombol hapus ≥ `44px`, dan navigasi keyboard `Tab` menyorot setiap kontrol dengan ring `2px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, sentuh ≥ `44×44 px`, chip punya `aria-pressed`/`aria-selected`, kontras ≥ 4.5:1.
- **Satu Pintu Data:** panggilan suara lewat `lib/api.ts`; data roster lokal hanya lewat `lib/setup-draft.ts`.
- **Degradasi Mulus:** tanpa mic atau saat offline, seluruh pengelolaan roster manual berjalan 100% normal.
- **Kosakata Kanonik:** gunakan `Member`, `Trip`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/03-setup-2/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek kartu host terkunci, tambah 2 **Member** + chip `mabuk-darat` + persistensi reload di `pb.setup`, hapus 1 **Member** + perpindahan fokus aman, batas maksimal 8 **Member**, solo host tetap bisa `Next` → `/setup/3`, `Prev` → `/setup/1`, mode `Offline`, dan `0` console error).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (chip punya `aria-pressed`/`aria-selected`, tombol hapus ≥ `44×44 px`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Pengisian roster via suara asli (`VoiceSetupButton`) dengan bahasa Indonesia campuran di mikrofon fisik:** uji otomatis cukup verifikasi jalur request/response mock `POST /api/voice`; akurasi ekstraksi suara nyata dieskalasikan ke user.
