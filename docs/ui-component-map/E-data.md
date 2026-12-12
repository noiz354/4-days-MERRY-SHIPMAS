# Grup E — Data display, debrief, peta

Cakupan: layar **10 Bento Overview** dan **12 Trip Debrief** (`layout/10 — Family Mission (Bento Overview).png`,
`layout/12 — Garmin-Style Trip Debrief (Completed).png`). Read-only terhadap `adopt/`; verdict mengikuti
KONTRAK di `docs/prompts/ui-component-map-agents.md` (AS-IS = nol edit selain path import + dependency yang
sudah dideklarasikan).

## Versi repo sumber (dibaca dari package.json, bukan diasumsikan)

| Repo | next | react | tailwindcss | motion | chart | Sitasi |
|---|---|---|---|---|---|---|
| codse-animata | ^16.4.6 | ^19 | ^4.3.0 | ^12.38.0 | tidak ada (SVG buatan sendiri) | adopt/codse-animata/package.json#L75-L83 |
| keenthemes-reui | 16.3.8 | 19.2.7 | ^4.3.1 | ^12.38.0 | recharts 3.8.1 | adopt/keenthemes-reui/package.json#L253-L265 |
| shadcnblocks-kibo | 16.1.6 (apps/docs) | ^19.2.4 (apps/docs) | ^4.2.1 (apps/docs) | ^12.35.1 (apps/docs) | recharts ^3.8.0 (apps/docs) | adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101 |
| untitleduico-react | ^16.3.6 | ^19.3.0 | ^4.3.3 | ^13.4.4 | recharts ^3.10.1 | adopt/untitleduico-react/package.json#L41-L53 |

Catatan versi yang wajib dibawa ke INDEX:
- `untitleduico-react` memakai **motion 13.4.4**, tiga repo lain **motion 12.x**. Komponen animata
  (`Counter`, `Ticker`) mengimpor `motion/react` dari motion 12 — lihat adopt/codse-animata/animata/text/counter.tsx#L3.
- Keempat repo sudah **Tailwind 4** (tidak ada TW3 di grup ini).
- `react` di codse-animata ditulis `^19` (bukan 19.3 persis) — adopt/codse-animata/package.json#L82.
- Library chart yang benar-benar terpasang: **recharts** (3.8.1 / ^3.10.1 / ^3.8.0). **visx tidak ada** di
  seluruh `adopt/` (`rg -ln '"@visx/' --glob 'package.json' adopt/` → nihil). `chart.js ^4.4.2` hanya ada di
  contoh benchmark non-UI: adopt/huggingface-transformers.js-examples/webgpu-embedding-benchmark/package.json#L16.

## Lisensi

| Repo | SPDX | File |
|---|---|---|
| codse-animata | MIT | adopt/codse-animata/LICENSE.md#L1 |
| keenthemes-reui | MIT | adopt/keenthemes-reui/LICENSE.md#L1 |
| shadcnblocks-kibo | MIT (tanpa baris judul "MIT License"; teks izin MIT penuh) | adopt/shadcnblocks-kibo/license.md#L1-L5 |
| untitleduico-react | MIT | adopt/untitleduico-react/LICENSE#L1 |

Keempat repo grup E punya file lisensi; tidak ada kandidat dari daftar "tanpa LICENSE" pada grup ini.

## Pencarian peta (bukti nihil, dijalankan ke seluruh `adopt/`)

| # | Query | Hasil |
|---|---|---|
| 1 | `rg -ln 'leaflet\|react-leaflet' adopt/` | 5 file, semuanya tag ikon/registry, bukan peta. `"leaflet"` = tag ikon buku: adopt/imskyleen-animate-ui/apps/v2/registry/icons/book-open/meta.json#L9 |
| 2 | `rg -ln 'openstreetmap\|osm' adopt/` | lock file + notebook; contoh match = hash integritas yang memuat substring `osm`: adopt/smarts-uz-js-next-pwa-serwist/package-lock.json#L7235 |
| 3 | `rg -ln 'maplibre\|mapbox-gl\|mapcn' adopt/` | 1 file: direktori registry shadcn, bukan kode komponen: adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301 |
| 4 | `rg -ln 'react-map-gl\|@vis\.gl\|google-maps\|@react-google-maps' adopt/` | nihil |
| 5 | `rg -ln '"(leaflet\|react-leaflet\|mapbox-gl\|maplibre-gl\|react-map-gl)":' --glob 'package.json' adopt/` | nihil (tidak ada dependency peta terpasang di repo mana pun) |
| 6 | `rg -ln 'polyline\|geojson\|latlng' --glob '*.{ts,tsx}' adopt/` | hanya `<polyline>` SVG, contoh adopt/Arize-ai-phoenix/js/app/src/components/nav/Logo.tsx#L254 |

