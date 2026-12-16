# QA FITUR8 — Gabung via Kode 6 Digit `/join` (08-join)

- Target: https://v73169.tail3689cd.ts.net/trippack/join (prod, isolated context `fitur8-join-20261213`)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-join-fit8.png` (50K); video 2 bagian `fitur8-join-2026-12-13.mp4` (20,1 dtk — ketik kode, roster, percobaan klik kartu) + `fitur8-join-part2-2026-12-13.mp4` (22,3 dtk — klik label Ibu → Join → /trip)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | 0–5 digit → 0 request, CTA Join belum dirender | Kosong: `joinPresent=false`, network hanya aset statis (0 request API). Input tunggal `name=join-code`, `inputMode=numeric`, `maxLength=6` | PASS |
| 2 | Paste `"482-910"`/`"482 • 910"` → 6 slot, tepat 1 GET by-code, 3 radio belum terpilih, Join disabled | Ketik per-digit `482910` (paste sintetis via value-setter tidak menembus handler — metode, lihat temuan): 1x `GET /api/trips/by-code/482910 [200]`, strip `Jakarta → Lembang`, `Step 4 of 8`, 3 radio `[false,false,false]`, Join `disabled=true` | PASS (jalur ketik); paste-with-separator **belum** |
| 3 | `?join=004821` → request nol-depan utuh, 404 → alert+aria-invalid+selStart 0, roster/CTA hilang | `GET /by-code/004821 [404]` persis; `aria-invalid=true`, `selectionStart=0`, alert `Code not found…`, joinPresent=false, roster hilang | PASS |
| 4 | Pilih Ibu (ADULT) → POST join body kodememberId, session 3 kunci, pb.setup tak tersentuh, replace ke fase aktif | Klik label kartu Ibu → radio `[false,true,false]`, Join aktif; klik Join → URL `/trip` (demo phase aktif ARRIVAL_OFFLOADING, bukan DRAFT), `pb.session` tepat `[tripId trip_demo_active_lembang, code 482910, token]`, `pb.setup=null` (tidak disentuh) | PASS |
| 5 | Pilih Anak KID → /kid; 404 MEMBER_NOT_FOUND → pesan ramah tanpa crash | Tidak dipilih Anak sesi ini (sesi sudah terpakai Ibu→/trip). MEMBER_NOT_FOUND tidak disimulasikan | OPEN D1 |
| 6 | Offline ?join → slot terisi 0 request, Join disabled; online → auto lookup 1x | Tidak diuji (utang offline lintas fitur) | OPEN |
| 7 | 360px: OTP 1 baris scrollWidth≤360, panah antar radio, kontrol ≥44px | scrollWidth=360, 6 slot tampil `4 8 2 9 1 0` 1 baris; kartu radio 66px; inputMode numeric. Navigasi panah antar radio tidak diuji keyboard | PASS (layout) |

## Temuan

1. **`maxLength={6}` terpasang di input** — brief melarang eksplisit ("jangan pasang maxLength agar menempel `482-910` tidak terpotong"). Inilah sebab paste sintetis sesi ini gagal mengisi (nilai terpotong sebelum handler normalisasi). Risiko nyata: user menempel kode dari chat format `482 • 910` (seperti yang ditampilkan kartu kode /connect!) bisa terpotong dan lookup gagal. Ini temuan produk, bukan hanya metode — perlu paste event nyata untuk konfirmasi akhir, tapi bukti atributnya jelas.
2. Klik radio via MCP `click` pada uid radio gagal ("did not become interactive") — radio input asli kemungkinan `sr-only` dan klik harus ke `<label>` kartu. Klik label bekerja. Bukan bug user (tap manusia kena label), tapi catatan a11y: target klik adalah label, radio tersembunyi.
3. Redirect Ibu ke `/trip` benar karena phase demo aktif bukan DRAFT — konsisten kontrak (ADULT + fase aktif → /trip).

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP x2 + ffprobe | 0 | finished, 123629B/20.091s + 147902B/22.287s |

```mermaid
flowchart TD
  A["Prod /join konteks bersih"] --> B["AC1 PASS kosong: 0 req, tanpa CTA"]
  B --> C["Ketik 482910: 1 GET by-code 200"]
  C --> D["Strip Jakarta→Lembang, Step 4 of 8, 3 radio, Join disabled"]
  D --> E["Klik label Ibu → Join aktif → POST"]
  E --> F["AC4 PASS session 3 kunci → /trip"]
  F --> G["AC3 PASS 004821 utuh + 404 alert+fokus"]
  G --> H["AC5/6 OPEN Anak/MEMBER_NOT_FOUND/offline"]
```

Skipped: paste berseparator nyata, pilih Anak→/kid, MEMBER_NOT_FOUND, offline auto-lookup, panah radio keyboard.
Risk: `maxLength=6` memotong paste `482 • 910` — format persis yang ditampilkan host di /connect — pengguna bisa gagal gabung padahal kodenya benar; ini jalur tooltip utama demo dua-HP.
