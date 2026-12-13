# 08 — Gabung Trip dengan Kode 6 Digit (`/join`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3, §5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§7, `docs/SPEC.md` §4 P0 butir 1, `docs/DESIGN-SYSTEM.md` §3–§5 butir 1, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** 1-langkah untuk **Member** keluarga lain (Ibu, Anak, Dewasa Lainnya) bergabung ke **Trip** aktif (pecahan `06a` dari Artboard 06): masukkan kode 6 digit (atau otomatis terisi dari query `?join=482910`) → lihat daftar roster dari `GET /api/trips/by-code/:code` → tap 1 kartu **"Siapa kamu di keluarga ini?"** → `POST /api/trips/join` → langsung masuk ke **Screen** sesuai peran & **Phase** (`/kid` untuk `KID`/`TODDLER`, `/plan` untuk `ADULT` di `DRAFT`, atau `/trip` untuk `ADULT` di fase aktif).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/join/page.tsx` | Server Component tipis yang me-render `<JoinScreen />` |
| `components/join/JoinScreen.tsx` | input OTP 6 digit, lookup kode otomatis, daftar kartu "Siapa kamu?", submit join & redirect berbasis peran |
| `components/join/IdentityPicker.tsx` | kartu pilihan identitas **Member** besar (`min-h-[64px]`) dengan badge peran & kelompok usia |

Endpoint di **Screen** ini: `GET /api/trips/by-code/:code` dan `POST /api/trips/join` — semuanya lewat `lib/api.ts`.

