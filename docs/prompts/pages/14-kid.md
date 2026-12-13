# 14 — Misi Anak (`/kid`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3, §5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§5/§7, `docs/SPEC.md` §4 P0 butir 1 & 6, `docs/DESIGN-SYSTEM.md` §2–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** khusus **Member** dengan `ageGroup: "KID"` atau `"TODDLER"` (dan target redirect otomatis bila anak mencoba membuka `/plan`, `/connect`, `/trip`, `/trip/vision`, atau `/settings`). Dirancang ekstra sederhana, ceria, dan aman: **tanpa kontrol Phase, tanpa kamera/Vision Sweep, tanpa tombol pengaturan berbahaya**. Anak hanya melihat 1 **Focus Card** misi miliknya sendiri pada satu waktu dengan ilustrasi `FluentEmoji` besar (`160px`), 2 tombol besar `[NANTI]` & `[SUDAH]`, skor bintang progresnya, serta tombol melihat progres bersama di `/family`. Setiap klik `SUDAH` langsung menyinkron ke HP Ayah & Ibu via SSE dan tetap bekerja offline.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/kid/page.tsx` | Server Component tipis yang me-render `<KidMissionScreen />` |
| `components/kid/KidMissionScreen.tsx` | HUD ceria anak (nama + bintang progres `Counter` + `Progress` bar), 1 **Focus Card** tugas anak, 2 tombol besar `NANTI` & `SUDAH`, layar perayaan saat semua misi anak selesai |

Endpoint di **Screen** ini: `GET /api/trips/:tripId`, `POST /api/trips/:tripId/actions`, dan SSE `GET /api/trips/:tripId/events` — semuanya lewat `lib/api.ts`.

Kontrak guard, pemisahan `KID` vs `TODDLER` & urutan misi yang mengikat:
- **Guard mount & sesi:** tanpa `pb.session` → `router.replace("/")` (0 request); `401`/`404` pada `GET` → `clearSession()` + `router.replace("/")`; `me.ageGroup === "ADULT" || me.ageGroup === "SENIOR"` → `router.replace("/trip")` (0 write, tanpa merender kartu anak). Tombol `Keluar` / `Exit` atau CTA perayaan menavigasi keluar dengan **0 request** dan **tidak menghapus `pb.session`**.
- **Mode `TODDLER` (read-only total, 0 write request):** untuk `ageGroup === "TODDLER"`, tampilkan kartu misi & bintang, namun tombol `SUDAH!` selalu `disabled` disertai catatan `role="note"` (`"Minta Ayah atau Ibu, ya."` / `"Ask Dad or Mom."`), dan tombol `NANTI` **tidak dirender**.
- **Prioritas state:** `Loading → TODDLER → Empty (total === 0) → Perayaan (total > 0 && missions.length === 0) → Ideal` (bila `TODDLER` dan `total === 0`, tampilkan state Empty tanpa tombol).
- **Filter ketat & urutan deterministik:** `mine = items.filter(i => i.assignedTo === me.id)` (barang dewasa tidak pernah tampil); `missions = mine.filter(i => i.status !== "PACKED").sort((a, b) => a.remindCount - b.remindCount || a.serverIndex - b.serverIndex)`. Tampilkan badge `×{quantity}` hanya jika `quantity > 1`.
- **Fallback ikon & error aksi:** bila `iconKey` kosong atau CDN `FluentEmoji` gagal (`onError`), tampilkan huruf pertama nama barang (`data-slot="kid-item-icon-fallback"`) tanpa `<img>` pecah. Jaga double-tap tombol `SUDAH!`/`NANTI` dengan in-flight lock (`aria-busy`); pada `404 ITEM_NOT_FOUND`, jangan pulihkan kartu atau tambah bintang dan tampilkan toast `"Barang itu sudah tidak ada."`; pada `403 ROLE_LOCKED`, revert + toast error, tetap di `/kid`.

## 2. Screen & state

