# 06 — Onboarding Step 4: Snack Kabin, Rencana Siap & Flashback (`/setup/4`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§6, `docs/SPEC.md` §4 P0 butir 1–2, `docs/DESIGN-SYSTEM.md` §3–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

Step 4 (terakhir) dari 4-Step Host Wizard: host memilih snack/minum kabin (`isPerishable`), meninjau cuaca live asal & tujuan, melihat **Flashback** dari perjalanan keluarga terdahulu bila `similarity >= 0.72` (lengkap dengan tombol putar cerita suara singkat) atau badge Cold-Start jujur ("Destinasi Baru") bila `< 0.72`, lalu menekan **`Buat Rencana Trip` (`POST /api/trips`)** yang menerbitkan kode 6 digit, menyimpan sesi, membersihkan `pb.setup`, dan melanjutkan ke `/connect` (atau langsung `/plan`).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/setup/4/page.tsx` | Server Component tipis yang me-render `<SetupStep4 />` |
| `components/setup/SetupStep4.tsx` | pilihan snack kabin, kartu cuaca live, kartu **Flashback** / Cold-Start, ringkasan roster & rute, CTA `POST /api/trips` |
| `components/setup/FlashbackCard.tsx` | tampilan **Flashback** (`matched: true`, badge skor kemiripan, tombol putar cerita suara TTS) vs Cold-Start jujur (`matched: false`) |
| `components/setup/WeatherPreviewCard.tsx` | kartu cuaca asal → tujuan (`--info-weather`) + ikon 3D `FluentEmoji` |

Endpoint di **Screen** ini: `GET /api/weather?origin=&destination=`, `GET /api/flashback?familyName=&destination=`, `POST /api/trips`, dan `GET /api/trips/:tripId` (saat reload dengan `pb.session.tripId` aktif) — semuanya lewat `lib/api.ts`.

Kontrak payload & sesi yang mengikat:
- **Gerbang kelengkapan 9 kunci (`isSetupComplete`):** wajib memiliki `familyName`, `displayName`, `role`, `members` (array), `origin`, `destination`, `departureAt`, `checkoutAt`, `vehicleType`. Bila belum lengkap: **0 request** saat mount, sembunyikan CTA utama, tampilkan kartu "Lengkapi langkah awal dulu" menuju `/setup/1`.
- **Fetch paralel non-blocking:** panggil `Promise.allSettled([getWeather(...), getFlashback(...)])` sekali saat mount (bila lengkap dan belum punya `pb.session.tripId`); teks `condition` cuaca & `story` **Flashback** dari server ditampilkan apa adanya (jangan diterjemahkan klien).
- **Body `POST /api/trips`:** `{ familyName, member: { displayName, role, ageGroup: "ADULT" }, members: [...], origin: { name, lat?, lng? }, destination: { name, lat?, lng? }, departureAt, checkoutAt, vehicleType, snacks, telegram }`. Kunci `snacks` memakai urutan kanonik `["susu", "buah", "snack_gurih"]` (boleh `[]`, jangan label terjemahan); `telegram` boolean (default `false`, disertai tombol cepat `Lewati dulu` untuk menyetel `false`). Simpan perubahan `snacks`/`telegram` ke `pb.setup` seketika tanpa debounce.
- **Sesi `pb.session`:** simpan tepat 3 kunci `{ tripId, code, token }` (jangan simpan `token` di `pb.setup`/cookie/`sessionStorage`). Jaga double-click CTA dengan in-flight `ref` + `disabled` + `aria-busy="true"`. Bila halaman di-reload dengan `pb.session.tripId`, panggil `GET /api/trips/:tripId` (0 `POST`); jika `404`/`401` (mock restart/token mati), panggil `clearSession()` dan kembali ke form.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header `StepShell` | stepper 4 batang (semua 4 batang `--accent-voice`), teks `4 / 4` `tabular-nums` | atas `12px`, bawah `24px` |
| 2 | Judul `h1` | `24px/1.2`, maks 2 baris ("Rencana Siap!") | bawah `20px` |
| 3 | Kartu **Flashback** / Cold-Start | radius `24px`, padding `20px`; bila `matched === true`: border `--accent-voice`, badge `--accent-voice-soft`, cerita perjalanan lalu + tombol dengar cerita (`44px`); bila `false`: badge "Destinasi Baru" tanpa cerita palsu | bawah `16px` |
| 4 | Kartu Cuaca Live | radius `20px`, latar `--surface-card`, aksen `--info-weather`, suhu & kondisi asal→tujuan + ikon 3D `FluentEmoji` | bawah `16px` |
| 5 | Pilihan Snack Kabin (`isPerishable`) & Toggle Telegram/Mi Band | 3 kartu/chip taktil (`susu`, `buah`, `snack_gurih`, tiap item ≥ `56px` dengan ikon 3D `FluentEmoji`) + sakelar opsional `Notifikasi Telegram & Mi Band` + tautan `Lewati dulu` (`telegram: false`) | bawah `16px` |
| 6 | Kartu Ringkasan **Trip** | nama keluarga, jumlah **Member**, asal→tujuan, jadwal, kendaraan + tautan edit cepat ke Step 1–3 | bawah `24px` |
| 7 | Baris `Prev` / CTA Buat **Trip** | `Prev` → `/setup/3`; CTA utama `--accent-voice` tinggi `56px` (`Buat Rencana` → `POST /api/trips` → `/connect`) | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal (**Flashback**) | `GET /api/flashback` → `matched: true` (`>= 0.72`) | Kartu **Flashback** tampil dengan cerita + tombol audio + cuaca + snack | Klik `Buat Rencana` → `POST /api/trips` → hapus `pb.setup` → `/connect` |
| Ideal (Cold-Start) | `GET /api/flashback` → `matched: false` (`< 0.72` atau `story === null`) | Badge jujur "Destinasi Baru" tampil; **sembunyikan** teks cerita, persentase skor, dan badge **Flashback** | Klik `Buat Rencana` → `/connect` |
| Loading | Mengambil cuaca / **Flashback** atau submit `POST /api/trips` | Skeleton pada kartu cuaca & **Flashback**; saat submit CTA `disabled` + `aria-busy="true"` | Snack tetap bisa dipilih saat cuaca sedang dimuat |
| Error | `/api/weather` atau `/api/flashback` gagal; atau `POST /api/trips` gagal | Gagal cuaca/flashback: kartu tampil fallback + tombol `Coba lagi` tanpa memblokir pembuatan **Trip**; gagal `POST /api/trips`: toast error `sonner` + `pb.setup` tetap utuh | Coba lagi tanpa kehilangan isian |
| Offline | `navigator.onLine === false` | Banner offline + info bahwa pembuatan **Trip** butuh koneksi; seluruh ringkasan & pilihan snack tetap tersimpan di `pb.setup` | Retry saat online |
| Empty | `pb.setup` belum punya Step 1/3 wajib | Strip pengingat + tautan langsung kembali ke langkah yang belum lengkap | Lengkapi langkah yang kurang |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Your plan is ready!` | `Rencana siap!` |
| Badge Flashback | `Past trip flashback` | `Flashback trip lalu` |
| Tombol audio Flashback | `Listen to flashback` | `Dengarkan cerita` |
| Badge Cold-Start | `New destination` | `Destinasi baru` |
| Deskripsi Cold-Start | `Built from live weather & your family profile. I'll learn from this trip for next time.` | `Disusun dari cuaca live & profil keluarga. Akan saya pelajari untuk perjalanan berikutnya.` |
| Judul snack | `Cabin snacks & drinks` | `Snack & minum kabin` |
| Opsi snack | `UHT Milk (perishable)` · `Cut Fruit (perishable)` · `Savory Snacks` | `Susu UHT (cepat basi)` · `Buah Potong (cepat basi)` · `Snack Gurih` |
| Telegram / Lewati | `Telegram & Mi Band alerts` · `Skip for now` | `Notifikasi Telegram & Mi Band` · `Lewati dulu` |
| Fallback cuaca / riwayat | `Weather unavailable` · `No trip history available.` | `Cuaca tidak tersedia` · `Riwayat tidak tersedia.` |
| Draft belum lengkap | `Finish the earlier steps first` · `Go to step 1` | `Lengkapi langkah awal dulu` · `Ke langkah 1` |
| Offline note | `Needs a connection to create the plan.` | `Butuh koneksi untuk membuat rencana.` |
| CTA utama | `Create Trip Plan` | `Buat Rencana Perjalanan` |
| CTA sibuk | `Creating trip…` | `Membuat perjalanan…` |
| Label stepper (aria) | `Step 4 of 4` | `Langkah 4 dari 4` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Badge`, `Button`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Ikon 3D matte cuaca & snack | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | Pakai aset lokal/fallback emoji unicode agar aman saat offline (lihat `RUNTIME-VERIFIED.md` #17) |
| Skeleton loading cuaca & Flashback | `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13`, `adopt/codse-animata/animata/skeleton/category-skeleton.tsx#L16-L44` | Tampil saat `GET /api/weather` dan `GET /api/flashback` berjalan |
| Pemutar cerita suara Flashback | `adopt/audiocn-ui/components/ui/audio-player.tsx#L210-L253` + `adopt/lobehub-lobe-tts` (atau `window.speechSynthesis`) | Putar cerita singkat **Flashback** sesuai bahasa `pb.lang` |
| Toast error & sukses | `adopt/emilkowalski-sonner/src/index.tsx#L604-L899` | Feedback status pembuatan **Trip** |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `SetupStep4.tsx`, `FlashbackCard.tsx`, `WeatherPreviewCard.tsx` | Komposisi pratinjau cuaca + logika ambang `>= 0.72` **Flashback** vs Cold-Start jujur. |
| Pemetaan payload `pb.setup` → `POST /api/trips` | Pengiriman roster, rute, jadwal, dan snack kabin lalu pembersihan `pb.setup` setelah sukses. |

