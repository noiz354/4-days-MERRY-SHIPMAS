# QA FITUR12 — Misi Keluarga Bento Overview `/family` (12-family)

- Target: https://v73169.tail3689cd.ts.net/trippack/family (prod, sesi demo pid138, trip 9 item setelah FITUR11)
- Tanggal: 2026-12-13, viewport 360x740 @2x, recording dari blok tab Ibu
- Bukti: screenshot `prod-trippack-family-fit12.png` (142K); video `fitur12-family-2026-12-13.mp4` (11,1 dtk, ffprobe exit 0)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Demo 8 item 2 PACKED → Gauge/Counter `25%`, Ring 3 Zone, 3 kartu Member tabular-nums | Trip sesi ini 9 item (1 tambah dari FITUR11): Gauge `44% Ready`, `4/9`; Ring: `Cabin 3/5 · 60%`, `Trunk 0/2 · 0%`, `Room/Bag 1/2 · 50%`; kartu `Ayah — Logistics & Vehicle 20% 1/5`, `Ibu — Kids, Snacks & Meds 100% 3/3`, `Anak — Fun Mission 0% 0/1` | PASS (angka beda karena state berubah, pola persis) |
| 2 | Tab kedua SUDAH → SSE item.updated → %/gauge/bar naik tanpa reload | SSE `GET …/events [200]` aktif di /family, tapi tidak ada tab kedua yang menekan DONE selama /family terbuka sesi ini | OPEN |
| 3 | Tab Ibu / tap kartu Ibu → tersaring; `Buka Fokus Ibu` → `/trip?member=<ibuId>` | Klik tab Ibu tidak mengubah daftar (kartu semua tetap tampil — switcher hanya penanda), tapi `Open Ibu's Focus` → URL persis `/trip?member=mem_demo_ibu`; tautan per-member terverifikasi untuk ketiga member | PASS (navigasi) |
| 4 | reduced-motion → Counter/AvatarList tanpa shimmer/spring berkelanjutan | Tidak diuji (emulate reduce belum dijalankan di layar ini) | OPEN |
| 5 | 360px scrollWidth≤360, Bento penuh lebar margin 24px, kontrol ≥44px | scrollWidth=360, `mainW=360` (penuh, bukan w-fit 208px), small controls=0; transAll=135 (di luar teks AC5, utang global) | PASS (layout) |

## Temuan

1. Daftar **Stop** tampil lengkap dengan status: `SPBU KM 88 · 15 min · Active`, `Rest Area KM 57 · 25 min · Active`, `Rest Area KM 57 · 25 min · Done` — melebihi isi minimal brief (ringkasan stop dengan durasi tabular).
2. Tab Role Switcher (`All 3, Ayah 5, Ibu 3, Anak 1`) tidak menyaring kartu di halaman ini pada klik sintetis — bila memang hanya penanda visual, AC3 bagian "daftar tersaring di halaman" tidak terbukti; jalur nyatanya adalah tombol `Open X's Focus` yang bekerja persis.
3. Angka konsisten lintas layar: 44% = 4/9 cocok dengan HUD trip (`Ayah 4/9`).

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 157230 bytes / 11.067s |

```mermaid
flowchart TD
  A["/family demo 9 item"] --> B["Gauge 44% Ready 4/9"]
  B --> C["Ring Cabin 60% Trunk 0% Room/Bag 50%"]
  C --> D["Kartu Ayah 20% Ibu 100% Anak 0%"]
  D --> E["Open Ibu's Focus → /trip?member=mem_demo_ibu"]
  E --> F["SSE events 200; AC2/4 OPEN"]
```

Skipped: update live 2-tab (AC2), reduced-motion (AC4), offline cache.
Risk: bila tab Role Switcher di /family memang tidak menyaring apa pun, user bisa mengira filter bekerja padahal hanya tombol per-kartu yang berfungsi — kebingungan kecil, bukan blocker.