Kontrak kode, sesi & state yang mengikat:
- **Kode selalu string (pertahankan angka nol di depan):** normalisasi hanya lewat `input.replace(/\D/g, "").slice(0, 6)` (jangan `Number()`/`parseInt()`, dan **jangan** pasang `maxLength={6}` pada `<input>` agar menempel `"482-910"` atau `"482 • 910"` tidak terpotong sebelum pembersihan). `"004821"` wajib dikirim persis sebagai `"004821"`.
- **Query `?join=` tanpa `Suspense` wajib:** baca `new URLSearchParams(window.location.search).get("join")` di `useEffect` mount; biarkan parameter tetap di URL agar bisa dibagikan.
- **Deduplikasi lookup (`lastLookupRef`) & double-join guard:** panggil `GET /by-code/:code` hanya saat `code.length === 6 && code !== lastLookupRef.current`; reset `lastLookupRef` saat panjang turun `< 6` atau saat tombol `Coba lagi` ditekan. Guard tombol `Gabung` dengan in-flight `ref` + `disabled`.
- **Tidak ada pilihan bawaan:** setelah lookup `200`, `memberId` mulai `null` (`Gabung` tetap `disabled` sampai user mengetuk 1 kartu radio `<input type="radio" name="join-member">`). Tampilkan subjudul peran dari `ageGroup` (`Adult`/`Kid`/`Toddler`/`Senior`), dan tampilkan tahap perjalanan sebagai `Langkah {n} dari 8` / `Step {n} of 8` (bukan enum mentah).
- **Sesi `pb.session` & redirect:** simpan tepat 3 kunci `{ tripId, code, token }` lewat `saveSession()` (jangan sentuh `pb.setup`, jangan simpan `token` di DOM/cookie/`sessionStorage`), lalu `router.replace(...)`: `KID`/`TODDLER` → `/kid`; `ADULT`/`SENIOR` → `/plan` bila `DRAFT`, `/debrief` bila `COMPLETED`, selain itu `/trip`.
- **Error `404 MEMBER_NOT_FOUND`:** bila anggota yang dipilih sudah keluar dari **Trip**, tampilkan pesan ramah agar memilih nama lain tanpa crash.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`. Urutan dari atas:

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header | tombol kembali ke `/` (`44×44 px`) + judul `24px/1.2` | atas `12px`, bawah `20px` |
| 2 | Input Kode 6 Digit (OTP) | 6 kotak sejajar (`min-h-[56px]`, `flex-1`), radius `14px`, border `--border-input`, font `24px` 700 `tabular-nums`, `inputMode="numeric"`, dukung paste 6 digit sekaligus | bawah `16px` |
| 3 | Info **Trip** ditemukan (kondisional) | strip ringkas `--accent-voice-soft`: asal → tujuan + nama **Phase** saat ini | bawah `20px` |
| 4 | Kartu "Siapa kamu?" (kondisional) | daftar kartu **Member** dari roster (`gap 12px`, tinggi tiap kartu ≥ `64px`, radius `20px`, latar `--surface-card`), 1 tap langsung memilih | bawah `24px` |
| 5 | CTA `Gabung Perjalanan` | tombol full width tinggi `56px`, radius `16px`, `--accent-voice` teks putih (aktif bila kode valid & 1 **Member** dipilih) | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal (tahap 1) | Kode belum lengkap (`< 6` digit) | 6 kotak OTP aktif, fokus otomatis di kotak pertama (atau langsung lookup bila `?join=482910`) | Ketik / tempel 6 digit |
| Ideal (tahap 2) | `GET /api/trips/by-code/:code` → `200` | Info rute + kartu pilihan roster tampil | Tap 1 kartu **Member** → klik `Gabung` → redirect `/kid`, `/plan`, atau `/trip` |
| Loading | Sedang lookup kode atau `POST /api/trips/join` | Skeleton 3 kartu roster saat lookup; CTA `aria-busy="true"` saat join | Input terkunci sementara saat submit |
| Error kode / member | `404 CODE_NOT_FOUND` atau `404 MEMBER_NOT_FOUND` | `CODE_NOT_FOUND`: simpan digit di kotak, set `aria-invalid="true"` + `aria-describedby`, kembalikan fokus ke input kode (`selectionStart = 0`), sembunyikan roster & CTA `Gabung`. `MEMBER_NOT_FOUND`: tampilkan error inline & minta pilih anggota lain | Ubah kode (error hilang saat `< 6` digit) atau pilih **Member** lain |
| Offline | `navigator.onLine === false` | Banner offline + pesan butuh koneksi; jika `?join=482910` ada, isi 6 kotak lokal dengan **0 request** dan `Gabung` disabled; begitu event `online` menyala dengan 6 digit, otomatis jalankan 1 lookup | Retry otomatis saat sinyal kembali |
| Empty | Query `?join` kosong & belum ada input | 6 kotak OTP kosong siap ketik | Masukkan 6 digit |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Join a family trip` | `Gabung perjalanan keluarga` |
| Subjudul | `Enter the 6-digit code from the trip host.` | `Masukkan kode 6 digit dari host perjalanan.` |
| Judul pilih identitas | `Who are you in this family?` | `Siapa kamu di keluarga ini?` |
| CTA gabung | `Join Trip` | `Gabung Perjalanan` |
| CTA sibuk | `Joining…` | `Bergabung…` |
| Error kode salah | `Code not found. Ask the host for the latest 6-digit code.` | `Kode tidak ditemukan. Minta kode 6 digit terbaru ke host.` |
| Error member hilang | `That person left the trip. Pick another name.` | `Anggota itu sudah keluar dari trip. Pilih nama lain.` |
| Error jaringan | `Couldn't reach the trip. Try again.` | `Gagal menghubungi trip. Coba lagi.` |
| Tahap perjalanan | `Step {n} of 8` | `Langkah {n} dari 8` |
| Error offline | `Connect to the internet to join this trip.` | `Hubungkan ke internet untuk bergabung dengan perjalanan ini.` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Button`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & rujukan `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Input OTP 6 digit | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-otp.tsx#L8-L76` | 6 slot angka (`tabular-nums`), border `--border-input`, paste 6 digit langsung mengisi semua slot |
| Avatar / kartu **Member** | `adopt/codse-animata/animata/list/avatar-list.tsx#L48-L93` | Visual identitas **Member** pada kartu "Siapa kamu?" |
| Skeleton & toast | `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13` + `adopt/emilkowalski-sonner` | Loading roster & notifikasi error |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `JoinScreen.tsx` & `IdentityPicker.tsx` | Alur 2 tahap mulus (OTP auto-lookup → pilih **Member** → redirect berbasis `ageGroup` dan `phase`). |
| Parsing query `?join=` | Membersihkan tanda pemisah (`482 • 910` → `482910`) sebelum memanggil `lib/api.ts`. |

