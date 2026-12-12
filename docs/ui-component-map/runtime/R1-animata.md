# R1 — Runtime Capture: Animata (animata.design)

Tanggal: 12 Des 2026. Viewport setiap uji: **390×844, DPR 3, mobile+touch** (chrome-devtools MCP).
Semua URL adalah situs vendor yang hidup, bukan build lokal. Verdict statis diambil dari
`docs/ui-component-map/VERIFIED.md`; file itu tidak diubah.

Catatan tema: situs vendor memakai tema gelapnya sendiri (stage `#111110`, teks `#EFEEEB`).
Token target (`#F7F6F2`, `#FFFFFF`, `#C2410C`, `#157F54`, …) **tidak muncul satu pun**
di render. Ini mengonfirmasi gerbang §0.3d VERIFIED (token di simpul dalam), bukan membantahnya.

### #19 Bento angka counting — codse-animata/Counter
- URL: https://animata.design/docs/text/counter (Animated Counter — Text React Component)
- Langkah: muat ulang halaman, sampel teks tiap 16 ms selama 3,5 s; klik `Replay`.
- Klaim statis: `AS-IS` 100/100 (`motion/react`, `useSpring`, `useInView`)
- Teramati:
  - Warna: stage `#111110`, angka `#EFEEEB` 36 px, `font-variant-numeric: tabular-nums`
  - Interaksi: pada muat segar angka naik `0 → 1 → 49 → 75 → 96 → … → 1.000` (spring, ±2 s). Tombol `Replay` **tidak** me-reset nilai (61 sampel, teks tetap `1.000`) — replay hanya me-remount preview situs, bukan mengulang animasi.
  - Reduced motion: `prefers-reduced-motion: reduce` aktif, angka **tetap** beranimasi (`985 → 988 → 991 → … → 997`).
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal (font lokal situs).
- Bukti: `runtime/R1-animata/19-counter.png`, `runtime/R1-animata/19-counter-console.txt`
- Runtime verdict: **CONFIRMED** (menghitung naik) + temuan reduced-motion
- Dampak ke skor: tetap 100/100 (kegagalan reduced-motion adalah integrasi, bukan isi hook)
- Catatan implementasi: animasi hanya jalan sekali karena `useInView({once:true})`; untuk replay di app, pasang `key` baru pada `Counter`.

### #23 Bento progress bar — codse-animata/Progress
- URL: https://animata.design/docs/graphs/progress (Animated Progress — Graphs)
- Langkah: muat halaman, baca 88 bar; klik `Replay`, sampel 6×120 ms.
- Klaim statis: `AS-IS` 100/100 (prop `progress`, `filledClassName`, `emptyClassName`)
- Teramati:
  - Warna: kartu `bg-card` dark `oklab(0.949 … /0.06)` di atas `#111110`; label `#A4A29D`; nilai `#F5F5F5` 22 px `tabular-nums`; bar terisi `oklch(0.707 0.165 254.624)` ≈ **#2B7FFF** (blue-500), bukan `#C2410C`.
  - Interaksi: 352 px lebar → **88 bar** 2 px + gap 2 px; 30% terisi; `Replay` tidak mengubah nilai (30% konstan), transisi bar `duration-75`/`duration-300`.
  - Reduced motion: tidak ada animasi CSS/JS tersisa setelah settle; tidak ada yang perlu dihentikan.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R1-animata/23-progress.png`, `runtime/R1-animata/23-progress-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap 100/100 statis, tetapi warna bar harus diganti ke `--accent-voice` (lihat temuan token di RUNTIME-VERIFIED).
- Catatan implementasi: `bg-blue-500` ada di simpul dalam; `filledClassName` bisa menimpanya, jadi pewarnaan tetap terjangkau prop — tidak menurunkan verdict.

