# R3 — Runtime Capture: Registry shadcn / ReUI / Kibo / Intent

Tanggal: 12 Des 2026. Viewport **390×844, DPR 3, mobile+touch**.
Situs vendor dalam mode gelap (`body #000000` / `#0A0A0A`), kartu `#171717`/`#262626`.

## Fokus khusus: `animate-in` / `fade-in-0` tanpa `tw-animate-css`

Diuji dengan menyisipkan elemen uji `div.animate-in.fade-in-0.zoom-in-95` ke halaman (bukan
mengubah komponen) dan membaca `getComputedStyle`:

| Situs | `animation-name` | durasi | Kesimpulan |
|---|---|---|---|
| ui.shadcn.com (radix) | `enter` | 0.15 s | utility **ada** (tw-animate-css dimuat) |
| shadcnblocks.com (kibo) | `enter` | 0.20 s | utility **ada**, walau `package.json` kibo tidak mendeklarasikannya |

Artinya: kelas `animate-in` **benar-benar beranimasi di situs vendor karena CSS `@keyframes enter`
dimuat**. Tidak ada situs uji yang tidak memuat plugin, jadi "tanpa plugin = diam" tidak bisa
dibuktikan langsung di runtime — yang terbukti: animasi berasal dari utility plugin, bukan dari
komponen. Repo target tidak punya `globals.css`/`tw-animate-css` (§0.2 VERIFIED) → risiko tetap.

### #45/#51/#53 Sheet fase + drawer pintasan — shadcn-ui-ui/Drawer
- URL: https://ui.shadcn.com/docs/components/radix/drawer (Drawer - shadcn/ui)
- Langkah: klik `Open Drawer`, sampel 8×80 ms, kirim `Escape`.
- Klaim statis: `ADAPT-LIGHT` 81/100 (vaul + `animate-in`, token `bg-background`)
- Teramati:
  - Warna: konten `bg-popover` → **`#171717`**, overlay `bg-black/10` → `#000000` (dengan `backdrop-blur-xs`), teks `text-popover-foreground`.
  - Interaksi: konten beranimasi `slideFromBottom` 0.5 s; transform turun `438.656px → 93.7 → 23.4 → 5.6 → 0`; overlay `fadeIn`. Tinggi 438.656 px, lebar 390 px penuh. `Escape` **menutup** drawer (`role=dialog` hilang, fokus kembali ke tombol).
  - Reduced motion: tidak diulang per-komponen (animasi CSS murni 0.5 s).
  - Console: 0 error; 1 warning pihak ketiga: `width(-1)/height(-1) of chart …` (dari chart di halaman docs, bukan drawer).
  - Jaringan: tidak ada aset eksternal.
  - **Snap point:** demo drawer shadcn tidak mengekspos `snapPoints`; tidak ada demo snap di 390 px → tidak teruji.
- Bukti: `runtime/R3-registry/45-drawer-open.png`, `runtime/R3-registry/45-drawer-console.txt`
- Runtime verdict: **CONFIRMED** untuk open/close/Esc · snap point **BLOCKED** (demo tidak ada)
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: `slideFromBottom`/`fadeIn` berasal dari `tw-animate-css`; tanpa plugin, drawer tetap terbuka tetapi tanpa animasi masuk.

### #105 Guardrail HITL — shadcn-ui-ui/AlertDialog
- URL: https://ui.shadcn.com/docs/components/radix/alert-dialog
- Langkah: klik `Show Dialog`, sampel opacity/transform/animation 6×60 ms.
- Klaim statis: `ADAPT-LIGHT` 81/100 (`bg-background` + `animate-in/zoom-in-95`)
- Teramati:
  - Warna: konten `#171717`, radius **14 px**, teks "Are you absolutely sure? This action cannot be undone."; overlay gelap.
  - Interaksi: `animation-name: enter` 0.15 s; opacity langsung `1`, transform `matrix(1,0,0,1,0,0)` → `none` (zoom-in selesai <60 ms pertama).
  - Reduced motion: tidak diuji per-komponen.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/105-alert-dialog.png`, `runtime/R3-registry/105-alert-dialog-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT` (warna aksi HITL tetap harus `--warn-hitl`).
- Catatan implementasi: radius 14 px ≠ 28 px target; warna larangan `#DC2626` tidak ada di demo.

