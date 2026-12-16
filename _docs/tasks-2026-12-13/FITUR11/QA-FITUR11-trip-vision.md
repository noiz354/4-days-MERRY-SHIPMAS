# QA FITUR11 — Vision Sweep + YOLO + WebAR + HITL `/trip/vision` (11-trip-vision)

- Target: https://v73169.tail3689cd.ts.net/trippack/trip/vision?context=VEHICLE_OFFLOAD&sample=1 (prod, sesi demo pid138)
- Tanggal: 2026-12-13, viewport 360x740 @2x, camera permission `granted` di konteks ini
- Bukti: screenshot `prod-trippack-vision-fit11.png` (87K) + `prod-trippack-vision-items-fit11.png` (124K); video `fitur11-vision-2026-12-13.mp4` (24,1 dtk, ffprobe exit 0)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Sample → POST vision, kotak box_2d presisi (Charger merah 86% 30/18/31/24, Botol amber 62% 9/51/25/19), Finish disabled, HITL untuk 62% | `POST …/vision [200]`; kartu `Charger HP · Ayah · jok tengah · 86%` + `Botol susu anak · Anak · kolong kursi belakang · 62%`; Finish `disabled=true`; tombol HITL `Add to Trip List`/`All Clear / Ignore` + `Is this item yours?` tampil | PASS (persen kotak dari label, bukan piksel) |
| 2 | `Saya sudah cek` (WARNING) → 0 request, kotak hijau, Finish tetap disabled sampai 62% ditangani | Klik `I've Checked` → boxes `data-handled=true` border `rgb(21,127,84)` hijau, itemReqs=0, Finish tetap `disabled=true` | PASS |
| 3 | `Masukkan ke Daftar` → POST items tepat 5 kunci (CABIN/MUST_OFFLOAD mobil), toast, semua handled → Finish aktif → /trip 0 request | `POST …/items [201]`; toast area `Added to Trip List` + banner `Area clear — nothing left behind!`; Finish `disabled=false`; klik Finish → URL `/trip`, Ayah `4/9` (item baru masuk hitungan), tanpa request phase | PASS |
| 4 | `Sudah Aman` → hijau lokal 0 request; `Ulangi Foto` reset + stop track | Tidak diklik sesi ini (jalur Add dipilih) | OPEN |
| 5 | >2MB/413 → toast khusus, 0 kotak, tanpa retry; imageBase64 tak di localStorage | `lsHasImage=false` setelah alur penuh (privasi terbukti); 413 tidak disimulasikan | PARTIAL |
| 6 | Kamera ditolak / WebXR false / YOLO off → fallback Dropzone+sample / Canvas2D / cloud, tanpa console error | Header tampil `YOLO On-Device on`, `WebAR 3D on`, mode Canvas 2D aktif; kamera granted jadi jalur dropzone tak terpicu | PARTIAL |
| 7 | Tanpa sesi → /; KID → /kid; phase non-vision tanpa override → /trip (0 vision request) | Tidak diuji sesi ini | OPEN |
| 8 | 360px scrollWidth≤360, jepret ≥56px, HITL ≥44px | scrollWidth=360, CAPTURE 64px, kartu/tombol aksi ≥44px (snapshot) | PASS |

## Temuan

1. **Klik `CAPTURE & CHECK` pada kamera live tidak mengirim POST** dalam pengamatan (3,5s) — kemungkinan frame kamera desktop kosong/klik sintetis tidak memicu capture, atau butuh stream stabil. Jalur `Use sample photo` yang resmi untuk demo bekerja penuh. Kamera fisik tetap MANUAL-TEST-REQUIRED brief.
2. Posisi kotak terukur dari DOM: box1 offset (94,42) ukuran 97×56 dalam induk 312×234; box2 (28,119) 78×44 — proporsi mendekati target brief (31%/24% → ~97×56; 25%/19% → ~78×44) — pemetaan `box_2d` konsisten, bukan sekadar label.
3. WebAR 3D/YOLO Live adalah tombol mode; sesi ini tetap di Canvas 2D — fallback benar saat WebXR tak tersedia, tapi jalur immersive-ar nyata belum teruji (MANUAL-TEST-REQUIRED).

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 945384 bytes / 24.087s |

```mermaid
flowchart TD
  A["/trip/vision sample mobil"] --> B["POST vision 200: Charger 86% + Botol 62%"]
  B --> C["I've Checked → hijau 0 request, Finish tetap disabled"]
  C --> D["Add to Trip List → POST items 201, toast Added"]
  D --> E["Semua handled → Finish aktif"]
  E --> F["Finish → /trip Ayah 4/9"]
```

Skipped: Sudah Aman/Ulangi (AC4), 413 (AC5), guard tanpa-sesi/KID/phase (AC7), WebAR immersive & kamera fisik (MANUAL-TEST-REQUIRED).
Risk: jalur CAPTURE kamera-live yang tidak mengirim pada klik desktop bisa berarti di HP pun capture bergantung stream stabil — bila kamera gagal, jalur sample/upload adalah satu-satunya jalan dan harus tetap menonjol seperti brief.
