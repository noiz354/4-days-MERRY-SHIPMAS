# 09 — DRAFT Planner Ramah ADHD (`/plan`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§2/§6/§9, `docs/adhd-draft-system.md` (seluruhnya), `docs/SPEC.md` §4 P0 butir 3, `docs/DESIGN-SYSTEM.md` §3–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** khusus **Phase** `DRAFT` untuk **Member** `ADULT` (sesuai `docs/adhd-draft-system.md`): memutus *blank-page paralysis* dan *choice overload* dengan **Instant 80% Draft** (`POST /api/trips/:tripId/plan/generate`), **Zero-Friction Voice Brain-Dump** (`POST /api/trips/:tripId/plan/brain-dump`), **Chunked Tabs** (`Wajib 6` | `Kabin` | `Bagasi` | `Kendaraan` | `Dari Trip Lalu`), **Core-6 Must-Have Gate**, **Single-Owner Enforcement** (tiap item wajib punya 1 pemilik), pintasan edit rute di `/map`, kolaborasi real-time antar HP pasangan via SSE, serta 1 tombol saklar **`Mulai Packing Sekarang`** (`PATCH /api/trips/:tripId/phase` → `PRE_DEPARTURE` → `/trip`).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/plan/page.tsx` | Server Component tipis yang me-render `<PlanScreen />` |
| `components/plan/PlanScreen.tsx` | header rute + progres Core-6 Gate, Chunked Tabs, daftar item ringkas (ubah jumlah/pemilik/**Zone**/**Offload Policy**/hapus), CTA `Mulai Packing` |
| `components/plan/CoreSixGate.tsx` | bar progres 6 barang wajib + kartu validasi positif saat 6/6 aman |
| `components/plan/BrainDumpBar.tsx` | tombol PTT `Voice Brain-Dump` (`lobe-tts` + `audiocn-ui` + `localWhisper`) + input tambah cepat 1 baris |
| `components/plan/DraftItemRow.tsx` | baris item taktil dengan ikon 3D `FluentEmoji`, stepper `-/+` kuantitas, pemilih pemilik & **Zone**, badge "Dari Trip Lalu", tombol hapus |

Endpoint di **Screen** ini: `GET /api/trips/:tripId`, `POST /api/trips/:tripId/plan/generate`, `POST /api/trips/:tripId/plan/brain-dump`, `POST /api/trips/:tripId/items`, `PATCH /api/trips/:tripId/items/:itemId`, `DELETE /api/trips/:tripId/items/:itemId`, `PATCH /api/trips/:tripId/phase`, dan SSE `GET /api/trips/:tripId/events` — semuanya lewat `lib/api.ts`.

Kontrak guard, predikat tab & mutasi yang mengikat:
- **Urutan guard mount (0 write request bila gagal):** (1) tanpa `pb.session` → `router.replace("/")` (0 request); (2) `GET /api/trips/:tripId` gagal `401`/`404` → `clearSession()` + `router.replace("/")`; (3) `me.ageGroup !== "ADULT"` (kecuali `SENIOR` bila diizinkan mock) → `router.replace("/kid")`; (4) `trip.phase !== "DRAFT"` → `router.replace(phase === "COMPLETED" ? "/debrief" : "/trip")`. Bila mutasi apa pun mengembalikan `403 ROLE_LOCKED` → `router.replace("/kid")` tanpa toast dan tanpa state usang.
- **Predikat 5 Chunked Tabs pada daftar item penuh (1 item boleh muncul di lebih dari 1 tab; tab dengan hitungan `0` tetap ditampilkan):**
  1. `Wajib 6` (`CORE`, default mount): `isCoreMustHave === true` (seed: `6`)
  2. `Kabin` (`CABIN`): `storageZone === "CABIN" || storageZone === "PERSONAL_BAG"` (seed: `5`)
  3. `Bagasi` (`TRUNK`): `storageZone === "TRUNK" || storageZone === "ROOM"` (seed: `5`)
  4. `Kendaraan` (`VEHICLE`): `offloadPolicy === "STAY_IN_VEHICLE"` (seed: `4`; `CHECKOUT_ONLY` tampil di `Bagasi` sebagai chip read-only `Kebijakan khusus`)
  5. `Dari Trip Lalu` (`PAST`): `fromPastTrip === true` (seed: `1`)