Kanvas: satu kolom terkunci tinggi viewport, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`.

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | HUD Anak | pil nama anak (`--hud-pill`, `44px`) + counter bintang/progres (`2 / 3`, `tabular-nums`) + tombol pintasan ke `/family` (`44×44 px`) | atas `12px`, bawah `16px` |
| 2 | Progress Bar Misi | `animata/Progress` penuh lebar tinggi `12px`, `--action-done` di atas `--action-later` | bawah `20px` |
| 3 | Kartu Misi Tunggal (**Focus Card**) | radius `28px`, `--surface-card`, shadow `6px`, `FluentEmoji` `160px`, nama barang `24px` 700, petunjuk lokasi singkat bila ada (`"Di dekat tas kecilmu"`) | bawah `24px` |
| 4 | Baris Aksi Anak (**Thumb Deck** sederhana) | 2 tombol besar sejajar (`1fr 1fr`, `gap 12px`, tinggi `68px`, radius `18px`): `[NANTI]` (`--action-later`) + `[SUDAH!]` (`--action-done` teks putih); tanpa tombol kamera dan tanpa tombol ubah **Phase** | — |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal (`KID`) | `total > 0` & masih ada item milik anak belum `PACKED` | 1 **Focus Card** milik anak (`aria-live="polite"`) + 2 tombol besar | Tap `SUDAH!` → haptic `[30]` + toast pujian + `POST /actions` (UUID v4 `clientActionId`) + SSE sync ke HP orang tua (switch kartu ≤ `300 ms`) |
| `TODDLER` (Read-Only) | `me.ageGroup === "TODDLER"` & `total > 0` | Kartu misi + bintang tampil, `SUDAH!` `disabled` + catatan `"Minta Ayah atau Ibu, ya."`, `NANTI` tidak dirender | 0 write request walau diklik berkali-kali |
| Empty (`total === 0`) | Anak belum memiliki tugas (`mine.length === 0`) | `0 / 0` + pesan `"Tunggu Ayah atau Ibu, ya."`, tanpa kartu misi dan tanpa tombol aksi | Tunggu update SSE dari orang tua atau buka `/family` |
| Perayaan (`missions === 0` & `total > 0`) | Semua item anak sudah `PACKED` | Kartu perayaan besar (`FluentEmoji` bintang/piala + `Counter` `0 → n` sekali) + tombol `Lihat Misi Keluarga` → `/family` | Tidak pernah menawarkan tombol pindah **Phase** dan tidak menghapus `pb.session` |
| Loading | Muat awal `/trips/:id` | Skeleton kartu misi (`"Menyiapkan misi…"`) | — |
| Error | `GET /trips/:id` gagal atau `POST /actions` gagal `5xx` | Gagal `GET`: strip `role="alert"` + tombol `Coba lagi` (1 `GET` manual); gagal `POST`: simpan di `lib/offline-queue.ts` + toast lembut | Tidak membuat anak bingung |
| Offline | `navigator.onLine === false` | Banner offline ringkas; tombol `SUDAH`/`NANTI` tetap bekerja 100% lokal dan auto-sync saat online | — |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul HUD | `{name}'s Mission` | `Misi {name}` |
| Catatan TODDLER / Empty | `Ask Dad or Mom.` · `Wait for Dad or Mom.` | `Minta Ayah atau Ibu, ya.` · `Tunggu Ayah atau Ibu, ya.` |
| Tombol NANTI / SUDAH | `LATER` / `DONE!` | `NANTI` / `SUDAH!` |
| Pujian selesai 1 item | `Awesome! One more done!` | `Hebat! Satu misi beres!` |
| Semua misi selesai | `Superstar! All your items are ready!` (`{n} stars`) | `Hebat sekali! Semua barangmu sudah siap!` (`{n} bintang`) |
| Error item hilang / Retry | `That item is already gone.` · `Try again` | `Barang itu sudah tidak ada.` · `Coba lagi` |
| Tombol keluar / ke keluarga | `Exit` · `See family progress` | `Keluar` · `Lihat progres keluarga` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Card`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Ilustrasi 3D besar (`160px`) & piala perayaan | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | Fallback unicode saat offline |
| Progress bar & Counter bintang | `adopt/codse-animata/animata/graphs/progress.tsx#L15-L67`, `text/counter.tsx#L50-L88` | Patuh `prefers-reduced-motion` |
| Swipe kartu & klik taktil | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L42-L57`, `adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/click/index.tsx#L64-L129` | Swipe kanan = `SUDAH`, kiri = `NANTI` |
| SSE sync & toast | `lib/use-trip-events.ts` (`10a`) + `adopt/emilkowalski-sonner` | — |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `KidMissionScreen.tsx` | Filter ketat hanya item `assignedTo === me.id` dan isolasi dari seluruh aksi `ADULT`. |

