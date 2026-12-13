# 12 — Misi Keluarga: Bento Overview & Role Switcher (`/family`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3, §5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§6, `docs/SPEC.md` §4 P0 butir 6, `docs/DESIGN-SYSTEM.md` §3–§5 butir 5, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** ringkasan menyeluruh progres keluarga (Artboard 10) yang dapat dibuka semua **Member** (dari HUD kanan `/trip` atau `/kid`): menampilkan persentase total kesiapan (`72% Beres`), distribusi per **Zone** (`Kabin`, `Bagasi`, `Tas Pribadi`, `Kamar`), kartu Bento per peran (**Ayah — Logistik & Kendaraan**, **Ibu — Anak, Snack & Obat**, **Anak — Misi Seru**), daftar **Stop** perjalanan, serta Role Switcher untuk langsung melompat ke **Focus Card** terfilter di `/trip`. Semua angka terbarui real-time via SSE.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/family/page.tsx` | Server Component tipis yang me-render `<FamilyOverviewScreen />` |
| `components/family/FamilyOverviewScreen.tsx` | header kembali, Role Switcher, kartu Bento utama (`GaugeChart` + `Counter` + `RingChart` 3 **Zone**), kartu progres per **Member**, daftar **Stop** |
| `components/family/MemberBentoCard.tsx` | kartu Bento tiap **Member** dengan `IconTile`, `Badge` peran, `Progress` bar, jumlah beres/total (`tabular-nums`), dan tap untuk filter `/trip?member=...` |