Satu-satunya jejak peta: entri registry pihak ketiga `@mapcn` ("Built on MapLibre") di
adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301, dan deskripsi `@flightcn` yang menyebut
"built for mapcn" di adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L1421. Keduanya URL registry
(`https://mapcn.dev/r/{name}.json`), **bukan** kode di `adopt/`.

---

## Layar 10 — Bento Overview

### 10 Bento Overview — grid bento (kartu peran berukuran beda)
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/codse-animata/animata/bento-grid/eleven.tsx#L16-L81 (`Modern`), kartu lokal adopt/codse-animata/animata/bento-grid/eleven.tsx#L3-L14 (`BentoCard`) |
| Alternatif | adopt/codse-animata/animata/bento-grid/eight.tsx#L180-L195 (`Eight`) — `ADAPT`, grid 4 kolom × 3 baris dengan 8 `Feature*` (L63-L176) yang mengimpor 6 komponen animata lain |
| Dependency | tidak ada; hanya `cn` lokal adopt/codse-animata/lib/utils.ts#L1-L5 (clsx + tailwind-merge) |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Alasan bukan AS-IS: tidak ada props `children`/`items`. Isi kartu dan `sm:col-span-*` hardcoded di badan `Modern()` (adopt/codse-animata/animata/bento-grid/eleven.tsx#L19-L77), jadi isi file harus ditulis ulang. String grid yang dipakai ulang: `grid-cols-1 grid-rows-1 gap-4 sm:grid-cols-5 sm:grid-rows-5` (baris L19). `BentoCard` tidak diekspor (L3) sehingga harus diangkat ke file sendiri. |

### 10 Bento Overview — progress ring skor (satu nilai, ada angka tengah)
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/codse-animata/animata/graphs/gauge-chart.tsx#L21-L104 (`GaugeChart`) |
| Alternatif | adopt/codse-animata/animata/graphs/donut-chart.tsx#L19-L80 (`DonutChart`) — `AS-IS`, tanpa `gap`/`showValue`; adopt/untitleduico-react/components/base/progress-indicators/progress-circles.tsx#L58-L119 (`ProgressBarCircle`) — `ADAPT`, butuh token tema `stroke-bg-quaternary`/`stroke-fg-brand-primary` + react-aria |
| Dependency | tidak ada dependency baru (SVG + `cn` lokal) |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Props sudah lengkap untuk skor trip: `progress`, `size`, `gap`, `showValue`, `trackClassName`, `progressClassName` (L7-L19). Nilai di-clamp 0–100 di L47-L48. Angka tengah dirender di L90-L99. Tidak ada `prefers-reduced-motion` di file ini. |

### 10 Bento Overview — ring bertumpuk untuk 3 sub-skor
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/codse-animata/animata/graphs/ring-chart.tsx#L72-L115 (`RingChart`), item `RingItem` di L4-L9 |
| Alternatif | tidak ada ring multi-arc lain di `adopt/`; reui hanya donut recharts (butuh edit data) |
| Dependency | `DonutChart` ikut tersalin — adopt/codse-animata/animata/graphs/donut-chart.tsx#L19-L80 |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Menerima prop `rings: RingItem[]` (L35), jadi data sub-skor masuk tanpa edit file. Latar kartu hardcoded `bg-zinc-950` (L89) — ganti tema lewat `className` prop yang sudah ada, bukan edit. Wajib salin `donut-chart.tsx` dengan path import disesuaikan. |

### 10 Bento Overview — progress bar progres pengemasan
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/codse-animata/animata/graphs/progress.tsx#L15-L67 (`Progress`) |
| Alternatif | adopt/untitleduico-react/components/base/progress-indicators/progress-indicators.tsx#L1-L123 — `ADAPT` (token tema + `cx` dari `@/utils/cx`) |
| Dependency | tidak ada dependency baru |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Bar tersegmen (lebar 2px, gap 2px, dihitung dari `offsetWidth` di L18-L26). Hanya prop `progress`, `filledClassName`, `emptyClassName` (L7-L13). Butuh parent ber-`group` untuk efek hover `group-hover/progress` (L50-L55). |