### #2 Progress step — keenthemes-reui/Stepper
- URL: https://reui.io/docs/components/radix/stepper
- Langkah: muat, baca `data-slot="stepper-*"` dan warnanya.
- Klaim statis: `ADAPT-LIGHT` 75/100 (indikator `bg-accent`, garis `bg-muted` di `StepperItem`)
- Teramati:
  - Warna: indikator `border-background bg-accent` → **`#E5E5E5`** dengan teks **`#171717`**, 24×24 px, radius pill; separator pertama **`#E5E5E5`**, berikutnya **`#262626`** (51×2 px). Tidak ada `#C2410C`.
  - Interaksi: tanpa kontrol di blok contoh; state aktif ditandai `bg-accent`.
  - Reduced motion: tidak ada animasi (`getAnimations` hanya `spin` dari spinner halaman).
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/2-stepper.png`, `runtime/R3-registry/2-stepper-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: `bg-accent`/`bg-muted` terbukti ada di simpul indikator/separator — pewarnaan hanya lewat tema.

### #39 Timeline fase trip — keenthemes-reui/Timeline
- URL: https://reui.io/docs/components/radix/timeline
- Langkah: muat, baca `data-slot="timeline*"`.
- Klaim statis: `ADAPT-LIGHT` 87/100 (`border-primary/20`, `group-data-completed:border-primary`)
- Teramati:
  - Warna: timeline `#000000` (transparan), teks `#D4D4D4`; `timeline-date` `#A1A1A1` 12 px; indikator 16 px, background transparan (border `border-primary/20` — tidak terlihat pada tema gelap demo), lebar item 229 px.
  - Interaksi: tidak ada kontrol; state `data-completed` tidak ada di demo.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/39-timeline.png`, `runtime/R3-registry/39-timeline-console.txt`
- Runtime verdict: **CONFIRMED** (struktur + token inner)
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: `border-primary/20` praktis tak terlihat di tema gelap; di target pakai `--border-input`.

### #26 Tile ikon bento — keenthemes-reui/IconTile
- URL: https://reui.io/docs/components/radix/icon-tile
- Langkah: muat, baca `data-slot="icon-tile"`.
- Klaim statis: `ADAPT-LIGHT` 81/100 (8 varian bertoken, `after:bg-card`)
- Teramati:
  - Warna: tile 40×40 px, `bg` **`#FFFFFF`**, ikon `#D4D4D4`, radius **8 px** (target 16 px). `after:bg-card` tidak terlihat (pseudoelemen).
  - Interaksi: non-interaktif.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/26-icon-tile.png`, `runtime/R3-registry/26-icon-tile-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: 8 varian tetap terkunci token; radius 8 px harus dinaikkan ke 16 px via `className` pada akar.

### #34 Heatmap harian — shadcnblocks-kibo/ContributionGraph
- URL: https://www.shadcnblocks.com/component/contribution-graph/contribution-graph-standard-1
- Langkah: muat, baca `fill` tiap `rect` dan `data-level`.
- Klaim statis: `ADAPT-LIGHT` 75/100 (`fill-muted*` per level)
- Teramati:
  - Warna: cell 11 px; level 0 **`#EBEDF0`**, level 1 **`#9BE9A8`**, level 2 **`#40C463`**, level 3 **`#30A14E`** (palet GitHub). Gradasi oranye `--accent-voice` tidak ada.
  - Interaksi: tooltip per sel (tidak diuji hover); tanpa kontrol.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/34-contribution-graph.png`, `runtime/R3-registry/34-contribution-graph-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: 4 level harus dipetakan ke 4 langkah `--accent-voice-soft → --accent-voice`.

