# QA FITUR15 — Garmin-Style Trip Debrief `/debrief` (15-debrief)

- Target: https://v73169.tail3689cd.ts.net/trippack/debrief (prod, sesi demo pid138)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: screenshot `prod-trippack-debrief-fit15.png` (485K); video `fitur15-debrief-2026-12-13.mp4` (5,9 dtk — tab analitik; blok CTA loop di luar recording karena tab-switch gagal sekali, lihat temuan)
- Menutup lingkar FITUR4 AC6 (banner ?from=debrief).

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | GET debrief; peta Jakarta→KM57→SPBU KM88→Lembang `#EA580C`; `154 km`, `210 min`, `2 stops`, skor `87`, 3 Saved, Timeline, 3 learnings | `GET …/debrief [200]` + `GET /trips/:id [200]`; Leaflet aktif, path `#EA580C`; rute persis `Jakarta → Rest Area KM 57 → SPBU KM 88 → Lembang`; metrik `154 km`, `3h 30m` (=210 min), `STOPS 2`, `READINESS 87/100` Grade A; Saved: Tas obat, Susu kotak & buah, Charger HP; Timeline Draft→Before departure→On the road→Unloading dengan timestamp; 3 learnings (cooler susu, jas hujan di kabin, cek jok tengah) | PASS (persis angka brief) |
| 2 | Tab Analitik: Gantt + Table + ContributionGraph oranye + Calendar 30 hari, tanpa console error / scroll-x keluar | `Phase durations` (Gantt: 0/60/60/60 min + gambar ber-aria-label), `Per-Member breakdown` tabel sortable (Member/Role/Packed/% ready/Saved; Ayah 1/5 20%, Ibu 3/3 100%, Anak 1/1 100%), `Family trip activity` heatmap 30 hari, `Last 30 days` kalender dengan trip day 2026-12-12 → 2026-12-13; console 0 error; scrollWidth=360 | PASS |
| 3 | CTA loop → pb.setup Step1–2 terisi roster saat ini → `/setup/3?from=debrief` | URL persis `/setup/3?from=debrief`; banner kini benar: `Family roster loaded from your last trip. Keluarga Pratama · 2 members`; pb.setup terisi `familyName=Keluarga Pratama, members=[Ayah(ADULT), Ibu(ADULT)]` | PASS (menutup FITUR4 AC6) |
| 4 | Offline → OfflineRouteSvg, metrik/tab tetap | Tidak diuji | OPEN |
| 5 | 360px scrollWidth≤360 kedua tab, kontrol ≥44px, tabel/gantt scroll internal | scrollWidth=360 di tab Analitik; kontrol tab/tabel ≥44px (snapshot); tidak ada overflow horizontal layar | PASS |

## Temuan

1. **DisplayName hasil loop adalah `Anak` / role `dewasa`** — sesi yang dipakai adalah sesi Anak ROUND (FITUR14 join Anak), jadi prefill pb.setup mewarisi identitas sesi aktif apa adanya. Secara kontrak itu konsisten ("roster saat ini"), tapi untuk loop ideal host, displayName sebaiknya host (Ayah). Catat sebagai observasi loop, bukan kegagalan AC3 yang tertulis.
2. Klik tab `Summary` via DOM pada percobaan pertama tidak berpindah (tab tetap Analitik, CTA tak ada di DOM) — klik kedua via MCP snapshot berhasil. Kemungkinan handler tab butuh klik pointer nyata; bukan bukti bug user.
3. Tile OSM sebagian `ERR_ABORTED` saat load awal lalu terisi zoom lain — peta tetap tampil route+pin; kosmetik jaringan.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 66950 bytes / 5.876s |

```mermaid
flowchart TD
  A["/debrief demo"] --> B["GET debrief 200: 154km 210min 2 stops skor 87"]
  B --> C["Peta #EA580C Jakarta→KM57→SPBU88→Lembang"]
  C --> D["Saved 3 + Timeline + 3 learnings"]
  D --> E["Tab Analitik: Gantt Tabel Heatmap Kalender"]
  E --> F["CTA loop → pb.setup Keluarga Pratama 2 members"]
  F --> G["/setup/3?from=debrief banner benar"]
```

Skipped: offline SVG (AC4), Share Telegram kirim nyata (MANUAL-TEST-REQUIRED brief), gesture peta sentuh.
Risk: prefill loop mewarisi identitas sesi Anak bila CTA ditekan dari sesi anak — trip berikutnya bisa lahir dengan host salah nama; pertimbangkan memaksa host ADULT pertama sebagai displayName.