- **Single-field optimistic `PATCH` + revert:** kirim hanya field yang berubah (`{"quantity": n}` batas `1–99` dengan `−` disabled di `1` & `+` di `99`, `{"assignedTo"}`, `{"storageZone"}`, atau `{"offloadPolicy"}`); terapkan optimistik dan kembalikan ke nilai sebelumnya + toast error bila gagal.
- **Konfirmasi hapus inline 2-langkah:** klik 1 mengubah kontrol baris menjadi `Hapus` / `Batal` (**0 request**); klik `Hapus` mengirim `DELETE` → `204`.
- **Generate race & `409`:** jaga `POST /plan/generate` dengan `generateRef`; `409 ALREADY_GENERATED` ditangani diam-diam (tanpa toast error, lakukan 1 `GET /trips/:id`); `409 NOT_DRAFT` langsung `router.replace("/trip")`.
- **Core-6 Gate:** metrik `n` = jumlah item dengan `isCoreMustHave === true` (`role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={n}`), dinamis bila item inti dihapus, dan CTA `Mulai Packing` tetap dapat diklik meski `< 6`.
- **Tambah manual & Brain-Dump:** tambah manual mengirim 6 field kanonik `{ name, assignedTo: me.id, category: "ESSENTIAL", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", quantity: 1 }` lalu mengosongkan input & mengembalikan fokus; Brain-Dump menonaktifkan kirim saat `< 2` karakter dan mempertahankan teks bila gagal.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header **Trip** | nama rute + kode 6 digit (`tabular-nums`) + tombol pintasan `/map?return=/plan&tripId=...` & `/connect` (`44×44 px`) | atas `12px`, bawah `16px` |
| 2 | Kartu `CoreSixGate` | radius `24px`, padding `16px`, bar progres `Wajib 6` (`animata/Progress`), menampilkan status validasi positif saat 6/6 siap | bawah `16px` |
| 3 | `BrainDumpBar` | tombol oranye `--accent-voice` `Tahan untuk Brain-Dump Suara` (`56px`, dengan `LiveWaveform` saat merekam) + input tambah cepat opsional | bawah `16px` |
| 4 | Chunked Tabs | tab horizontal dengan indikator shared-layout (`Wajib 6`, `Kabin`, `Bagasi`, `Kendaraan`, `Dari Trip Lalu`), tinggi tiap tab ≥ `44px` | bawah `16px` |
| 5 | Daftar `DraftItemRow` | daftar kartu item (`gap 10px`), tiap item menampilkan ikon `FluentEmoji`, nama, kuantitas `-/+` (`44×44 px`), chip pemilik (`Ayah`/`Ibu`/`Anak`), **Zone** & **Offload Policy**, badge `Dari Trip Lalu` bila `fromPastTrip`, tombol hapus (`44×44 px`) | bawah `24px` |
| 6 | CTA `Mulai Packing Sekarang` | tombol full width tinggi `60px`, radius `16px`, `--action-done` teks putih (aktif penuh saat Core-6 terpenuhi; tetap bisa ditekan dengan konfirmasi ringan bila < 6) | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Draft punya item + Core-6 terpantau | Tab chunked rapi, edit/brain-dump/SSE handoff toast aktif | Klik `Mulai Packing Sekarang` → `PATCH phase` → `/trip` |
| Loading | `plan/generate` atau `plan/brain-dump` sedang berjalan | Skeleton kartu kategori (`CategorySkeleton`) + tombol `aria-busy="true"` | Item baru muncul dengan animasi halus |
| Error | AI/brain-dump gagal atau `PATCH` item gagal | Toast error `sonner` + tombol `Coba lagi`; tambah item manual tetap terbuka | Lanjut edit manual tanpa kehilangan state |
| Offline | `navigator.onLine === false` | Banner offline; daftar draft dari cache terbaca; brain-dump lokal pakai `localWhisper` atau antre saat online | Edit ditandai pending sync |
| Empty | Draft baru (`items.length === 0`) | Kartu ajakan 1-tap **`Buat Draft 80% Instan`** (`POST /plan/generate`) + tombol `Brain-Dump Suara` | 1 tap mengisi 10 item awal (6 `isCoreMustHave`) |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Trip planner` | `Rencana perjalanan` |
| Kartu kosong CTA | `Generate instant 80% draft` | `Buat draf 80% instan` |
| Core-6 aman | `Core 6 essentials covered — everything else is optional.` | `Inti 6 barang wajib aman — sisanya opsional, siap mulai kapan saja.` |
| Core-6 progres & footer | `{n} / 6 essentials ready` · `{total} items · {core} essentials` | `{n} / 6 inti siap` · `{total} barang · {core} inti` |
| Konfirmasi hapus inline | `Delete this item?` · `Delete` · `Cancel` | `Hapus barang ini?` · `Hapus` · `Batal` |
| Tab kosong & Policy | `Nothing in this tab yet. Add one below.` · `Special policy` | `Belum ada barang di tab ini. Tambah satu di bawah.` · `Kebijakan khusus` |
| Tombol Brain-Dump | `Hold to voice brain-dump` | `Tahan untuk brain-dump suara` |
| Tab chunked | `Core 6` · `Cabin` · `Trunk` · `Vehicle` · `Past Trip` | `Wajib 6` · `Kabin` · `Bagasi` · `Kendaraan` · `Dari Trip Lalu` |
| Badge trip lalu | `From past trip` | `Dari trip lalu` |
| Handoff toast SSE | `{name} updated the plan.` | `{name} memperbarui rencana.` |
| CTA kunci draft | `Start Packing Now` | `Mulai Packing Sekarang` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Input`, `Select`, `Button`, `Badge`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Indikator tab shared-layout | `adopt/codse-animata/animata/navigation/nav-tabs.tsx#L26-L45` | Transisi pill halus antar Chunked Tabs; patuh `prefers-reduced-motion` |
| Progress bar Core-6 Gate | `adopt/codse-animata/animata/graphs/progress.tsx#L15-L67` | Warna `--action-done` saat 6/6 tercapai, `--accent-voice` saat progres |
| Ikon 3D tiap barang | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | Ikon seragam per `iconKey` + fallback unicode saat offline |
| Voice Brain-Dump PTT + Whisper | `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79`, `adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375`, `adopt/huggingface-transformers.js-examples/realtime-whisper-webgpu/src/worker.js#L14-L101` | Rekam suara 5 detik → transkripsi/kirim ke `POST /plan/brain-dump` |
| Skeleton & handoff toast SSE | `adopt/codse-animata/animata/skeleton/category-skeleton.tsx#L16-L44`, `adopt/emilkowalski-sonner` | Loading draft + notifikasi edit pasangan via SSE |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `CoreSixGate.tsx` & filter Chunked Tabs | Pengelompokan item berdasarkan `isCoreMustHave`, `storageZone`, `category`, dan `fromPastTrip`. |
| `DraftItemRow.tsx` | Editor cepat kuantitas, pemilik tunggal, **Zone**, dan **Offload Policy** tanpa form panjang. |
| Guard `ADULT` & `phase !== 'DRAFT'` | Mengalihkan `KID` ke `/kid`, atau mengalihkan ke `/trip` bila **Phase** sudah melampaui `DRAFT`. |

