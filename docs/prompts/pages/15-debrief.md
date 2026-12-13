# 15 — Garmin-Style Trip Debrief & Analitik Lengkap (`/debrief`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§2 butir 5, §3, §5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§2/§6, `docs/SPEC.md` §4 P1 butir 11, `docs/DESIGN-SYSTEM.md` §3–§5 butir 7, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** penutup perjalanan (**Phase** `COMPLETED`, Artboard 12) yang dapat dibuka semua **Member** untuk merayakan perjalanan sekaligus menutup *cross-trip self-improving loop* ke `pgvector` (`FAMILY_EPISODE`):
- **Bagian Utama (Garmin Ringkas Ramah ADHD):** Peta rute interaktif (`leaflet` + OSM/Carto Positron, garis `#EA580C`, pin Asal → **Stop** → Tujuan, fallback `<OfflineRouteSvg />`), Bento 4 metrik (`km`, durasi, jumlah **Stop**, cuaca), kartu **"Diselamatkan Co-Pilot"** (`FluentEmoji`), **Family Readiness Score (0–100)** (`Pie` donut + `RadialBarChart` 3–5 sub-skor + `Badge` grade A/B/C), **Timeline Phase** (`DRAFT` → `COMPLETED`), kartu **Pembelajaran AI** (tersimpan di `FAMILY_EPISODE`), tombol `Bagikan ke Telegram`, dan CTA **`Pakai Pembelajaran Ini untuk Trip Berikutnya`** (prefill `pb.setup` Step 1–2 dari roster saat ini lalu lompat langsung ke `/setup/3?from=debrief`).
- **Tab "Analitik Lengkap" (expandable agar Screen utama tetap ringan di 360px):** menampilkan komponen analitik penuh dari `adopt/*` — **Gantt Phase** (`kibo/gantt`), **Tabel Rincian per Member** (`kibo/table`), **Heatmap Aktivitas Trip Keluarga** (`kibo/contribution-graph`), dan **Kalender 30 Hari Terakhir** (`kibo/calendar`).

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/debrief/page.tsx` | Server Component tipis yang me-render `<DebriefScreen />` |
| `components/debrief/DebriefScreen.tsx` | bagian utama Garmin + switch tab `Ringkasan` \| `Analitik Lengkap` + CTA loop **Trip** berikutnya |
| `components/debrief/DebriefRouteMap.tsx` | peta rute `dynamic(..., { ssr: false })` (re-use `InteractiveRouteMap` + `OfflineRouteSvg` dari brief `05-map.md`, mode read-only `auto-fitBounds`) |
| `components/debrief/ReadinessScoreCard.tsx` | `reui/Pie` donut angka tengah + `reui/RadialBarChart` sub-skor + `reui/Badge` grade A/B/C + `FluentEmoji` badge peran |
| `components/debrief/FullAnalyticsTab.tsx` | tab analitik kaya: `kibo/Gantt` per **Phase**, `kibo/TableProvider` rincian per **Member**, `kibo/ContributionGraph` heatmap oranye `--accent-voice`, `kibo/Calendar` 30 hari |

Endpoint di **Screen** ini: `GET /api/trips/:tripId/debrief`, `GET /api/trips/:tripId`, dan `POST /api/trips/:tripId/memories` (simpan pembelajaran tambahan bila diedit) — semuanya lewat `lib/api.ts`.

## 2. Screen & state

Kanvas: satu kolom, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `32px` + `env(safe-area-inset-bottom)`.

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header + Grade | tombol kembali (`44×44 px`) + judul `24px/1.2` + `Badge` grade (`A` / `B` / `C`) | atas `12px`, bawah `16px` |
| 2 | Switcher Tab | 2 tab penuh (`Ringkasan` \| `Analitik Lengkap`), tinggi `48px` | bawah `16px` |
| 3 | **Tab Ringkasan (bawaan):** Peta Rute Garmin | tinggi `220px`, radius `24px`, garis `#EA580C`, pin Asal → **Stop** → Tujuan, `auto-fitBounds`, otomatis `<OfflineRouteSvg />` saat offline | bawah `16px` |
| 4 | Bento 4 Metrik | grid 2×2: `154 km`, `3j 30m`, `2 Stop`, Cuaca — semua angka `Counter` + `tabular-nums` | bawah `16px` |
| 5 | Kartu "Diselamatkan Co-Pilot" | daftar item yang hampir tertinggal + ikon `FluentEmoji` | bawah `16px` |
| 6 | Kartu Readiness Score & Timeline | `reui/Pie` donut (`87/100`) + `reui/RadialBarChart` (Wajib, Perishable, Tepat Waktu, Vision) + `reui/Timeline` per **Phase** | bawah `16px` |
| 7 | Kartu Pembelajaran AI & CTA Loop | 3–4 butir pembelajaran tersimpan ke `FAMILY_EPISODE`, tombol sekunder `Bagikan ke Telegram` (`48px`), dan CTA utama **`Pakai Pembelajaran Ini untuk Trip Berikutnya`** (`56px`, `--accent-voice` → prefill `pb.setup` Step 1–2 → `/setup/3?from=debrief`) | bawah `24px` |
| 8 | **Tab Analitik Lengkap:** | 4 kartu vertikal: (a) `kibo/Gantt` durasi **Phase**, (b) `kibo/TableProvider` metrik per **Member** (sortable), (c) `kibo/ContributionGraph` gradasi `--accent-voice`, (d) `kibo/Calendar` tanggal **Trip** 30 hari terakhir | bawah `24px` |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | `GET /debrief` sukses | Seluruh ringkasan Garmin, peta, metrik, skor, timeline, pembelajaran, dan tab Analitik Lengkap tampil | Buka tab analitik, bagikan Telegram, atau mulai **Trip** berikutnya |
| Loading | Memuat `/debrief` | Skeleton peta & kartu metrik (`audiocn-ui/Skeleton` + `CategorySkeleton`) | — |
| Error | `GET /debrief` gagal `5xx` | Strip error + tombol `Coba lagi` | Panggil ulang `getDebrief()` |
| Offline | `navigator.onLine === false` | Banner offline + `<OfflineRouteSvg />` otomatis menggantikan peta tile; seluruh skor, pembelajaran, dan tab analitik dirender dari cache lokal | Tombol `Pakai Pembelajaran Ini` tetap jalan ke `/setup/3?from=debrief` |
| Empty | `savedItems` atau `learnings` kosong | Tampilkan teks ramah "Semua barang aman sejak awal — nol barang hampir tertinggal!" | CTA **Trip** berikutnya tetap aktif |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Trip Debrief` | `Ringkasan Perjalanan` |
| Tab 1 / Tab 2 | `Summary` / `Full Analytics` | `Ringkasan` / `Analitik Lengkap` |
| Metrik 1–4 | `Distance` · `Duration` · `Stops` · `Readiness` | `Jarak` · `Durasi` · `Stop` · `Kesiapan` |
| Kartu diselamatkan | `Saved by Co-Pilot` | `Diselamatkan Co-Pilot` |
| Judul Timeline | `Trip phase timeline` | `Linimasa fase perjalanan` |
| Judul Pembelajaran | `Saved learnings for future trips` | `Pembelajaran tersimpan untuk trip berikutnya` |
| Tombol Telegram | `Share summary to Telegram` | `Bagikan ringkasan ke Telegram` |
| CTA Loop | `Use these learnings for next trip` | `Pakai pembelajaran ini untuk trip berikutnya` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Card`, `Button`, `Tabs`) **bebas dipilih coding agent** (ADR-0003). Seluruh grafik, timeline, tabel, heatmap, gantt, kalender, dan emoji berasal dari `adopt/*`:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Peta rute perjalanan (`#36`) | Default anjuran: `leaflet` + OSM/Carto Positron (re-use `05-map.md`, fallback `<OfflineRouteSvg />`); alternatif sah: `@mapcn` (MapLibre) | Garis `#EA580C`, `auto-fitBounds`, 0 API key, client-only `ssr: false` |
| Grade badge, Donut skor, Radial multi-metrik, Timeline **Phase** | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L80-L97`, `components/chart/c-chart-19.tsx#L20-L37` (`Pie`), `c-chart-25.tsx#L22-L33` (`RadialBarChart`), `reui/timeline.tsx#L36-L76` | Petakan warna chart ke `--accent-voice`, `--action-done`, `--info-weather`, `--warn-hitl` |
| Angka counting & ikon 3D | `adopt/codse-animata/animata/text/counter.tsx#L50-L88`, `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | `tabular-nums`, patuh `prefers-reduced-motion` |
| Gantt **Phase**, Tabel per **Member**, Heatmap harian, Kalender 30 hari | `adopt/shadcnblocks-kibo/packages/gantt/index.tsx#L71-L78`, `table/index.tsx#L59-L93`, `contribution-graph/index.tsx#L226-L240`, `calendar/index.tsx#L46-L47` | Diletakkan di Tab "Analitik Lengkap"; ganti palet heatmap ke gradasi oranye `--accent-voice` |
| Toast & Skeleton | `adopt/emilkowalski-sonner`, `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13` | — |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `DebriefScreen.tsx` & `ReadinessScoreCard.tsx` | Penggabungan data `/debrief` + `/trips/:id` menjadi kartu Garmin ringkas dan 4 visualisasi di Tab Analitik Lengkap. |
| Handler CTA `Pakai pembelajaran ini untuk trip berikutnya` | Menyalin identitas keluarga & roster ke `pb.setup` (Step 1–2) lalu navigasi ke `/setup/3?from=debrief`. |

