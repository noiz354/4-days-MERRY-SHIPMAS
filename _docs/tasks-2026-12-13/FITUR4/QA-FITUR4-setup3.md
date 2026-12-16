# QA FITUR4 — Step 3 Rute/Jadwal/Kendaraan `/setup/3` (04-setup-3)

- Target: https://v73169.tail3689cd.ts.net/trippack/setup/3 (prod, isolated context `fitur4-setup3-20261213`)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: `docs/qa-screenshots/prod-trippack-setup3-fit4.png` (720x1480); `docs/qa-screenshots/fitur4-setup3-2026-12-13.mp4` (2.6 dtk, confirm rute)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | `3/4`, tombol peta tampil, durasi auto | `3 / 4`, `Pick route & stops on map` (56px), `2 days · 1 night` (depart besok 06:00, checkout lusa 11:00), MPV preselected | PASS |
| 2 | Klik peta → `/map?return=/setup/3`, isian tak hilang | URL persis `/map?return=/setup/3`; pin A=Jakarta (-6.2088,106.8456) C=Lembang (-6.8118,107.6175) prefilled dari pb.setup; jarak live `108 km · 2h 24m` | PASS |
| 3 | Kembali dari map: origin/dest/koordinat/chip Stop/km dari pb.setup | Setelah Confirm: origin/destination+lat/lng, stops=`[{Rest Area KM 57, REST_AREA}]`, distanceKm=108, chip `Rest Area KM 57` + `108 km` tampil di /setup/3 | PASS |
| 4 | checkout ≤ departure → error inline, URL tetap | alerts=`["Enter origin and destination.","Check-out must be after departure."]`, durasi `—`, URL tetap /setup/3 | PASS |
| 5 | Valid Next → pb.setup lengkap → /setup/4 | origin/destination/stops/departureAt/checkoutAt/durationDays=2/vehicleType=SUV tersimpan, URL /setup/4 ("Your plan is ready!") | PASS |
| 6 | `?from=debrief` → banner prefill + Step1–2 terisi | Banner `Family roster loaded from your last trip.` tampil. **Tapi isi banner `— · 0 members`** dan pb.setup di konteks ini memang kosong (familyName/displayName="", members=[]) karena konteks baru tanpa seed Step1–2 — banner render benar untuk data kosong; isi roster tidak terbukti | PARTIAL |
| 7 | 360px scrollWidth≤360, semua ≥44px, nol transition:all | scrollWidth=360; input/tombol 48–56px (1 elemen generik 20px = power-feature toggle tersembunyi-ish, bukan kontrol utama); **transAll=101** | FAIL (parsial) |

## Temuan

1. **AC6 setengah**: mekanisme banner `?from=debrief` jalan, tapi teks `— · 0 members` menunjukkan handler tidak mengisi nama/jumlah dari data debrief di konteks uji ini. Sebagian karena konteks segar memang tanpa data Step 1–2; untuk bukti penuh perlu datang dari /debrief nyata (fitur 15) atau seed pb.setup berisi lalu buka `?from=debrief`. Jangan tandai roster-prefill lulus dari sesi ini.
2. Alur map adalah yang terkuat sejauh ini: prefill pin dua arah, stop default di tengah rute, jarak live, confirm menyimpan koordinat+stopType persis spesifikasi.
3. `origin` sebelum map hanya `{name}` (tanpa lat/lng) — benar secara bertahap; lat/lng terisi setelah confirm map.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP (confirm rute) + ffprobe | 0 | finished, 16344 bytes / 2.619s |
| screenshot 720x1480 | 0 | finished, 96K |

```mermaid
flowchart TD
  A["Prod /setup/3"] --> B["AC1 PASS 3/4 durasi 2d1n MPV"]
  B --> C["AC2 PASS /map?return=/setup/3 pin terisi"]
  C --> D["AC3 PASS Confirm: Stop KM57 + 108km"]
  D --> E["AC4 PASS checkout<departure error"]
  E --> F["AC5 PASS Next→/setup/4 SUV tersimpan"]
  F --> G["AC6 PARTIAL banner tampil, roster kosong"]
  G --> H["AC7 FAIL transition:all x101"]
```

Skipped: bukti roster-prefill penuh AC6 (butuh /debrief nyata / seed), picker native iOS (MANUAL-TEST-REQUIRED brief), suara.
Risk: banner debrief yang menampilkan `— · 0 members` bila data tak terbawa bisa membingungkan user yang datang dari debrief — verifikasi ulang di fitur 15.