## 6. Acceptance Criteria

1. **Given** tanpa `pb.session`, **When** `/kid` dibuka, **Then** redirect ke `/` (0 request); `ADULT` atau `SENIOR` → redirect ke `/trip` (0 write).
2. **Given** user bergabung via `/join` sebagai `Anak` (`ageGroup: "KID"`), **When** `/kid` dibuka, **Then** hanya item `assignedTo === me.id` yang tampil (nol barang dewasa seperti `Koper keluarga`/`Tas obat`/`Charger HP`), `PACKED` tidak tampil sebagai kartu, tidak ada tombol kamera/**Phase**/pengaturan.
3. **Given** **Focus Card** misi anak tampil, **When** `SUDAH!` diklik (double-tap cepat hanya mengirim 1 `POST`), **Then** `POST /api/trips/:tripId/actions` (`action: "DONE"`, UUID v4 `clientActionId`) terkirim, kartu berganti ≤ `300 ms`, dan HP orang tua ikut terbarui via SSE (< 1 dtk); **When** `NANTI` diklik, **Then** `remindCount` naik dan kartu pindah ke belakang secara persisten lintas reload.
4. **Given** **Member** bertipe `TODDLER` membuka `/kid`, **When** tombol `SUDAH!` diklik 3 kali, **Then** 0 `POST /actions` terkirim, tombol tetap `disabled`, catatan `"Minta Ayah atau Ibu, ya."` tampil, dan tombol `NANTI` tidak ada di DOM.
5. **Given** anak memiliki `0` item (`total === 0`), **When** `/kid` dibuka, **Then** tampil `0 / 0` + `"Tunggu Ayah atau Ibu, ya."` tanpa kartu/tombol; **Given** `total > 0` dan item terakhir selesai, **Then** kartu perayaan + `Counter` bintang tampil dan tombol keluar/keluarga tidak menghapus `pb.session`.
6. **Given** `iconKey` kosong atau CDN emoji gagal, **When** kartu dirender, **Then** fallback huruf pertama tampil tanpa `<img>` rusak atau error console; saat `Offline`, `SUDAH!` tersimpan di `lib/offline-queue.ts` dan auto-sync saat online.
7. **Given** viewport `360×740`, **When** `/kid` dibuka, **Then** `scrollWidth <= 360`, tinggi tombol `NANTI`/`SUDAH!` ≥ `64px`, dan tidak ada `transition-property: all`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, ukuran tombol besar ramah anak (≥ `64px`), kontras ≥ 4.5:1, patuh `prefers-reduced-motion`.
- **Satu Pintu Data:** seluruh baca/tulis misi anak hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** offline atau tanpa haptic/CDN emoji, seluruh alur misi anak tetap berjalan 100% lokal.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Phase`, `Focus Card`, `Thumb Deck`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/14-kid/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` dengan **2 tab browser** (cek guard tanpa sesi → `/`, `ADULT`/`SENIOR` → `/trip`; isolasi ketat hanya item milik `KID` tanpa item dewasa/tombol kamera/**Phase**/pengaturan; double-tap `SUDAH!` hanya kirim 1 `POST /actions` + switch ≤ `300 ms` + sinkron SSE ke tab orang tua; `NANTI` naikkan `remindCount` persisten lintas reload; mode `TODDLER` read-only 0 request tanpa `NANTI`; state Empty `total === 0` vs Perayaan; `Keluar` menjaga `pb.session` utuh; fallback huruf pertama saat CDN emoji diblokir; serta antrean `Offline`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (tombol ramah anak ≥ `64px`, `aria-live="polite"`, `scrollWidth <= 360`, nol `transition-property: all`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Swipe jari sentuh pada kartu misi anak (`kibo/deck`) & getar haptic `[30]` di HP fisik:** uji otomatis memverifikasi tombol tap `SUDAH!`/`NANTI` & panggilan API; gestur sentuh jari + getar motor fisik dieskalasikan ke user.