## 6. Acceptance Criteria

1. **Given** tanpa `pb.session`, **When** `/plan` dibuka, **Then** redirect ke `/` dengan 0 request; **Given** `KID` membuka `/plan`, **Then** redirect `/kid` (0 write); **Given** `phase === "PRE_DEPARTURE"` / `"COMPLETED"`, **Then** redirect `/trip` / `/debrief` (0 write).
2. **Given** **Trip** baru di **Phase** `DRAFT` dengan 0 item, **When** tombol `Generate instant 80% draft` diklik, **Then** `POST /api/trips/:tripId/plan/generate` mengembalikan 10 item dengan hitungan 5 tab tepat `6 / 5 / 5 / 4 / 1` (tab `Wajib 6` aktif, `Dokumen & STNK` muncul lintas tab, `409 ALREADY_GENERATED` memulihkan lewat 1 `GET` tanpa toast error).
3. **Given** `/plan` terbuka, **When** user mengirim Brain-Dump `"colokan dan popok bayi"` (suara atau teks), **Then** `POST /api/trips/:tripId/plan/brain-dump` menambahkan `Charger cadangan` dan `Popok` (`quantity: 8`) dan total naik `10 → 12`.
4. **Given** item ada di daftar, **When** user klik `+` kuantitas (batas `1–99`), ubah pemilik, atau ubah **Zone**, **Then** `PATCH` single-field terkirim optimistik, terbarui ke tab kedua via SSE + handoff toast, dan otomatis revert + toast error bila jaringan gagal.
5. **Given** tombol hapus diklik 1× pada item, **When** konfirmasi inline `Hapus`/`Batal` muncul, **Then** 0 request `DELETE` dikirim; klik `Hapus` mengirim `DELETE` → `204` dan menurunkan hitungan tab serta `CoreSixGate` (CTA `Start Packing Now` tetap aktif meski `5 / 6`).
6. **Given** **Phase** `DRAFT` siap, **When** `Start Packing Now` diklik, **Then** `PATCH /api/trips/:tripId/phase` (`{"to":"PRE_DEPARTURE"}`) sukses dan URL pindah ke `/trip`.
7. **Given** viewport `360×740`, **When** `/plan` dibuka, **Then** `scrollWidth <= 360`, tablist memakai `role="tablist"`/`role="tab"` dengan `overflow-x-auto`, dan semua tombol `-/+`/hapus ≥ `44×44 px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `tabular-nums` pada angka kuantitas & counter tab, sentuh ≥ `44×44 px`.
- **Satu Pintu Data:** semua mutasi draft & SSE hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** bila AI brain-dump atau mikrofon gagal, input tambah manual 1 baris tetap bekerja penuh tanpa hambatan.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Phase`, `Zone`, `Offload Policy`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/09-plan/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek 4 guard mount: tanpa sesi → `/`, `KID` → `/kid`, `PRE_DEPARTURE` → `/trip`, `COMPLETED` → `/debrief`; `POST /plan/generate` menghasilkan hitungan tepat 5 tab `6 / 5 / 5 / 4 / 1` + pemulihan `409 ALREADY_GENERATED`; Brain-Dump `"colokan dan popok bayi"` menaikkan total `10 → 12`; single-field optimistic `PATCH` + revert saat gagal; batas kuantitas `1–99`; konfirmasi hapus inline 2 langkah → `204`; sinkronisasi SSE 2 tab + handoff toast; dan `Mulai Packing` → `PRE_DEPARTURE` → `/trip`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (`role="tablist"`/`role="tab"`/`role="progressbar"`, semua tombol `-/+`/hapus ≥ `44×44 px`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Voice Brain-Dump dari ucapan bebas multi-barang di mikrofon HP fisik (termasuk mode offline `localWhisper`):** uji otomatis memverifikasi payload teks/fake-audio ke `/plan/brain-dump`; pengucapan alami di HP nyata dilaporkan sebagai `MANUAL-TEST-REQUIRED`.
