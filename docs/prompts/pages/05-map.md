# 05 — Route & Stops Map Picker (`/map`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§2 butir 5, §3, §5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§6/§9, `docs/adhd-draft-system.md` §1 butir 3, `docs/DESIGN-SYSTEM.md` §3–§5, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** pemilih rute & **Stop** interaktif (`04b`) yang dapat dibuka dari `/setup/3` (`?return=/setup/3`) maupun dari `/plan` (`?return=/plan&tripId=...`). Host dapat mencari lokasi atau memakai GPS, menggeser **Pin A (Asal)**, **Pin B (Stop / Rest Area)**, dan **Pin C (Tujuan)** di peta, menambah/menghapus **Stop** (`+ Add Stop`), melihat estimasi jarak (`km`), durasi, dan ringkasan cuaca, lalu menekan `Confirm Route`.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/map/page.tsx` | Server Component tipis yang me-render `<MapPickerScreen />` |
| `components/map/MapPickerScreen.tsx` | pencarian lokasi, tombol GPS, wadah peta + sheet bawah ringkasan jarak/cuaca & daftar **Stop**, tombol `Confirm Route` |
| `components/map/InteractiveRouteMap.tsx` | komponen peta client-only (`dynamic(..., { ssr: false })`) dengan Pin A/B/C draggable, polyline `#EA580C`, `auto-fitBounds` |
| `components/map/OfflineRouteSvg.tsx` | fallback peta rute SVG statis yang tetap menampilkan titik A → Stop → C & jarak Haversine saat offline |
| `lib/geo.ts` | utilitas Haversine `distanceKm()`, estimasi durasi, dan pemetaan koordinat ke SVG fallback |

Endpoint di **Screen** ini: `GET /api/weather?origin=&destination=` (ringkasan cuaca rute), dan saat dibuka dari `/plan` (`tripId` ada) `POST /api/trips/:tripId/stops` lewat `lib/api.ts`. Saat dibuka dari `/setup/3`, hasil disimpan ke `pb.setup`.

## 2. Screen & state

Kanvas: satu kolom penuh, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px` untuk header & sheet kontrol bawah.

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Baris atas | tombol kembali (`44×44 px`) + judul `16px` 600 + tombol `GPS` (`44×44 px`) | atas `12px`, bawah `12px` |
| 2 | Pencarian cepat | input cari tempat (`h-12`, radius `16px`) untuk memilih/memindahkan Pin A/B/C | bawah `12px` |
| 3 | Kanvas Peta | tinggi `45dvh` (min `260px`), radius `24px`, border `--surface-card`; menampilkan Pin A (`--action-done`), Pin B **Stop** (`--info-weather`), Pin C (`--accent-voice`), dan garis rute `#EA580C` | bawah `16px` |
| 4 | Daftar Pin & `+ Add Stop` | kartu ringkas A → Stop(s) → C (tiap **Stop** punya durasi rencana menit & tombol hapus `44×44 px`) + tombol `+ Add Stop` (`h-12`, radius `16px`) | bawah `16px` |
| 5 | Strip metrik & cuaca | jarak `km` (`tabular-nums`), estimasi durasi, dan pil cuaca `--info-weather` | bawah `16px` |
| 6 | CTA `Confirm Route` | tombol full width, tinggi `56px`, radius `16px`, `--accent-voice` teks putih | bawah `24px` |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Online & koordinat A/C tersedia | Peta interaktif + polyline `#EA580C` + metrik jarak & cuaca live | Geser pin / tambah **Stop** → `Confirm Route` kembali ke `?return` |
| Loading | Memuat tile peta atau `GET /api/weather` | Skeleton ringan di area peta/cuaca (`audiocn-ui/Skeleton`) | Input & tombol kembali tetap aktif |
| Error GPS / Geocode | Izin geolokasi ditolak atau pencarian tidak ditemukan | Toast `sonner` + peta tetap di titik default Indonesia (Jakarta–Lembang) | User geser pin manual atau ketik nama tempat |
| Offline | `navigator.onLine === false` | Otomatis render `<OfflineRouteSvg />` (A → Stop → C + jarak Haversine) + banner offline | Tambah **Stop** manual & `Confirm Route` tetap berfungsi |
| Empty | Belum ada koordinat di `pb.setup` | Peta menampilkan preset awal `Jakarta` → `Lembang` siap digeser/diedit | Pilih lokasi atau langsung konfirmasi |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul | `Pick route & stops` | `Pilih rute & stop` |
| Placeholder cari | `Search city, hotel, or rest area` | `Cari kota, hotel, atau rest area` |
| Tombol GPS | `Use my location` | `Pakai lokasiku` |
| Label pin A / B / C | `Start` / `Stop` / `Destination` | `Titik Awal` / `Stop` / `Tujuan` |
| Tombol tambah stop | `+ Add Stop` | `+ Tambah Stop` |
| Tombol konfirmasi | `Confirm Route` | `Konfirmasi Rute` |
| Banner fallback offline | `Offline map view — route saved locally` | `Peta offline — rute tersimpan di HP ini` |
| Toast GPS ditolak | `Location blocked. Drag pins or type your route.` | `Izin lokasi ditolak. Geser pin atau ketik rute.` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & rujukan teknis untuk **Screen** ini:

