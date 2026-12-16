# QA FITUR10A — Core Trip Screen `/trip` (10a-trip-core)

- Target: https://v73169.tail3689cd.ts.net/trippack/trip (prod, sesi demo Ibu dari FITUR8, konteks `fitur8-join` pid136)
- Tanggal: 2026-12-13, viewport 360x740 @2x, recording dari awal blok uji
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-trip-fit10a.png` (125K); video `docs/qa-screenshots/fitur10a-trip-2026-12-13.mp4` (17,9 dtk, 139K, ffprobe exit 0) — isi: DONE→kartu berganti, LATER, Role Switcher Ibu, DONE beruntun sampai antrean Ibu habis
- Phase demo aktif: `ARRIVAL_OFFLOADING` (HUD "Unloading • 4 items", Ibu 2/8)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Tanpa sesi → `/`; KID→/kid; DRAFT→/plan; COMPLETED→/debrief; ADULT di ARRIVAL_OFFLOADING: HUD, perishable di atas, Thumb Deck lengkap | Tanpa sesi tidak diuji sesi ini (sesi demo dipakai). ARRIVAL_OFFLOADING: HUD `Unloading • 4 items` + `Ibu 2/8`, Focus Card pertama `Susu kotak & buah` badge `Perishable — take first` + `Must offload` (perishable paling atas persis), LATER/DONE 58px + HOLD TO TALK 74px + link Vision | PASS (bagian ARRIVAL) |
| 2 | SUDAH → haptic, ganti ≤300ms, POST actions DONE UUIDv4, double-tap 1 POST, SSE ≤1dtk | Klik DONE → `POST /actions [200]` 1x, fokus berganti `Susu…→Tas obat`, HUD `3 items`, Ibu `3/8`, badge `Critical`, `At: Jok tengah`; SSE `events?token= [200]` aktif (tanpa header Authorization di URL yang teramati). Haptic & latensi ≤300ms tidak terukur (sampling 900ms) | PASS (inti) |
| 3 | NANTI → LATER, remindCount naik, kartu ke belakang persisten | Klik LATER pada Tas obat → fokus `Koper keluarga`, HUD tetap `3 items` (tidak berkurang) | PASS (inti); persistensi reload belum |
| 4 | Semua wajib PACKED → TransitionCard (+Cek Kamera hanya di 2 phase); tap → PATCH phase; 409 toast | Filter Ibu: DONE beruntun sampai `No cards for Ibu right now.` + `Show everyone` — **TransitionCard tidak muncul** pada akhir antrean terfilter-peran (masuk akal: sisa milik Ayah belum selesai, tapi tidak ada jalur transisi yang terlihat dari filter ini). PATCH phase tidak terpicu | PARTIAL |
| 5 | Offline 2x SUDAH → pb.queue last-wins, banner "2 actions queued", flush saat online | Tidak diuji (utang offline) | OPEN |
| 6 | Tap pil HUD kanan → RoleSwitcher → pilih Ibu → antrean terfilter Ibu + tautan /family | Overlay `Filter by family member: All/Ayah/Ibu/Anak/Open family view` tampil; pilih Ibu → fokus `Tas obat` (milik Ibu), HUD `1 items` (hanya milik Ibu tersisa) | PASS |
| 7 | TRANSIT StopHudStrip hitung mundur + PATCH stops; PRE_CHECKOUT/FINAL_SWEEP filter ROOM/CHECKOUT_ONLY | Phase demo ARRIVAL_OFFLOADING, strip stop tidak tampil (sesuai predikat, bukan bug) — jalur TRANSIT/PRE_CHECKOUT tidak teruji | OPEN |
| 8 | SSE reconnect/visible → tepat 1 GET rekonsiliasi | Tidak diuji (butuh putus-sambung) | OPEN |
| 9 | 360px: scrollWidth≤360, Thumb Deck 58–74px, nol transition:all, reduced-motion | scrollWidth=360, LATER/DONE 58px, HOLD TO TALK 74px persis rentang brief; transAll=25 | FAIL (parsial) |

## Temuan

1. **Akhir antrean terfilter-peran ≠ TransitionCard**: saat filter Ibu habis, UI menampilkan `No cards for Ibu right now. / Show everyone`, bukan kartu transisi phase. Secara produk itu ramah (tahu kenapa kosong), tapi AC4 mengasumsikan TransitionCard muncul saat "seluruh kartu wajib di Phase aktif sudah PACKED" — pada filter peran, syarat itu memang belum terpenuhi global (masih ada kartu Ayah). Jalur menuju TransitionCard global (tanpa filter / semua selesai) belum teruji di sesi ini.
2. Wake Lock API tersedia (`navigator.wakeLock=true`) — pemanggilan nyata tidak diverifikasi.
3. Location memory flip tampil langsung di kartu (`Owner Ibu / Zone Cabin / Jok tengah`) — sesuai semangat brief.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 141415 bytes / 17.898s |

```mermaid
flowchart TD
  A["/trip demo ARRIVAL_OFFLOADING"] --> B["AC1 PASS perishable di atas, HUD Ibu 2/8"]
  B --> C["DONE → POST actions 200, fokus Tas obat"]
  C --> D["LATER → Koper keluarga, hitungan tetap"]
  D --> E["RoleSwitcher Ibu → filter 1 item"]
  E --> F["DONE habis → 'No cards for Ibu' bukan TransitionCard"]
  F --> G["AC5/7/8 OPEN; AC9 transAll x25"]
```

Skipped: swipe jari ±96px (MANUAL-TEST-REQUIRED brief), guard tanpa-sesi/KID/DRAFT/COMPLETED sesi ini, offline queue, StopHud TRANSIT, reconnect SSE, haptic fisik.
Risk: bila user memfilter peran lalu menghabiskan antrean, tidak ada jalan terang menuju transisi phase/vision dari sana — hanya tombol "Show everyone" generik; transisi inti produk bisa terlewat.