## 6. Acceptance Criteria

1. **Given** `pb.setup` lengkap 9 kunci (`familyName: "Keluarga Pratama"`, `destination: "Lembang"`) dan `pb.session` kosong, **When** `/setup/4` dibuka dengan mock aktif, **Then** tepat 2 request paralel dikirim (`GET /api/weather` & `GET /api/flashback`, 0 `POST`), kartu **Flashback** tampil (`matched: true`, `81%`, cerita Trip Lembang Nov 2026), dan kartu cuaca tampil dengan ikon `FluentEmoji`.
2. **Given** `destination: "Surabaya"` (`similarity: 0.49`), **When** `/setup/4` dibuka, **Then** badge `New destination` / `Destinasi baru` tampil tanpa cerita `jas hujan`, tanpa angka `%`, dan tanpa badge **Flashback**.
3. **Given** user memilih snack `susu`, `snack_gurih`, lalu `buah`, **When** dicek di `pb.setup.snacks`, **Then** nilainya terurut kanonik `["susu","buah","snack_gurih"]`; **When** sakelar Telegram dinyalakan lalu `Lewati dulu` diklik, **Then** `pb.setup.telegram === false`.
4. **Given** host mengklik `Create Trip Plan` dua kali cepat, **When** `POST /api/trips` mengirim body kanonik (`origin`/`destination` sebagai objek `Place`, `snacks`, `telegram`), **Then** hanya **1** `POST /api/trips` terkirim, `pb.session` menyimpan tepat 3 kunci `{ tripId, code, token }`, `pb.setup` terhapus, dan URL pindah ke `/connect`.
5. **Given** `pb.setup` belum lengkap (hanya Step 1), **When** `/setup/4` dibuka, **Then** 0 request dikirim, CTA utama disembunyikan, dan kartu pengingat membawa ke `/setup/1`.
6. **Given** reload saat `pb.session.tripId` tidak ada di server (`404`), **When** `GET /api/trips/:tripId` gagal `404`, **Then** `clearSession()` dipanggil dan form kembali siap membuat **Trip** baru.
7. **Given** `POST /api/trips` gagal (`500` atau jaringan putus), **When** CTA diklik, **Then** toast error tampil, tombol kembali aktif, dan `pb.setup` tetap utuh; saat `GET /api/weather` gagal, fallback cuaca tampil tanpa memblokir pembuatan **Trip**.
8. **Given** DevTools `Offline`, **When** `/setup/4` dibuka, **Then** CTA `disabled` + catatan offline, pilihan snack & Telegram tetap tersimpan lokal ke `pb.setup` (0 request), dan `Prev` → `/setup/3` mempertahankan seluruh `pb.setup`.
9. **Given** viewport `360×740`, **When** `/setup/4` dibuka, **Then** `scrollWidth <= 360`, semua tombol/chip ≥ `44px`, dan tidak ada `transition-property: all`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, kontras ≥ 4.5:1, `tabular-nums` pada suhu & skor, patuh `prefers-reduced-motion`.
- **Satu Pintu Data:** semua panggilan (`weather`, `flashback`, `trips`) hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** kegagalan cuaca, TTS, atau CDN ikon `FluentEmoji` tidak pernah memblokir pembuatan **Trip**.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Flashback`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/06-setup-4/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek 0 request bila `isSetupComplete` false, tepat 2 request paralel `GET /weather` & `GET /flashback` saat lengkap, **Flashback** `81%` untuk `Lembang` vs Cold-Start bersih tanpa `%`/cerita untuk `Surabaya`, urutan kanonik `snacks`, toggle Telegram + `Lewati dulu`, double-click CTA hanya mengirim 1 `POST /api/trips`, `pb.session` tepat 3 kunci, pemulihan reload `404`/`401`, dan mode `Offline`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (kontras badge cuaca/flashback ≥ 4.5:1, `tabular-nums`, tombol ≥ `44px`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Kejelasan pemutaran suara cerita Flashback (TTS) di speaker fisik Safari iOS / Android:** uji otomatis memverifikasi trigger pemutar/API tanpa error; kualitas audio di speaker HP nyata dilaporkan sebagai `MANUAL-TEST-REQUIRED`.