### #24 Bento gauge skor — codse-animata/GaugeChart
- URL: https://animata.design/docs/graphs/gauge-chart
- Langkah: muat halaman, baca SVG dan animasi; nilai demo 70.
- Klaim statis: `AS-IS` 100/100 (SVG murni, tanpa token tema)
- Teramati:
  - Warna: kartu `#EEEEEE`, teks `#F5F5F5`; cincin track `#F5F5EB`, progres `#00C950` (hijau), bukan `#157F54`.
  - Interaksi: tidak ada kontrol; animasi `stroke-dashoffset` `duration-500` berjalan sekali (1 animation `running`, 500 ms).
  - Reduced motion: tidak diuji ulang per-komponen; animasi hanya transisi CSS 500 ms.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R1-animata/24-gauge-chart.png`, `runtime/R1-animata/24-gauge-chart-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap.
- Catatan implementasi: warna hijau/biru adalah default demo; di app wajib lewat `className`/CSS var.

### #25 Bento ring 3 sub-skor — codse-animata/RingChart
- URL: https://animata.design/docs/graphs/ring-chart
- Langkah: muat halaman, baca 3 cincin SVG (stroke) dan animasi.
- Klaim statis: `AS-IS` 100/100 (`rings`, `DonutChart` ikut)
- Teramati:
  - Warna: kartu `#09090B`; 3 cincin `#F5003D`, `#7DCD00`, `#00D7BF` (+bayangan `#EC003F`, `#7CCF00`, `#00D5BE`). Tidak satu pun token target.
  - Interaksi: tanpa kontrol; 3 animasi `running`, masing-masing 500 ms (transisi `stroke-dashoffset`).
  - Reduced motion: tidak ada media query yang mematikan transisi ini.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R1-animata/25-ring-chart.png`, `runtime/R1-animata/25-ring-chart-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap (ring berwarna tetap bisa ditimpa `className`).
- Catatan implementasi: `RingChart` butuh `DonutChart` (file pendukung) — sudah ikut di paket.

### #22 Bento kartu anggota — codse-animata/AvatarList
- URL: https://animata.design/docs/list/avatar-list
- Langkah: muat halaman, baca 6 item + tooltip, ukur animasi.
- Klaim statis: `AS-IS` 94/100 (prop `items` opsional, fallback `data`)
- Teramati:
  - Warna: stage `#111110`, kartu `#0A0A0A`, tooltip `#EFEEEB` dengan teks `#111110`; nama/role `#EFEEEB`.
  - Interaksi: tanpa kontrol; 6 animasi `bg-position` 3000 ms `running` (shimmer foto). Teks demo: John Doe, Jane Smith, David Johnson, Emily Davis, Michael W…
  - Reduced motion: tidak dimatikan (animasi CSS jalan penuh saat reduce, lihat butir reduced-motion grup).
  - Console: 0 error, 0 warning.
  - Jaringan: foto avatar dimuat dari URL eksternal (bukan CDN paket komponen).