## 6. Acceptance Criteria

1. **Given** Demo **Trip** aktif dan mock jalan, **When** `/debrief` dibuka, **Then** `GET /api/trips/:tripId/debrief` dipanggil lewat `lib/api.ts`, peta rute menampilkan `Jakarta → Rest Area KM 57 → SPBU KM 88 → Lembang` dengan garis `#EA580C`, metrik menampilkan `154 km`, `210 min`, `2 stops`, skor `87`, 3 item `Saved by Co-Pilot`, `Timeline` fase, dan 3 pembelajaran AI.
2. **Given** `/debrief` terbuka, **When** user klik tab `Full Analytics` / `Analitik Lengkap`, **Then** keempat komponen (`Gantt`, `Table` per **Member**, `ContributionGraph` gradasi oranye, dan `Calendar` 30 hari) ter-render bersih tanpa error console dan tanpa scroll horizontal keluar viewport.
3. **Given** `/debrief` terbuka, **When** CTA `Use these learnings for next trip` diklik, **Then** `pb.setup` di `localStorage` terisi nama keluarga & roster saat ini (Step 1–2) dan URL berpindah ke `/setup/3?from=debrief`.
4. **Given** DevTools `Offline`, **When** `/debrief` dibuka, **Then** `<OfflineRouteSvg />` tampil menggantikan peta tile tanpa blank/crash, dan seluruh metrik serta tab analitik tetap bisa dibuka.
5. **Given** viewport `360×740`, **When** tab `Ringkasan` dan `Analitik Lengkap` dibuka bergantian, **Then** `document.documentElement.scrollWidth <= 360` (tabel/gantt bergulir di dalam wadahnya sendiri, bukan memecah lebar layar) dan semua kontrol ≥ `44px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `tabular-nums` pada seluruh metrik & skor, setiap grafik punya ringkasan teks/ARIA agar terbaca screen reader, patuh `prefers-reduced-motion`.
- **Satu Pintu Data:** seluruh pembacaan debrief & simpan memori hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** tanpa koordinat atau saat offline → `<OfflineRouteSvg />`; tanpa koneksi Telegram → tombol bagikan menyediakan fallback salin ringkasan teks ke clipboard.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Phase`, `Stop`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/15-debrief/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `plan-design-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek `GET /api/trips/:tripId/debrief` menampilkan peta rute `#EA580C` tanpa error SSR, metrik `154 km`/`210 min`/`2 stops`/skor `87`, 3 item `Saved by Co-Pilot`, `Timeline`, 3 pembelajaran AI; pindah ke Tab `Analitik Lengkap` me-render `Gantt`, `Table` sortable, `ContributionGraph` gradasi oranye, dan `Calendar` 30 hari tanpa `scrollWidth > 360` dan `0` console error; klik `Use these learnings for next trip` mengisi `pb.setup` Step 1–2 lalu navigasi ke `/setup/3?from=debrief`; serta mode `Offline` menampilkan `<OfflineRouteSvg />`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` + `better-interface` (`tabular-nums`, ringkasan ARIA grafik, tabel/gantt bergulir di dalam wadahnya sendiri, `prefers-reduced-motion`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Pengiriman ringkasan ke grup Telegram nyata (`Bagikan ke Telegram`) & kelancaran zoom/pan peta tile di HP fisik:** uji otomatis memverifikasi fallback clipboard/request API & `<OfflineRouteSvg />`; pengiriman ke bot Telegram live + gestur peta sentuh dieskalasikan ke user.