## 6. Acceptance Criteria

1. **Given** `/join` dibuka kosong atau diisi 1–5 digit, **When** dicek di Network, **Then** 0 request dikirim dan CTA `Join Trip` belum dirender.
2. **Given** user menempel `"482-910"` atau `"482 • 910"` ke input kode, **When** diproses, **Then** semua 6 slot terisi `"482910"` tanpa terpotong, tepat **1** `GET /api/trips/by-code/482910` dikirim, 3 kartu radio (`Ayah`, `Ibu`, `Anak`) tampil dalam keadaan belum terpilih, dan `Join Trip` tetap `disabled` sampai 1 kartu diketuk.
3. **Given** `/join?join=004821` dibuka, **When** lookup jalan, **Then** request dikirim ke `/api/trips/by-code/004821` (nol di depan tidak hilang), lalu `404 CODE_NOT_FOUND` menampilkan `role="alert"`, `aria-invalid="true"`, fokus kembali ke input kode (`selectionStart === 0`), dan roster/CTA disembunyikan.
4. **Given** roster tampil, **When** user memilih `Ibu` (`ADULT`) lalu klik `Join Trip`, **Then** `POST /api/trips/join` mengirim `{"code":"482910","memberId":"<id>"}`, `pb.session` menyimpan tepat 3 kunci `{ tripId, code, token }` tanpa mengubah `pb.setup`, dan `router.replace` membawa ke `/trip` (atau `/plan` bila `DRAFT`, `/debrief` bila `COMPLETED`).
5. **Given** roster tampil, **When** user memilih `Anak` (`KID`) lalu klik `Join Trip`, **Then** `router.replace` mengarahkan ke `/kid`; **When** server membalas `404 MEMBER_NOT_FOUND`, **Then** pesan `"Anggota itu sudah keluar dari trip. Pilih nama lain."` tampil tanpa crash.
6. **Given** DevTools `Offline` saat membuka `/join?join=482910`, **When** dimuat, **Then** 6 slot terisi lokal dengan 0 request dan `Join Trip` disabled; **When** kembali `Online`, **Then** 1 lookup otomatis dijalankan.
7. **Given** viewport `360×740`, **When** `/join` dibuka, **Then** ke-6 kotak OTP muat dalam 1 baris tanpa scroll horizontal (`scrollWidth <= 360`), navigasi panah antar radio bekerja, dan semua kontrol ≥ `44px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, border OTP `--border-input` (kontras ≥ 3:1 WCAG 1.4.11), `tabular-nums`, keyboard Backspace/Arrow antar kotak OTP.
- **Satu Pintu Data:** `getTripByCode()` & `joinTrip()` hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** kode dengan spasi/bullet (`482 • 910`) dinormalisasi otomatis; kegagalan jaringan bisa dicoba ulang tanpa mengetik ulang kode.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Phase`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/08-join/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek 0 request untuk 0–5 digit, paste `"482-910"` / `"482 • 910"` mengisi 6 slot + tepat 1 `GET /by-code/482910`, leading zero `"004821"` tidak hilang, `404 CODE_NOT_FOUND` mengembalikan fokus `selectionStart === 0` + `aria-invalid="true"`, `404 MEMBER_NOT_FOUND`, `Join` disabled sebelum pilih radio, redirect `Ibu` → `/trip`/`/plan` & `Anak` → `/kid`, `pb.session` tepat 3 kunci tanpa menyentuh `pb.setup`, serta auto-lookup saat `Offline → Online` pada `?join=482910`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (navigasi panah radio, 6 kotak OTP muat 1 baris di `360px` tanpa scroll horizontal, border kontras ≥ 3:1).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Demo nyata 2 HP berbeda (Host membuat kode → HP pasangan membuka link `?join=...` dari WhatsApp/Telegram):** alur lintas-tab bisa diuji otomatis, tetapi alur buka tautan lintas perangkat fisik (khususnya keyboard numerik & autofill OTP iOS/Android) dilaporkan ke user bila perlu verifikasi fisik.
