# QA FITUR9 — DRAFT Planner `/plan` (09-plan)

- Target: https://v73169.tail3689cd.ts.net/trippack/plan (prod)
- Konteks: guard tanpa sesi di konteks segar `fitur9-plan` (pid137); uji utama di konteks pid135 (trip hasil FITUR6, kode 610160, phase DRAFT)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-plan-fit9.png` (105K); video `fitur9-plan-2026-12-13.mp4` (41,1 dtk — guard + demo detour) dan `fitur9-plan-main-2026-12-13.mp4` (24,5 dtk — brain-dump→tab→PATCH→hapus→CTA)
- `ffprobe` kedua video exit 0.

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Tanpa pb.session → `/` 0 request; KID → /kid; PRE_DEPARTURE → /trip; COMPLETED → /debrief | Tanpa sesi: URL `/` Entry tampil (redirect jalan). KID/PRE_DEPARTURE/COMPLETED tidak diuji sesi ini | PARTIAL |
| 2 | Trip DRAFT 0 item → Generate → 10 item, tab `6/5/5/4/1`, 409 pulih 1 GET tanpa toast | Trip uji **tidak** 0 item: sudah punya 3 snack bawaan (`3 items · 0 essentials`, Cabin 3), tombol Generate **tidak ditemukan** di DOM. Generate tidak terpicu | FAIL-metode/tidak terbukti |
| 3 | Brain-Dump `"colokan dan popok bayi"` → +Charger cadangan +Popok qty8, total 10→12 (di trip ini 3→5) | `POST /plan/brain-dump [201]`; total `3→5 items`; Cabin berisi `Charger cadangan`, `Popok (Quantity 8)` persis | PASS |
| 4 | `+` qty / pemilik / Zone → PATCH single-field optimistik, SSE tab kedua + toast; gagal → revert+toast | Klik `Quantity +` → PATCH item [200], qty Susu `1→2` tampil; SSE `GET …/events [200]` aktif, pintasan `/map?return=/plan&tripId=…` + `/connect` tampil. Revert gagal & toast handoff tidak diamati (butuh tab kedua / kegagalan jaringan) | PARTIAL |
| 5 | Hapus klik-1 → inline Delete/Cancel 0 DELETE; klik Hapus → DELETE 204, hitungan turun, CTA tetap aktif di 5/6 | Klik Delete Buah → `Delete this item? Delete/Cancel` tampil, network belum ada DELETE; klik Delete → `DELETE …/items/… [204]`, Cabin `5→4`, footer `4 items · 0 essentials`, CTA `Start Packing Now` disabled=false | PASS |
| 6 | Start Packing → PATCH phase PRE_DEPARTURE → /trip | Klik CTA: **tidak ada** request PATCH phase di network, URL tetap /plan (Core 0/6) | FAIL/PARTIAL (lihat temuan) |
| 7 | 360px scrollWidth≤360, role tablist/tab overflow-x-auto, -/+ & hapus ≥44px | Tab `role=tab` dengan hitungan tampil 5 tab; snapshot menunjukkan kontrol qty/hapus ada (ukuran persis tidak diukur sesi ini) | PARTIAL (layout) |

## Temuan

1. **CTA `Start Packing Now` tidak mengirim apa pun pada klik sintetis ini**, meski brief/AC5-6 menyatakan tetap bisa diklik meski <6 dengan konfirmasi ringan. Tidak ada PATCH phase, tidak ada dialog konfirmasi teramati, URL tetap. Kemungkinan: (a) handler butuh konfirmasi modal yang tidak muncul karena klik sintetis, (b) CTA memang terblokir diam-diam saat 0/6 tanpa feedback. Perlu uji klik manusia nyata (snapshot click) untuk bedakan — saat ini verdict jujur: belum terbukti bekerja pada 0/6.
2. **Tombol Generate tidak ada** karena trip uji bukan 0-item (punya 3 snack dari create). Brief mengasumsikan draft kosong; alur create→plan ternyata langsung berisi snack terpilih — konsisten sebenarnya, tapi berarti jalur Generate 80% belum teruji sama sekali di prod sesi ini. Perlu trip DRAFT benar-benar kosong.
3. Ikon item masih emoji apel generik untuk semua baris (snapshot img `1f34e.webp` berulang) — kosmetik, bukan AC.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP x2 (pid137+pid135) + ffprobe | 0 | finished, 290701B/41.104s + 91121B/24.452s (peak) |
| screenshot 720x1480 | 0 | finished, 105K |

```mermaid
flowchart TD
  A["/plan tanpa sesi"] --> B["AC1 PARTIAL redirect /"]
  B --> C["Trip 610160 DRAFT: 3 snack, tanpa tombol Generate"]
  C --> D["AC3 PASS brain-dump 201, total 3→5"]
  D --> E["AC4 PARTIAL PATCH qty 1→2, SSE on"]
  E --> F["AC5 PASS hapus 2-langkah DELETE 204"]
  F --> G["AC6 FAIL CTA klik: tanpa PATCH phase, tetap /plan"]
```

Skipped: Generate 80% (butuh trip 0-item), guard KID/COMPLETED, revert PATCH gagal, toast handoff SSE 2-tab, klik manusia CTA Start Packing (snapshot click) untuk konfirmasi temuan 1.
Risk: tombol kunci fase yang diam saat 0/6 bisa membuat host mentok tanpa penjelasan — momen "Mulai packing" adalah transisi inti produk.
