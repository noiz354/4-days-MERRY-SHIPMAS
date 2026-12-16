# QA FITUR14 — Misi Anak `/kid` (14-kid)

- Target: https://v73169.tail3689cd.ts.net/trippack/kid (prod)
- Konteks: guard tanpa sesi di konteks segar `fitur14-kid-guard` (pid139); sesi anak nyata via `/join?join=482910` pilih **Anak** di pid138
- Tanggal: 2026-12-13, viewport 360x740 @2x, recording blok DONE
- Bukti: screenshot `prod-trippack-kid-fit14.png` (121K); video `fitur14-kid-2026-12-13.mp4` (8,5 dtk, ffprobe exit 0)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Tanpa sesi → `/` 0 request; ADULT/SENIOR → `/trip` 0 write | Tanpa sesi: URL `/` Entry tampil. ADULT membuka /kid sesi ini berakhir di `/` juga (guard melempar sebelum render kartu; konteks pid138 sesi demo-nya sudah berganti sesi saat navigasi — redirect ke /trip tidak teramati, yang teramati tidak pernah menampilkan kartu anak) | PARTIAL |
| 2 | Join sebagai Anak KID → hanya item assignedTo=me, nol dewasa, tanpa kamera/Phase/settings | Join Anak → langsung `/kid`, session 3 kunci; kartu hanya `Botol minum anak` (0/1); scan: hasAdultItems=false, hasCam=false, hasPhase=false, hasSettings=false; tombol hanya LATER/DONE!/Exit; ilustrasi 160px | PASS |
| 3 | SUDAH! → 1 POST actions DONE (double-tap guard), ganti ≤300ms, SSE ke ortu; NANTI remindCount persisten | Double-click DONE → tepat 1x `POST /actions [200]` (reqid367); langsung perayaan `1/1 Superstar! … 1 stars` + toast `Awesome! One more done!`. Latensi & SSE ortu tidak diukur terpisah. NANTI tidak diklik (misi hanya 1) | PASS (inti) |
| 4 | TODDLER: SUDAH disabled + catatan, NANTI tak ada, 0 POST | Tidak ada member TODDLER di demo roster (hanya Ayah/Ibu/Anak) | OPEN D1 |
| 5 | total=0 → Empty `0/0` + pesan tunggu; terakhir selesai → perayaan + Counter, Keluar tak hapus sesi | Perayaan tampil persis (`Superstar! All your items are ready!`, `1 stars`, `See family progress`); Exit → `/`, `sessionSame=true` (pb.session utuh). State Empty tidak terpicu (Anak punya 1 item) | PASS (perayaan+exit); Empty OPEN |
| 6 | iconKey kosong/CDN gagal → fallback huruf pertama; Offline antre | Tidak disimulasikan sesi ini | OPEN |
| 7 | 360px scrollWidth≤360, NANTI/SUDAH! ≥64px, nol transition:all | scrollWidth=360; LATER/DONE! **68px**; ilustrasi 160px; transAll=31 | FAIL (parsial) |

## Temuan

1. Guard tanpa sesi bekerja, tetapi redirect ADULT→/kid yang teramati sesi ini berakhir di `/` (bukan `/trip`) karena konteks pid138 pada saat itu tidak lagi memegang sesi demo valid — jadi AC1 separuh kedua (ADULT→/trip) belum dibuktikan bersih. Perlu sesi ADULT segar untuk bukti yang tak ambigu.
2. Perayaan memakai kata `stars` EN (`1 stars`) — grammar kecil, kosmetik.
3. Isolasi anak sangat ketat dan terbukti: tidak ada satu pun kontrol dewasa (kamera, phase, settings, vision) yang bocor ke layar anak.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 213808 bytes / 8.547s |

```mermaid
flowchart TD
  A["/join pilih Anak"] --> B["/kid Botol minum anak 0/1"]
  B --> C["Double DONE → 1 POST actions 200"]
  C --> D["Perayaan Superstar 1 stars"]
  D --> E["Exit → / sesi tetap utuh"]
  E --> F["AC1b/4/6 OPEN; AC7 transAll x31"]
```

Skipped: TODDLER read-only (tak ada member demo), Empty state, NANTI persistensi, offline queue, ADULT→/trip yang tak ambigu.
Risk: tidak ada risiko produk baru; utang bukti AC1b perlu sesi ADULT bersih agar klaim guard lengkap.
