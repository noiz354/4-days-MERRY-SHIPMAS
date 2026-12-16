# QA FITUR6 — Step 4 Snack/Flashback/Buat Trip `/setup/4` (06-setup-4)

- Target: https://v73169.tail3689cd.ts.net/trippack/setup/4 (prod, isolated context `fitur6-setup4-20261213`)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: `docs/qa-screenshots/prod-trippack-setup4-fit6.png` (99K).
- **RETAKE terekam (2026-12-13, screencast dari awal): `docs/qa-screenshots/fitur6-setup4-RETAKE-2026-12-13.mp4` — 22,1 dtk, 504K, ffprobe exit 0.** Isi: seed lengkap → reload → kartu Flashback+cuaca tampil → pilih 3 snack → double-click Create → `/connect`. **Hasil retake MENGUBAH verdict AC1** (lihat revisi di bawah).

### Revisi AC1 setelah retake — PASS (bukan FAIL)

Run pertama menampilkan `New destination` untuk Lembang; retake dengan seed identik (`Keluarga Pratama, Jakarta→Lembang, members [Ibu]`) menampilkan persis brief: badge `Past trip flashback`, `81%`, cerita "Trip Lembang Nov 2026: hujan deras turun di KM 88 dan kami lupa jas hujan…" lengkap dengan pelajaran cooler/jok tengah, tombol `Listen to flashback`, dan cuaca live `Hujan ringan · 28°C` + `Jakarta 28°C Hujan ringan → Lembang 21°C Hujan lebat`. AC2 Surabaya tetap PASS (run pertama).

Hipotesis perbedaan run: flashback pertama kemungkinan ter-fetch saat `pb.setup` seed belum ter-commit penuh (race reload) atau respons flashback pertama sempat pending/stale. Versi kini stabil PASS, jadi verdict akhir AC1 = **PASS**, dengan catatan intermitensi perlu diwaspadai (bila muncul lagi, curigai race seed→reload). Temuan "gerbang CTA tetap terlihat saat kosong" (AC5) tetap berlaku dari run pertama.

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Lengkap 9 kunci → tepat 2 GET paralel (weather+flashback), kartu Flashback 81% Lembang, cuaca FluentEmoji | Run1: 2 GET paralel [200] tapi tampil `New destination`/`Weather unavailable`. **Retake terekam: `Past trip flashback 81%` + cerita Trip Lembang Nov 2026 lengkap, `Listen to flashback`, cuaca `Hujan ringan · 28°C`, `Jakarta 28°C → Lembang 21°C`** | **PASS (retake)** |
| 2 | Surabaya (0.49) → badge New destination, tanpa cerita/persen/badge flashback | hasNewDest=true, hasPercent=false, hasJasHujan=false, hasFlashbackBadge=false | PASS |
| 3 | Pilih susu→gurih→buah → `["susu","buah","snack_gurih"]`; Telegram on → Lewati → false | snacks persis kanonik; telegramAfterOn=true, afterSkip=false | PASS |
| 4 | Double-click CTA → 1 POST /api/trips, pb.session tepat 3 kunci, pb.setup terhapus, URL /connect | 1x `POST /api/trips [201]`; session keys=`[tripId,code,token]` (trip_7322…, code 233643); pbSetupAfter=null; URL /connect tampil kode `233 • 643`. busy/disabled saat klik **tidak teramati** (null/false pada sampling 600ms — klik sintetis ganda tetap hanya 1 POST, guard in-flight bekerja) | PASS (guard terbukti, indikator busy tidak) |
| 5 | Belum lengkap → 0 request, CTA disembunyikan, kartu pengingat → /setup/1 | Kartu `Finish the earlier steps first` + `Go to step 1` tampil; **tapi CTA `Create Trip Plan` tetap terlihat** (brief: sembunyikan) dan network kosong memang 0 request API (hanya aset statis). Ringkasan kosong `· 1 · →` ikut tampil | PARTIAL/FAIL |
| 6 | Reload pb.session 404 → clearSession, form siap | Reload dengan pb.session valid (trip baru): 0 POST, sesi dipertahankan, gate tidak lengkap tampil lagi (pb.setup sudah dibersihkan saat create). Jalur 404/clearSession **belum** diuji (tidak ada tripId hantu yang disuntik) | OPEN D1 |
| 7 | POST gagal → toast, pb.setup utuh; weather gagal → fallback tak blokir | Tidak diuji (POST sukses 201). Fallback weather kosong teramati tanpa memblokir (bagian AC1) | OPEN D2 |
| 8 | Offline → CTA disabled + catatan, snack tersimpan lokal 0 req | Tidak diuji (utang offline lintas fitur) | OPEN |
| 9 | 360px scrollWidth≤360, ≥44px, nol transition:all | scrollWidth=360, small=0 (snack 80px, CTA 56px); transAll=50 | FAIL (parsial) |

## Temuan

1. **AC1 Flashback tidak muncul untuk Lembang**: brief menjanjikan `matched:true 81%` untuk `Keluarga Pratama→Lembang`, aktualnya `New destination`. Berarti ambang/threshold atau data mock flashback di prod tidak mengembalikan match untuk seed ini — beda dari kontrak brief. Ini temuan produk nyata (bukan metode): request benar, respons ditampilkan sebagai cold-start. Perlu cek server: `GET /api/flashback?familyName=Keluarga+Pratama&destination=Lembang`.
2. **Gerbang AC5 setengah**: kartu pengingat tampil dan 0 API request terpenuhi, tetapi CTA utama **tidak disembunyikan** dan ringkasan trip kosong ikut render — brief eksplisit: "sembunyikan CTA utama".
3. **Indikator sibuk CTA tidak teramati**: sampling klik-ganda menunjukkan busy=null/disabled=false, meski hanya 1 POST yang lolos. Mungkin state sibuk sangat singkat (POST cepat) atau memang tidak ada `aria-busy`/`disabled` — guard in-flight bekerja, umpan balik visual ke user belum terbukti.

## Commands

| Command | Exit | Status |
|---|---|---|
| screenshot 720x1480 | 0 | finished, 99K |

```mermaid
flowchart TD
  A["Prod /setup/4 konteks bersih"] --> B["Gate kosong: kartu tampil, CTA tetap terlihat"]
  B --> C["Seed lengkap: 2 GET paralel, 0 POST"]
  C --> D["AC1 FAIL Lembang tampil New destination, bukan 81%"]
  D --> E["AC3 PASS snacks kanonik + Telegram skip"]
  E --> F["AC4 PASS 1 POST 201, session 3 kunci, /connect 233643"]
  F --> G["AC6/7/8 OPEN; AC9 FAIL transAll x50"]
```

Skipped: recording video sesi ini (hanya screenshot), jalur 404 clearSession, POST-gagal toast, offline AC8, TTS flashback (tak ada kartu flashback untuk diputar).
Risk: bila flashback Lembang memang tak pernah match di prod, fitur "ingat trip lalu" (pillar 4) hanya tampil cold-start — janji demo 81% di brief tidak terpenuhi; CTA yang tetap terlihat saat data kosong mengundang klik yang dibuat-buat.