### #12 Input OTP — shadcn-ui-ui/InputOTP
- URL: https://ui.shadcn.com/docs/components/radix/input-otp
- Langkah: klik `Preview`, baca 6 slot, ketik `123` ke input OTP.
- Klaim statis: `ADAPT-LIGHT` 81/100 (token shadcn di slot)
- Teramati:
  - Warna: 6 slot masing-masing **32 px** lebar; bg **`#FFFFFF`** (kontras aneh di halaman gelap), border `rgba(255,255,255,0.15)`, radius ujung 10 px / tengah 0 px, glyph `#FAFAFA`.
  - Interaksi: input OTP menerima ketikan (`value` menjadi `123456`); fokus pindah antar slot.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/12-input-otp.png`, `runtime/R3-registry/12-input-otp-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: border target `--border-input #8C867B` (3.34:1) belum terpenuhi; ukuran 32 px perlu dicek terhadap target sentuh 44 px (slot OTP dikecualikan dari aturan tombol).

### #102 Upload / drag-drop foto — shadcnblocks-kibo/Dropzone
- URL: https://www.shadcnblocks.com/component/dropzone/dropzone-standard-1
- Langkah: muat, cari elemen `border-dashed`, baca border/bg/radius.
- Klaim statis: `ADAPT-LIGHT` 75/100 (`bg-muted`, `text-muted-foreground` di sub-komponen)
- Teramati:
  - Warna: area drop `background #000000` (tema gelap), border **dashed `oklch(0.922 0 0)` ≈ `#EBEBEB`**, radius 0 px pada elemen yang diukur (radius di wrapper luar).
  - Interaksi: drag-drop file **tidak** diuji (membuka file picker / butuh file sistem).
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/102-dropzone.png`, `runtime/R3-registry/102-dropzone-console.txt`
- Runtime verdict: **CONFIRMED** (render) · drop **BLOCKED**
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: status kosong/isi tetap memakai `bg-muted`/`text-muted-foreground` — sesuai alasan statis.

### #54 Drawer 6 pintasan (kibo) — shadcnblocks-kibo/Drawer
- URL: https://www.shadcnblocks.com/component/drawer/drawer-bottom-1
- Langkah: klik `Open Drawer`, sampel 7×70 ms, kirim `Escape`.
- Klaim statis: `ADAPT-LIGHT` 75/100 (`@repo/...`, `bg-background`, `animate-in` tanpa deklarasi)
- Teramati:
  - Warna: konten **`#FFFFFF`**, radius **`12px 12px 0 0`**, tinggi **301 px** pada 390 px (isi "Drawer Title / This is a simple bottom drawer…").
  - Interaksi: `slideFromBottom`, transform `24 → 87 → 33 → 13 → 5.6 → 1.7 → 0` px; `data-vaul-drawer` ada. `Escape` **tidak menutup** (masih ada setelah 500 ms).
  - Reduced motion: tidak diuji ulang.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/54-kibo-drawer.png`, `runtime/R3-registry/54-kibo-drawer-open.png`, `runtime/R3-registry/54-kibo-drawer-console.txt`
- Runtime verdict: **CONFIRMED** (buka + animasi) · **REFUTED** (dismiss keyboard absen)
- Dampak ke skor: tetap `ADAPT-LIGHT`; temuan Esc masuk rencana implementasi.
- Catatan implementasi: vaul default memang tidak menutup lewat `Escape`; tambahkan `onKeyDown` sendiri.

### #55 Label pintasan keyboard (kibo Kbd) — shadcnblocks-kibo/Kbd
- URL: **URL-NOT-FOUND** untuk sumber kibo. Dua percobaan: `https://www.shadcnblocks.com/blocks/kbd` (halaman blok, bukan demo kbd; daftar tombol hanya Preview/Code) dan `sitemap.xml` (5.997 URL, tanpa slug `kbd`).
- Klaim statis: `AS-IS` 83/100
- Teramati (hanya proksi shadcn, **bukan** sumber kibo): https://ui.shadcn.com/docs/components/radix/kbd — 6 `<kbd>`, bg **`#262626`**, teks **`#A1A1A1`**, 12 px, radius 6 px, lebar 20–21 px; 0 error console.
- Bukti: `runtime/R3-registry/55-kbd.png`, `runtime/R3-registry/55-kbd-console.txt` (proksi shadcn)
- Runtime verdict: **BLOCKED** — demo kibo tidak dipublikasikan; bukti proksi tidak dipakai untuk menaikkan/menurunkan verdict
- Dampak ke skor: tetap `AS-IS` 83/100 (statis).
- Catatan implementasi: `Kbd` kibo 28 baris, satu simpul `<kbd>` — risiko runtime rendah, tetapi tidak terbukti di situs.