Endpoint di **Screen** ini: `GET /api/trips/:tripId` dan SSE `GET /api/trips/:tripId/events` — semuanya lewat `lib/api.ts`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`.

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header | tombol kembali ke `/trip` (atau `/kid`) `44×44 px` + judul `24px/1.2` + `AvatarList` **Member** aktif | atas `12px`, bawah `16px` |
| 2 | Role Switcher | tab pill horizontal (`Semua`, `Ayah`, `Ibu`, `Anak`) dengan indikator shared-layout, tinggi ≥ `44px` | bawah `16px` |
| 3 | Bento Grid Utama (2 kartu atas) | grid responsif penuh `w-full` (jangan kunci `w-fit` 208px agar tidak ada ruang kosong di 360px — lihat `RUNTIME-VERIFIED.md` §4 butir 3): kartu kiri `GaugeChart` + `Counter` `% Beres`, kartu kanan `RingChart` 3 **Zone** (`Kabin`, `Bagasi`, `Kendaraan/Kamar`) | bawah `16px` |
| 4 | Kartu Bento per **Member** | 1 kartu per **Member** (`rounded-[24px]`, `--surface-card`, padding `16px`): `IconTile`, nama + `Badge` peran, `Progress` bar, rasio `3/5` (`tabular-nums`), dan tap untuk langsung membuka antrean **Member** itu di `/trip` (untuk `ADULT`) | bawah `16px` |
| 5 | Ringkasan **Stop** | daftar **Stop** (`COMPLETED` / `ACTIVE` / `PLANNED`) dengan durasi menit (`tabular-nums`) | bawah `24px` |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | **Trip** punya **Member** & item | Bento progres, gauge, ring **Zone**, kartu per **Member**, dan **Stop** tampil live | Tap kartu **Member** → filter `/trip`; update otomatis via SSE |
| Loading | Muat awal `GET /trips/:id` | Skeleton kartu Bento (`CategorySkeleton`) | — |
| Error | Fetch gagal | Strip error + tombol `Coba lagi` | Panggil ulang `getTrip()` |
| Offline | `navigator.onLine === false` | Banner offline; seluruh metrik dirender dari cache lokal terakhir (`lib/offline-queue.ts`) | Tetap terbaca 100% |
| Empty | **Trip** baru (`0%` progres / 0 item) | Gauge `0%`, `Counter` `0`, dan ajakan kembali ke `/plan` (untuk `ADULT`) | Navigasi ke `/plan` atau `/trip` |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Family Mission` | `Misi Keluarga` |
| Label total | `Ready` | `Beres` |
| Sub-ring Zone | `Cabin` · `Trunk` · `Room/Bag` | `Kabin` · `Bagasi` · `Kamar/Tas` |
| Tab semua | `All` | `Semua` |
| Judul Stop | `Planned & active stops` | `Daftar stop perjalanan` |
| Status 0% | `No items checked yet. Start on your Focus Card!` | `Belum ada barang beres. Mulai dari Kartu Fokus!` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Button`) **bebas dipilih coding agent** (ADR-0003). Seluruh elemen visualisasi Bento & progres diambil langsung dari `adopt/*`:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Angka metrik counting | `adopt/codse-animata/animata/text/counter.tsx#L50-L88` (`Counter`) | Pakai `tabular-nums`; langsung tampilkan nilai akhir tanpa animasi saat `prefers-reduced-motion` (temuan `RUNTIME-VERIFIED.md` #19) |
| Progress ring total & 3 sub-ring **Zone** | `adopt/codse-animata/animata/graphs/gauge-chart.tsx#L21-L104`, `ring-chart.tsx#L72-L115` | Warna `--action-done`, `--accent-voice`, `--info-weather` |
| Progress bar per **Member** | `adopt/codse-animata/animata/graphs/progress.tsx#L15-L67` | Gunakan `filledClassName` `--action-done` dan `emptyClassName` `--action-later` |
| Grid Bento & Avatar **Member** | `adopt/codse-animata/animata/bento-grid/eleven.tsx#L16-L81`, `list/avatar-list.tsx#L48-L93` | Hapus `w-fit` agar penuh lebar kontainer `360px` |
| Tile ikon & badge peran | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/icon-tile.tsx#L29-L60`, `adopt/untitleduico-react/components/base/badges/badges.tsx#L129-L165` | Adaptasi ke 12 token `STACK-CONTRACT.md` §3 |
| Role Switcher shared-layout & Skeleton | `adopt/codse-animata/animata/navigation/nav-tabs.tsx#L26-L45`, `skeleton/category-skeleton.tsx#L16-L44` | — |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `FamilyOverviewScreen.tsx` & `MemberBentoCard.tsx` | Agregasi progres per **Member** dan per **Zone** dari state **Trip** + sinkronisasi SSE. |

## 6. Acceptance Criteria

1. **Given** Demo **Trip** aktif dengan 8 item (2 `PACKED`), **When** `/family` dibuka, **Then** `GaugeChart` + `Counter` menampilkan `25%`, `RingChart` menampilkan 3 **Zone**, dan 3 kartu **Member** (`Ayah`, `Ibu`, `Anak`) menampilkan rasio masing-masing dalam `tabular-nums`.
2. **Given** tab kedua menandai 1 item `SUDAH` di `/trip`, **When** event SSE `item.updated` masuk ke `/family`, **Then** angka `%`, gauge, dan progress bar **Member** terkait langsung naik tanpa reload.
3. **Given** `ADULT` memilih tab `Ibu` di Role Switcher atau tap kartu `Ibu`, **Then** daftar tersaring ke `Ibu` (dan tombol "Buka Fokus Ibu" membawa ke `/trip?member=<ibuId>`).
4. **Given** `prefers-reduced-motion: reduce` aktif, **When** `/family` dimuat, **Then** `Counter` dan `AvatarList` tidak menjalankan shimmer/spring terus-menerus.
5. **Given** viewport `360×740`, **When** `/family` dibuka, **Then** `scrollWidth <= 360`, Bento grid mengisi lebar kontainer penuh dengan margin `24px`, dan semua kontrol ≥ `44px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `tabular-nums` pada semua persentase & rasio, patuh `prefers-reduced-motion`.
- **Satu Pintu Data:** baca **Trip** & SSE hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** saat offline, seluruh kartu Bento tetap dirender dari cache lokal terakhir tanpa layar kosong.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Zone`, `Stop`, `Focus Card`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/12-family/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` dengan **2 tab browser** (cek `GaugeChart` + `Counter` `25%`, `RingChart` 3 **Zone**, 3 kartu **Member** `tabular-nums`, update live SSE saat tab kedua menekan `SUDAH` di `/trip`, Role Switcher filter `Ibu` + navigasi `/trip?member=...`, mode `Offline` dari cache, `prefers-reduced-motion: reduce` menghentikan spring/shimmer `Counter`/`AvatarList`, dan Bento grid penuh lebar tanpa sisa `w-fit`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` + `better-interface` (`scrollWidth <= 360`, kontras badge/ring ≥ 4.5:1, kontrol ≥ `44px`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Tidak ada blocker perangkat keras khusus** — seluruh AC `/family` wajib lulus 100% secara otomatis; bila ada ketidaksesuaian visual halus pada grafik SVG di layar fisik DPR 3, laporkan tangkapan layar ke user untuk tinjauan visual cepat.