- Bukti: `runtime/R1-animata/22-avatar-list.png`, `runtime/R1-animata/22-avatar-list-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap.
- Catatan implementasi: shimmer 3 s adalah CSS `bg-position`; kalau tidak perlu, hapus lewat `className`.

### Lintas layar — hook reduced-motion (#57) — codse-animata/usePrefersReducedMotion
- URL: diuji lewat dua demo beranimasi di grup ini — https://animata.design/docs/text/counter dan https://animata.design/docs/overlay/modal
- Langkah: emulasi `prefers-reduced-motion: reduce` (viewport tetap 390×844), muat ulang, klik trigger modal, sampel transform/opacity.
- Klaim statis: `AS-IS` 100/100 (hook `useSyncExternalStore` + `matchMedia`, tanpa CSS)
- Teramati:
  - Warna: n/a (hook).
  - Interaksi: **hook bekerja** (`matchMedia(...).matches === true` dibaca), tetapi konsumen demo tidak memakainya: Counter tetap spring (`985→997`) dan modal tetap fade (`opacity 0.146 → 1`, transform statis `none`).
  - Reduced motion: **animasi tidak berhenti** di kedua demo.
  - Console: 0 error, 0 warning.
  - Jaringan: n/a.
- Bukti: `runtime/R1-animata/19-counter.png`, `runtime/R1-animata/48-modal.png`
- Runtime verdict: **REFUTED** untuk klaim "hook mematikan animasi saat diemulasi" (hook-nya benar; yang refuted adalah perilaku terintegrasi)
- Dampak ke skor: #57 tetap `AS-IS` (isinya tidak cacat); verdict animasi #19/#48 tidak naik, dan wajib dibungkus `<MotionConfig reducedMotion="user">` di implementasi.
- Catatan implementasi: `useSpring`/`AnimatePresence` tidak otomatis menghormati reduce — harus dibungkus `MotionConfig`.

### #15/#42 Kartu fokus 2 aksi + press — codse-animata/card-stack
- URL: https://animata.design/docs/card/card-stack
- Langkah: muat halaman (preview butuh ±3 s), snapshot a11y, klik tombol `Show next card` (uids 1_39), ukur transform 3 kartu.
- Klaim statis: #15/#42 `ADAPT` 82/76 (`PROMOTE_SPRING`/`PRESS_SPRING` privat)
- Teramati:
  - Warna: kartu `#000000` di stage `#111110`, teks `#EFEEEB`; tanpa token target.
  - Interaksi: klik `Show next card` menukar kartu teratas (Hari Lamichhane → Sudha Shrestha), z-index 20/5/0 stabil, 0 animasi CSS. Tombol bisa difokus keyboard (a11y tree: `button "Show next card"`). Drag jari sintetis via `PointerEvent` **tidak** menggerakkan kartu (Motion menolak event tak-trusted); uji drag tidak selesai.
  - Reduced motion: kelas `motion-reduce:transition-none` ada di kartu (CSS variant), tetapi tidak diverifikasi drag.
  - Console: 0 error, 0 warning.
  - Jaringan: 3 foto dari `assets.lummi.ai`.
- Bukti: `runtime/R1-animata/42-card-stack.png`, `runtime/R1-animata/42-card-stack-next.png`, `runtime/R1-animata/42-card-stack-after-drag.png`
- Runtime verdict: **CONFIRMED** (jalur tombol) · drag: **BLOCKED** (butuh pointer trusted; MCP drag belum dijalankan)
- Dampak ke skor: tetap `ADAPT`.
- Catatan implementasi: `PROMOTE_SPRING` memang bukan export — runtime tidak mengubah itu; tombol next adalah satu-satunya jalur yang terbukti.

### #48 Overlay takeover — codse-animata/modal
- URL: https://animata.design/docs/overlay/modal
- Langkah: muat, klik `Open Modal`, sampel transform/opacity 6×60 ms, kirim `Escape`.
- Klaim statis: `ADAPT` 76/100 (trigger + state terkunci di komponen)
- Teramati:
  - Warna: dialog `#000000`, radius **16 px**, teks `#EFEEEB`. Target kartu fokus `28px`/`#FFFFFF` tidak terpenuhi.
  - Interaksi: buka beranimasi spring — matriks berubah `scale 0.85 → 1` dengan overshoot (`0.998 / -0.088`), opacity `0.15 → 1`. `Escape` **tidak menutup** dialog (`role="dialog"` masih ada setelah 700 ms).
  - Reduced motion: transform menjadi `none` (skala mati) tetapi fade opacity tetap `0.146 → 1`.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R1-animata/48-modal.png`, `runtime/R1-animata/48-modal-console.txt`
- Runtime verdict: **CONFIRMED** untuk visual + **REFUTED** untuk dismiss keyboard
- Dampak ke skor: tetap `ADAPT` (sudah turun); temuan Esc wajib masuk rencana implementasi.
- Catatan implementasi: tambahkan handler `keydown Escape` + `aria-modal` sendiri; jangan mengandalkan `modal.tsx` apa adanya.

### #21 Bento grid — codse-animata/bento-grid
- URL: https://animata.design/docs/bento-grid/three (demo di `<iframe class="stage-frame">` same-origin)
- Langkah: muat, akses `iframe.contentDocument`, ukur grid dan kartu di dalamnya.
- Klaim statis: `ADAPT` 76/100
- Teramati:
  - Warna: iframe body `#000000`; kartu `#FFFFFF`, radius **32 px**; stage luar `#111110`.
  - Interaksi: tanpa kontrol.
  - Reduced motion: n/a (tidak ada animasi aktif, 0 `getAnimations`).
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
  - **Layout:** iframe selebar **302 px**, tetapi grid `w-fit` hanya **208 px** dan kartu 208×208 — di 390 px grid tidak mengisi lebar (sisa 94 px kosong). Pecah/tidak responsif di layar target.