| Kebutuhan | Sumber | Catatan adopsi |
|---|---|---|
| Peta rute interaktif (`#36`) | Default anjuran: `leaflet` + OSM/Carto Positron (sesuai `SPEC.md` §3); alternatif sah: `@mapcn` (MapLibre, jejak `adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301`) | Wajib `dynamic(..., { ssr: false })`, 0 API key, polyline `#EA580C`, pin draggable, `auto-fitBounds`, CSS tidak bocor global (`VERIFIED.md` §5 membuktikan 0 file peta di `adopt/*`) |
| Input pencarian rute + tombol bersihkan | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-group.tsx#L11-L170` | Adaptasi ke 12 token `STACK-CONTRACT.md` §3 (atau reuse langsung dari `04-setup-3`) |
| Angka jarak `km` (`tabular-nums`) | `adopt/codse-animata/animata/text/counter.tsx#L50-L88` | Langsung tampilkan angka akhir tanpa animasi saat `prefers-reduced-motion` |
| Indikator status peta online/offline | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L62`, `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68` | Menandai peta live vs fallback SVG offline |
| Pil cuaca & badge Pin A/B/C | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L80-L97` | Aksen `--action-done` (A), `--info-weather` (B/cuaca), `--accent-voice` (C) |
| Skeleton loading & toast | `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13`, `adopt/emilkowalski-sonner/src/index.tsx#L604-L899` | Placeholder saat tile/cuaca dimuat + feedback izin GPS / konfirmasi rute |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `InteractiveRouteMap.tsx` | Pembungkus peta dinamis dengan Pin A/B/C draggable & kontrak polyline `#EA580C`. |
| `OfflineRouteSvg.tsx` & `lib/geo.ts` | Fallback rute SVG offline + kalkulasi Haversine jarak & durasi tanpa jaringan. |
| `MapPickerScreen.tsx` | Sinkronisasi hasil ke `pb.setup` (dari `/setup/3`) atau `POST /api/trips/:tripId/stops` (dari `/plan`). |

## 6. Acceptance Criteria

1. **Given** `/map?return=/setup/3` dibuka saat online, **When** peta selesai dimuat, **Then** Pin A dan Pin C tergambar terhubung garis `#EA580C`, jarak `km` (`tabular-nums`) tampil, dan tidak ada error SSR/hydration di console.
2. **Given** peta terbuka, **When** user klik `+ Add Stop` lalu mengisi `Rest Area KM 57` (`25 min`), **Then** Pin B muncul di peta dan daftar **Stop** bertambah 1 baris.
3. **Given** rute & **Stop** sudah dipilih, **When** `Confirm Route` diklik, **Then** `pb.setup` menyimpan `origin`, `destination`, `stops`, dan `distanceKm` (atau mengirim `POST /api/trips/:tripId/stops` bila dibuka dari `/plan`), lalu navigasi kembali ke `?return`.
4. **Given** DevTools `Offline`, **When** `/map` dibuka, **Then** `<OfflineRouteSvg />` tampil tanpa layar blank/crash, **Stop** tetap dapat ditambah/dihapus, dan `Confirm Route` tetap menyimpan perubahan.
5. **Given** izin geolokasi ditolak browser, **When** tombol GPS diklik, **Then** toast informatif tampil dan peta tetap interaktif tanpa error uncaught.
6. **Given** viewport `360×740`, **When** `/map` dibuka, **Then** `scrollWidth <= 360`, semua tombol ≥ `44px`, dan tombol `Confirm Route` terjangkau ibu jari.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3; daftar Pin A/B/C selalu dapat disunting lewat keyboard (tidak bergantung drag mouse/sentuh saja).
- **Satu Pintu Data:** panggilan cuaca & penyimpanan **Stop** hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** tile map gagal/offline → otomatis beralih ke `<OfflineRouteSvg />`; izin GPS ditolak → tetap bisa ketik/geser manual.
- **Kosakata Kanonik:** gunakan `Stop`, `Trip`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/05-map/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek nol error SSR/hydration saat memuat peta dinamis `ssr: false`, Pin A/C + polyline `#EA580C` tampil, `+ Add Stop` menambah Pin B, `Confirm Route` menyimpan ke `pb.setup` atau `POST /api/trips/:tripId/stops` lalu kembali ke `?return`, mode `Offline` menampilkan `<OfflineRouteSvg />` tanpa blank, simulasi izin geolokasi ditolak menampilkan toast tanpa crash).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (seluruh Pin A/B/C bisa disunting lewat keyboard tanpa wajib drag, tombol ≥ `44px`, `scrollWidth <= 360`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Akurasi GPS perangkat nyata & kelancaran pinch-zoom / drag pin dengan jari di layar sentuh HP:** Playwright hanya bisa memverifikasi geolokasi tiruan & aksi klik/keyboard; gestur sentuh peta & GPS fisik dieskalasikan ke user.