### #6 Date/time picker — irsyadadl-intentui
- URL: https://intentui.com/docs/components/date-and-time/date-picker (Date Picker / Intent UI)
- Langkah: dua percobaan — klik tombol `Calendar`, lalu klik input demo; baca `[role=grid]`.
- Klaim statis: `ADAPT-LIGHT` 81/100
- Teramati:
  - Warna: halaman termuat, tidak ada error console.
  - Interaksi: tombol `Calendar` yang ditemukan berada di panel kode, bukan demo; tidak ada `[role="grid"]`/popover yang terbuka (`opened === null`). Trigger demo tidak ditemukan pada 390 px.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R3-registry/6-date-picker.png`, `runtime/R3-registry/6-date-picker-open.png`, `runtime/R3-registry/6-date-picker-console.txt`
- Runtime verdict: **BLOCKED** — trigger demo tidak terjangkau (2 percobaan)
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: uji ulang dengan mengambil uid tombol dari snapshot a11y halaman, bukan `textContent === 'Calendar'`.

### #38 Tabel metrik — shadcnblocks-kibo/TableProvider
- Tidak diuji: waktu sesi habis sebelum halaman komponen tabel kibo dibuka.
- Runtime verdict: **BLOCKED** (belum dijalankan; bukan REFUTED)
- Dampak ke skor: tetap `ADAPT-LIGHT` 75/100.

### Ringkasan R3

| # | Komponen | Runtime |
|---|---|---|
| 45/51/53 | Drawer vaul | CONFIRMED (Esc menutup) · snap BLOCKED |
| 105 | AlertDialog | CONFIRMED (`enter` 0.15 s) |
| 2 | Stepper | CONFIRMED |
| 39 | Timeline | CONFIRMED |
| 26 | IconTile | CONFIRMED |
| 34 | ContributionGraph | CONFIRMED (palet GitHub) |
| 12 | InputOTP | CONFIRMED (6 slot, ketik jalan) |
| 102 | Dropzone | CONFIRMED render · drop BLOCKED |
| 54 | Drawer kibo | CONFIRMED · Esc REFUTED |
| 55 | Kbd kibo | BLOCKED (URL-NOT-FOUND) |
| 6 | Date picker | BLOCKED (trigger) |
| 38 | Table | BLOCKED (belum diuji) |

Temuan khusus R3: `animate-in` beranimasi di **kedua** situs vendor karena plugin CSS dimuat;
tidak ada bukti hidup tanpa plugin. Drawer vaul bekerja di 390 px (tinggi 438.656 px / 301 px),
tetapi hanya drawer shadcn yang menutup lewat `Escape`; drawer kibo tidak. Demo snap point
tidak tersedia sehingga perilaku snap di 390 px belum terbukti.

---

## Tambahan cakupan penuh (P2, 12 Des 2026)

Semua halaman dimuat pada 390×844 DPR3 touch, tab `Preview` diaktifkan bila ada. Angka warna
adalah hex hasil `getComputedStyle` pada elemen demo pertama yang terukur (bukan tema target).

| # | Sumber/demo | Teramati | Console | Verdict |
|---|---|---|---|---|
| 1 | shadcn Input `/docs/components/radix/input` | input bg `#FFFFFF`, radius 10px, teks 16px; tombol `#262626` | 0/0 | CONFIRMED |
| 3 | shadcn ToggleGroup | item aktif bg `#262626`, tidak aktif transparan, radius 10px, 14px | 0/0 | CONFIRMED |
| 4 | intent Tag Group | halaman + chip demo tampil; selected indicator `#50A2FF` (biru), radius 8px | 0/0 | CONFIRMED (warna chip tidak terisolasi selector) |
| 7 | shadcn InputGroup | input bg `#FFFFFF` r10px; `alert` bg `#161616` r18px | 0/0 | CONFIRMED |
| 8 | shadcn Select | trigger bg `#FFFFFF` r10px, teks `#A1A1A1` 14px | 0/0 | CONFIRMED |
| 9 | shadcn Badge | badge `#E5E5E5`/teks `#171717` r26px 12px; varian destructive `#FF6469` | 0/0 | CONFIRMED |
| 10/11/101 | shadcn Card | `card` bg `#171717` r14px; footer `#262626` | 0/0 | CONFIRMED (sumber sama) |
| 13 | intent Card | halaman + contoh kartu tampil, 0 error | 0/0 | CONFIRMED |
| 20 | Untitled UI Badges | badge pill bg `#F9F5FF` teks `#6941C6` r9999px; solid `#FFFFFF`/`#404040` r6px | 0/0 | CONFIRMED |
| 27 | shadcn Switch | track `#FFFFFF` r-full; thumb `#FAFAFA`; 18.9px font site | 0/0 | CONFIRMED |
| 28 | kibo Status | badge `#F5F5F5`/`#171717` r32px; dot status `#00BC7D` | 0/0 | CONFIRMED |
| 29 | intent Button | tombol primer bg `#155DFC` teks `#FFFFFF` r8px | 0/0 | CONFIRMED |
| 31 | reui Badge | badge `#E5E5E5`/`#171717` r6px 12px | 0/0 | CONFIRMED |
| 32 | reui Chart c-chart-19 | card `#171717` r14px; 3 animasi chart | 0/0 | CONFIRMED (angka tengah tidak dibaca terpisah) |
| 33 | kibo Gantt range | card `#FFFFFF`; bar kuning `#FFF085`/teks `#894B00`; grid `#F5F5F5` r8px | 0/0 | CONFIRMED |
| 35 | kibo Calendar | sel `#F5F5F5` r6px; tombol `#171717` | 0/0 | CONFIRMED |
| 37 | reui Chart c-chart-25 | card `#171717` r14px; 3 animasi radial | 0/0 | CONFIRMED |
| 38 | kibo Data Table | tabel + checkbox tampil, header `#F5F5F5`; sort belum diklik | 0/0 | CONFIRMED (interaksi sort tidak diuji) |
| 41 | animate-ui Click | halaman redirect ke `/docs/primitives/animate-ui/click`; 2 animasi; `Replay` ada | 0/0 | CONFIRMED |
| 44 | animate-ui AutoHeight | kartu `#171717` r14px; 2 animasi (tinggi) | 0/0 | CONFIRMED (trigger tidak diklik) |
| 50 | kibo Dialog standard | halaman + kartu demo tampil (`#FFFFFF`); dialog belum dibuka, dismiss belum diuji | 0/0 | CONFIRMED render halaman · open/dismiss **BLOCKED** |
| 52 | intent Keyboard | halaman + contoh kbd tampil; 0 error | 0/0 | CONFIRMED |
| 56 | shadcn Button | primer `#FFFFFF`/teks `#FAFAFA` (dark) r10px; sekunder `#262626` | 0/0 | CONFIRMED |
| 99/100 | shadcn Button + ToggleGroup | sumber sama dengan #56/#3 | 0/0 | CONFIRMED (proxy sumber sama) |
| 16/43 | kibo Deck `/component/deck/deck-swipe-1` | halaman "Track swipe direction" tampil, kartu `#FFFFFF`; swipe belum dijalankan | 0/0 | **BLOCKED** (drag/swipe) |

Catatan P2: `animate-ui` #41/#44 adalah satu-satunya halaman yang memakai motion 15 (catalog
`15.0.2`) dan **tidak** memunculkan error di React 19 — klaim kompatibilitas versi tidak terganggu.