- Bukti: `runtime/R1-animata/21-bento-grid.png`, `runtime/R1-animata/21-bento-grid-console.txt`
- Runtime verdict: **CONFIRMED** dengan temuan layout 390 px
- Dampak ke skor: tetap `ADAPT`; temuan responsif masuk RUNTIME-VERIFIED.
- Catatan implementasi: `w-fit` pada grid harus diganti `w-full` + `grid-cols-1` di mobile; radius 32 → 28.

### Ringkasan R1

| # | Komponen | Runtime |
|---|---|---|
| 19 | Counter | CONFIRMED (+reduced-motion gagal) |
| 23 | Progress | CONFIRMED |
| 24 | GaugeChart | CONFIRMED |
| 25 | RingChart | CONFIRMED |
| 22 | AvatarList | CONFIRMED |
| 57 | usePrefersReducedMotion | REFUTED (integrasi) |
| 15/42 | card-stack | CONFIRMED (tombol) / drag BLOCKED |
| 48 | modal | CONFIRMED + Esc REFUTED |
| 21 | bento-grid | CONFIRMED + layout 390 px |

Temuan khusus R1: (1) `motion/react` beranimasi normal di React 19 — tidak ada error hydration/console;
(2) `usePrefersReducedMotion` tidak dipakai oleh demo mana pun, jadi reduced-motion **tidak** berlaku;
(3) tidak ada satu pun warna token target muncul — tema vendor yang tampil.

---

## Tambahan cakupan penuh (P2)

| # | URL demo | Teramati | Console | Verdict |
|---|---|---|---|---|
| 14 | `/docs/card/flip-card` | dua wajah kartu 3D (`backface-hidden`), bg `#18181B`, radius **32px**; teks "TOPIC Programming / What is programming?"; tombol `Replay` ada | 0/0 | CONFIRMED |
| 46 | `/docs/button/status-button` | tombol status h-12 (48px), bg **`#00BBA7`** teks `#FFFFFF`, radius pill; label "Add to cart"; alur idle→loading→selesai tidak dipicu | 0/0 | CONFIRMED (state transition tidak diuji) |
| 49 | `/docs/button/icon-ripple` | 1 animasi berjalan; tidak ada warna terukur (kanvas/efek transparan); `Replay` ada | 0/0 | CONFIRMED render · ripple tidak diukur |
| 58 | `/docs/navigation/shift-tabs` | nav bg **`#1A1A1A`** r12px; pill aktif **`#111110`** dengan teks ungu **`#A297D8`**; item lain `#EFEEEB` | 0/0 | CONFIRMED |
| 18 | NotificationCard | **URL-NOT-FOUND** — tidak ada slug `notification-card` di `animata.design/sitemap.xml` (2 percobaan: `/docs/card/notification-card`, `/docs/cards/notification-card`) | — | BLOCKED |
| 59 | CategorySkeleton | **URL-NOT-FOUND** — tidak ada halaman `skeleton` di sitemap (skeleton hanya ada di kode) | — | BLOCKED |

Catatan: #14 radius 32px lagi-lagi bukan 28px target; #46 hijau `#00BBA7` bukan `#157F54`.