### 10 Bento Overview — kartu peran / anggota keluarga
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/codse-animata/animata/list/avatar-list.tsx#L48-L93 (`AvatarList`) |
| Alternatif | adopt/keenthemes-reui/registry-reui/bases/radix/reui/icon-tile.tsx#L106-L126 (`IconTile`) — `AS-IS`, untuk tile ikon peran tanpa foto |
| Dependency | tidak ada dependency baru |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Data peran masuk lewat prop `items?: AvatarData[]` (L51-L55, tipe L43-L46), jadi 6 foto Unsplash default (L3-L41) tidak terpakai. Tooltip nama+jabatan muncul saat hover (L85-L88), durasi 300ms; scale hover 200ms (L70). Memakai `<img>` biasa, bukan `next/image` (L77-L83) — tidak perlu diubah agar jalan di Next 16. |

### 10 Bento Overview — angka metrik yang menghitung naik
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/codse-animata/animata/text/counter.tsx#L50-L88 (`Counter`) |
| Alternatif | adopt/codse-animata/animata/text/ticker.tsx#L89-L99 (`Ticker`) — `AS-IS`, untuk angka satu digit yang berputar seperti slot |
| Dependency | `motion` (`motion/react`) — adopt/codse-animata/package.json#L75 |
| Versi | next ^16.4.6 · react ^19 · tailwindcss ^4.3.0 · motion ^12.38.0 (adopt/codse-animata/package.json#L75-L83) |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Props `targetValue`, `format`, `direction`, `delay` (L26-L49). Spring: `damping: 60, stiffness: 80` (L55-L58); mulai saat masuk viewport sekali (`once: true`, L59). Tidak ada penanganan reduced-motion. Nilai ditulis langsung ke `textContent` (L73-L77), jadi SSR menampilkan nilai awal (L79-L81). |

### 10 Bento Overview — badge peran/status kecil di kartu
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/untitleduico-react/components/base/badges/badges.tsx#L129-L165 (`Badge`), L166-L180 (`BadgeWithDot`) |
| Alternatif | adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L80-L97 (`Badge`) — `ADAPT-LIGHT`, tinggal pilih `variant`/`size`/`radius` |
| Dependency | `@untitledui/icons`, `@/components/foundations/dot-icon`, `@/utils/cx` (adopt/untitleduico-react/components/base/badges/badges.tsx#L3-L8) |
| Versi | next ^16.3.6 · react ^19.3.0 · tailwindcss ^4.3.3 · motion ^13.4.4 (adopt/untitleduico-react/package.json#L41-L53) |
| Lisensi | MIT — adopt/untitleduico-react/LICENSE#L1 |
| Catatan integrasi | Alasan ADAPT: kelas warna memakai token Untitled (`bg-utility-brand-50`, `ring-utility-brand-200`, dst., L10-L30) yang tidak ada di proyek target; `sortCx` + peta `BadgeTypeToColorMap` (L114-L128) harus ikut tersalin. Opsi lebih murah: badge reui yang hanya butuh `--info/--success/--invert` di `globals.css` (adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L14-L51). |

### 10 Bento Overview — tile ikon di dalam kartu bento
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/keenthemes-reui/registry-reui/bases/radix/reui/icon-tile.tsx#L29-L60 (`iconTileVariants`), L106-L126 (`IconTile`) |
| Alternatif | adopt/codse-animata/animata/bento-grid/eleven.tsx#L3-L14 (`BentoCard`) — `ADAPT` (bagian dari grid, bukan tile ikon) |
| Dependency | `class-variance-authority ^0.7.1`, `radix-ui ^1.4.3`, paket npm `cn ^0.3.0` (adopt/keenthemes-reui/package.json#L238-L258) |
| Versi | next 16.3.8 · react 19.2.7 · tailwindcss ^4.3.1 · motion ^12.38.0 (adopt/keenthemes-reui/package.json#L253-L265) |
| Lisensi | MIT — adopt/keenthemes-reui/LICENSE.md#L1 |
| Catatan integrasi | Hanya memakai token standar shadcn (`border-border`, `bg-background`, `bg-muted`, `text-primary`) — L38-L55, jadi tidak perlu tema reui. Ukuran diatur variabel CSS `--icon-tile-size` (L31-L33). Import `cn` dari paket npm `cn`, bukan `@/lib/utils` (L7); samakan alias atau ganti satu baris import. |

---

## Layar 12 — Trip Debrief

### 12 Trip Debrief — peta rute perjalanan
| | |
|---|---|
| Verdict | `SEARCH_ONLINE` |
| Sumber | `TIDAK DITEMUKAN DI KODE`. Enam query berbeda ke seluruh `adopt/` nihil komponen peta (tabel bukti di atas). Jejak terdekat hanya entri direktori registry: adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301 |
| Alternatif | tidak ada; `@mapcn` (MapLibre) dan `@flightcn` adalah registry eksternal, bukan file di `adopt/` |
| Dependency | belum ada di `adopt/`; kandidat: `maplibre-gl` + `react-map-gl` atau `react-leaflet` + `leaflet` |
| Versi | n/a — tidak ada sumber lokal |
| Lisensi | n/a — akan ditentukan oleh paket yang dipilih |
| Catatan integrasi | String pencarian yang dipakai online: `shadcn map component maplibre mapcn.dev registry`, lalu `npx shadcn@latest add https://mapcn.dev/r/<name>.json` (pola URL dari directory.json#L2301). Untuk Leaflet: `react-leaflet leaflet marker polyline route map component`. Kriteria wajib: mendukung polyline rute + marker berlabel, React 19, tanpa CSS global Leaflet yang bocor, dan bisa di-`dynamic(..., { ssr: false })` karena Next 16 App Router. |

### 12 Trip Debrief — radial skor multi-metrik (3–5 sub-skor)
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/keenthemes-reui/registry-reui/bases/radix/components/chart/c-chart-25.tsx#L22-L33 (data + config), L47-L138 (`RadialBarChart`) |
| Alternatif | adopt/untitleduico-react/components/application/charts/radar-charts.demo.tsx#L1-L30 — `ADAPT`, butuh `charts-base.tsx` + token `cx` |
| Dependency | `recharts 3.8.1`, `cn ^0.3.0`, wrapper `ChartContainer`/`ChartTooltip`/`ChartLegend` (adopt/keenthemes-reui/registry/bases/radix/ui/chart.tsx#L1-L13) + `ui/card` |
| Versi | next 16.3.8 · react 19.2.7 · tailwindcss ^4.3.1 · motion ^12.38.0 · recharts 3.8.1 (adopt/keenthemes-reui/package.json#L253-L292) |
| Lisensi | MIT — adopt/keenthemes-reui/LICENSE.md#L1 |
| Catatan integrasi | Alasan bukan AS-IS/ADAPT-LIGHT: `chartData` dan `chartConfig` adalah konstanta modul (L22-L33), label digambar oleh `label={{ position: "insideStart" }}` (L126-L131), dan skala dipaku 0–100 (L115-L120) — isi file berubah. Yang tetap dipakai: gradient + glow `defs` (L53-L85). Wajib ikut menyalin `registry/bases/radix/ui/chart.tsx` dan `ui/card.tsx`, serta menambah `--chart-1..--chart-5` di `globals.css`. |

### 12 Trip Debrief — donut total dengan angka di tengah
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/keenthemes-reui/registry-reui/bases/radix/components/chart/c-chart-19.tsx#L20-L37 (data + config), L142-L189 (`Pie` + `Label` tengah) |
| Alternatif | adopt/codse-animata/animata/graphs/donut-chart.tsx#L19-L80 (`DonutChart`) — `AS-IS` bila hanya butuh satu arc + `children` di tengah |
| Dependency | `recharts 3.8.1`, wrapper chart + `ui/card`, `cn` |
| Versi | next 16.3.8 · react 19.2.7 · tailwindcss ^4.3.1 · recharts 3.8.1 (adopt/keenthemes-reui/package.json#L253-L292) |
| Lisensi | MIT — adopt/keenthemes-reui/LICENSE.md#L1 |
| Catatan integrasi | Total dihitung dari `chartData` (L28) dan label tengah hardcoded `{(total / 1000).toFixed(1)}k` + teks "Total Visits" (L175-L183); ganti dua blok itu. `cornerRadius={8}`, `paddingAngle={4}` (L148-L149) memberi celah antar segmen seperti debrief Garmin. Wrapper `ChartContainer` butuh `--chart-*` di CSS. |

### 12 Trip Debrief — timeline fase trip (Diambil → Tiba → Selesai)
| | |
|---|---|
| Verdict | `AS-IS` |
| Sumber | adopt/keenthemes-reui/registry-reui/bases/radix/reui/timeline.tsx#L36-L76 (`Timeline`), L161-L175 (`TimelineItem`), L209-L218 (8 ekspor) |
| Alternatif | adopt/keenthemes-reui/registry-reui/bases/radix/components/timeline/c-timeline-1.tsx#L12-L51 (`Pattern`) — `ADAPT-LIGHT`, hanya isi anak `TimelineItem` yang diganti |
| Dependency | `radix-ui ^1.4.3` (`Slot`), paket npm `cn ^0.3.0` (adopt/keenthemes-reui/package.json#L238-L258) |
| Versi | next 16.3.8 · react 19.2.7 · tailwindcss ^4.3.1 · motion ^12.38.0 (adopt/keenthemes-reui/package.json#L253-L265) |
| Lisensi | MIT — adopt/keenthemes-reui/LICENSE.md#L1 |
| Catatan integrasi | Primitif murni komposisi: `Timeline` menerima `value`/`defaultValue`/`onValueChange`/`orientation` (L29-L34), item menandai selesai lewat `step <= activeStep` (L170). Tidak ada animasi — status `data-completed` yang di-style. Pola `c-timeline-3` memakai `IconPlaceholder` internal app (`@/app/(create)/...`, L12) sehingga pola itu berubah jadi `ADAPT`; `c-timeline-1` tidak punya import internal. |

### 12 Trip Debrief — badge skor/grade (A/B/C) di header debrief
| | |
|---|---|
| Verdict | `ADAPT-LIGHT` |
| Sumber | adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L80-L97 (`Badge`), varian `success-light`/`warning-light`/`destructive-light` L24-L37, ukuran `xl` L58 |
| Alternatif | adopt/shadcnblocks-kibo/packages/pill/index.tsx#L1-L166 — `AS-IS + CLI` bila butuh pill berikon; adopt/untitleduico-react/components/base/badges/badges.tsx#L129-L165 — `ADAPT` (token Untitled) |
| Dependency | `class-variance-authority ^0.7.1`, `radix-ui ^1.4.3`, `cn ^0.3.0` |
| Versi | next 16.3.8 · react 19.2.7 · tailwindcss ^4.3.1 (adopt/keenthemes-reui/package.json#L238-L292) |
| Lisensi | MIT — adopt/keenthemes-reui/LICENSE.md#L1 |
| Catatan integrasi | ADAPT-LIGHT karena hanya `variant`/`size`/`radius` yang dipilih — tapi varian `info`/`success`/`warning`/`invert` memakai token `bg-info`, `text-success-foreground`, `bg-invert` (L18-L23) yang harus ditambahkan ke `globals.css`; tanpa itu kelasnya tidak berefek. Atribut `style-vega`/`style-nova`/dst. pada `radius` (L63) juga berasal dari tema reui. |

### 12 Trip Debrief — tabel rincian metrik per anggota
| | |
|---|---|
| Verdict | `AS-IS + CLI` |
| Sumber | adopt/shadcnblocks-kibo/packages/table/index.tsx#L59-L93 (`TableProvider`), L145-L196 (`TableColumnHeader`), L197-L246 (`TableCell`/`TableRow`/`TableBody`) |
| Alternatif | adopt/untitleduico-react/components/application/table/table.tsx#L1-L30 — `ADAPT`, seluruhnya react-aria-components + token Untitled |
| Dependency | `@tanstack/react-table ^8.21.3`, `jotai ^2.15.0`, `lucide-react ^0.545.0`, `@repo/shadcn-ui` (adopt/shadcnblocks-kibo/packages/table/package.json#L6-L13) |
| Versi | next 16.1.6 · react ^19.2.4 · tailwindcss ^4.2.1 · recharts ^3.8.0 (adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101); paket table: react ^19.2.0 (packages/table/package.json#L11) |
| Lisensi | MIT — adopt/shadcnblocks-kibo/license.md#L1-L5 |
| Catatan integrasi | Registry resmi: `npx shadcn@latest add https://www.kibo-ui.com/r/table.json` — URL dibentuk dari `registryDependencies.push(\`https://www.kibo-ui.com/r/${pkg}.json\`)` di adopt/shadcnblocks-kibo/apps/docs/lib/package.ts#L65-L69, jadi `@repo/shadcn-ui` (table/button/dropdown-menu) ikut terpasang otomatis. Sorting memakai atom global (L40, L65) — dua tabel di satu halaman berbagi state sorting. |

### 12 Trip Debrief — gantt fase perjalanan (bar horizontal per fase)
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/shadcnblocks-kibo/packages/gantt/index.tsx#L71-L78 (`GanttFeature`), L1172-L1174 (`GanttProvider`), L1078 (`GanttFeatureList`) |
| Alternatif | adopt/keenthemes-reui/registry-reui/bases/radix/reui/timeline.tsx#L36-L76 — `AS-IS`, cukup untuk 3–4 fase tanpa drag |
| Dependency | `@dnd-kit/core ^6.3.1`, `@dnd-kit/modifiers ^9.0.0`, `@uidotdev/usehooks ^2.4.1`, `date-fns ^4.1.0`, `jotai ^2.15.0`, `lodash.throttle ^4.1.1`, `lucide-react ^0.545.0` (adopt/shadcnblocks-kibo/packages/gantt/package.json#L6-L18) |
| Versi | next 16.1.6 · react ^19.2.4 · tailwindcss ^4.2.1 (adopt/shadcnblocks-kibo/apps/docs/package.json#L74-L101) |
| Lisensi | MIT — adopt/shadcnblocks-kibo/license.md#L1-L5 |
| Catatan integrasi | Tidak bisa AS-IS: file 1469 baris menggabungkan sidebar, kanvas bulan, drag-resize, dan zoom (L1-L28 impor `@dnd-kit` + `date-fns`), dan fase trip harus dipetakan ke `GanttFeature { id, name, startAt, endAt, status, lane }` (L71-L78). Instalasi tetap lewat registry: `npx shadcn@latest add https://www.kibo-ui.com/r/gantt.json` (pola URL sama, adopt/shadcnblocks-kibo/apps/docs/lib/package.ts#L68). Untuk debrief statis, `Timeline` reui lebih murah. |

### 12 Trip Debrief — kalender tanggal trip (30 hari terakhir)
| | |
|---|---|
| Verdict | `ADAPT` |
| Sumber | adopt/shadcnblocks-kibo/packages/calendar/index.tsx#L46-L47 (`useCalendarMonth`/`useCalendarYear`), L194-L196 (`CalendarBody`), L315-L320 (`CalendarDatePicker`) |
| Alternatif | adopt/untitleduico-react/components/application/date-picker/date-picker.tsx — `ADAPT` (react-aria + token Untitled); reui `event-calendar` lebih berat (adopt/keenthemes-reui/registry-reui/bases/radix/reui/event-calendar/event-calendar.tsx, 1920 baris) |
| Dependency | `date-fns ^4.1.0`, `jotai`, `@repo/shadcn-ui` (adopt/shadcnblocks-kibo/packages/calendar/package.json#L6-L13) |
| Versi | next 16.1.6 · react ^19.2.4 · tailwindcss ^4.2.1 (adopt/shadcnblocks-kibo/apps/docs/package.json#L74-L101) |
| Lisensi | MIT — adopt/shadcnblocks-kibo/license.md#L1-L5 |
| Catatan integrasi | Status bulan/tahun disimpan di atom global (L46-L47) sehingga dua instance kalender saling mengikat; `CalendarBody` menerima `features` untuk dot penanda hari (L189-L196). Pasang lewat registry `https://www.kibo-ui.com/r/calendar.json`. Untuk debrief cukup satu bulan berjalan dengan dot hari trip. |

### 12 Trip Debrief — heatmap aktivitas harian trip
| | |
|---|---|
| Verdict | `AS-IS + CLI` |
| Sumber | adopt/shadcnblocks-kibo/packages/contribution-graph/index.tsx#L226-L240 (`ContributionGraphProps` + `ContributionGraph`), L365-L370 (`ContributionGraphCalendar`), L444-L452 (`ContributionGraphTotalCount`) |
| Alternatif | adopt/codse-animata/animata/graphs/commit-graph.tsx#L1-L43 (`CommitGraph`) — `AS-IS` versi SVG kecil tanpa dependency |
| Dependency | `date-fns ^4.1.0`, `@repo/shadcn-ui` (adopt/shadcnblocks-kibo/packages/contribution-graph/package.json#L6-L11) |
| Versi | next 16.1.6 · react ^19.2.4 · tailwindcss ^4.2.1 (adopt/shadcnblocks-kibo/apps/docs/package.json#L74-L101) |
| Lisensi | MIT — adopt/shadcnblocks-kibo/license.md#L1-L5 |
| Catatan integrasi | Semua data masuk lewat prop `data: Activity[]` + `labels`/`maxLevel`/`weekStart` (L226-L236), jadi tidak ada edit logika. Butuh `Activity { date, count, level }` (adopt/shadcnblocks-kibo/packages/contribution-graph/index.tsx#L26-L30) dan label bulan `DEFAULT_MONTH_LABELS` (adopt/shadcnblocks-kibo/packages/contribution-graph/index.tsx#L49-L63). Pasang lewat registry `https://www.kibo-ui.com/r/contribution-graph.json`. |

---

## Micro-interaction (bagian dari komponen di atas)

| Komponen | Trigger | Durasi / easing (nilai di kode) | Reduced-motion | Haptic |
|---|---|---|---|---|
| `GaugeChart` sweep nilai | mount + `useEffect` timeout 250ms lalu `progress` diterapkan | `duration-500` (transisi CSS pada `strokeDashoffset`) — adopt/codse-animata/animata/graphs/gauge-chart.tsx#L36-L41, L73, L81 | tidak ada di file | tidak ada |
| `Progress` bar stagger | mount, tiap bar delay `index * 6ms`, bar terisi `duration-75`, kosong `duration-300` | adopt/codse-animata/animata/graphs/progress.tsx#L30-L35, L47-L60 | tidak ada di file | tidak ada |
| `Counter` angka naik | masuk viewport (`useInView`, sekali) + `delay` prop | spring `damping 60`, `stiffness 80` — adopt/codse-animata/animata/text/counter.tsx#L55-L59, L66-L68 | tidak ada di file | tidak ada |
| `Ticker` angka slot | `delay` prop; tanpa `delay` angka tampil langsung | durasi reel `delay / 1000` detik, blur mengikuti velocity `min(|v|/900, 2.5px)` — adopt/codse-animata/animata/text/ticker.tsx#L47-L59 | tidak ada di file | tidak ada |
| `AvatarList` hover peran | hover kartu (`group-hover/avatar`) | scale `duration-200 ease-in-out`; tooltip `duration-300 ease-in-out` — adopt/codse-animata/animata/list/avatar-list.tsx#L70, L85 | tidak ada di file | tidak ada |
| `Timeline` fase selesai | perubahan `value`/`activeStep` | tanpa animasi; style `data-completed` — adopt/keenthemes-reui/registry-reui/bases/radix/reui/timeline.tsx#L170, L209-L218 | tidak ada di file | tidak ada |
| `Gantt` geser kanvas | scroll horizontal | `behavior: "smooth"` — adopt/shadcnblocks-kibo/packages/gantt/index.tsx#L1354-L1357 | tidak ada di file | tidak ada |

Konsekuensi untuk layar 12: tiga efek "hidup" di debrief (ring sweep, angka naik, bar stagger) **belum**
menghormati `prefers-reduced-motion` di file sumbernya. `GaugeChart` dan `Progress` memakai transisi CSS
(`duration-500`/`duration-*`), jadi bisa dimatikan dari pembungkus lewat
`@media (prefers-reduced-motion: reduce) { & * { transition: none } }` tanpa menyentuh file. `Counter` dan
`Ticker` menggerakkan `MotionValue` (adopt/codse-animata/animata/text/counter.tsx#L55-L77), sehingga butuh
edit: tambah `useReducedMotion()` dari `motion/react` dan lewati animasi saat nilainya `true`.

## Ringkasan verdict grup E

| Verdict | Jumlah | Item |
|---|---|---|
| `AS-IS` | 7 | gauge-chart, ring-chart, progress, avatar-list, counter, icon-tile, timeline (base) |
| `AS-IS + CLI` | 2 | kibo table, kibo contribution-graph |
| `ADAPT-LIGHT` | 1 | reui badge (skor) |
| `ADAPT` | 6 | bento grid, untitled badge (peran), radial skor reui, donut total reui, kibo gantt, kibo calendar |
| `SEARCH_ONLINE` | 1 | peta rute |

Tidak ada klaim `AS-IS` dari repo tanpa LICENSE di grup ini. Tidak ada komponen visx.

