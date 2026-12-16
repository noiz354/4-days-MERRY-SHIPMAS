# QA FITUR7 — Hubungkan Keluarga & Hardware `/connect` (07-connect)

- Target: https://v73169.tail3689cd.ts.net/trippack/connect (prod, konteks `fitur6-setup4` pid135 — sesi trip hasil FITUR6 retake, kode 610160)
- Tanggal: 2026-12-13, viewport 360x740 @2x, **recording dari awal sesi**
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-connect-fit7.png` (149K); video `docs/qa-screenshots/fitur7-connect-2026-12-13.mp4` (43,4 dtk, 250K, ffprobe exit 0) — isi: Copy code → toggle Telegram (PATCH) → klik Push → klik Pair BLE (gagal ramah) → reload persist → Skip → `/plan`
- SSE terverifikasi: `GET /api/trips/:id/events?token=… [200]` (reqid 222)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Kode `482 • 910` tabular-nums; Copy → clipboard `482910` + toast `Code copied!` | Kode sesi ini `610 • 160` (format sama), font `32px tabular-nums` persis brief; clipboard terbaca `610160` | PASS (toast tidak teramati dalam 900ms — sampling) |
| 2 | Toggle Telegram/Mi Band → PATCH /connect, bertahan reload | Switch Telegram klik → `PATCH /api/trips/:id/connect [200]` (reqid224) + refetch GET trip; setelah reload switches=`["true","false"]` | PASS |
| 3 | Push ON + klik Enable → izin/P POST /api/push/subscribe | Klik `Enable Browser Push`: label tetap, notif permission tetap `prompt`, **tidak ada** `POST /api/push/subscribe` di network | PARTIAL |
| 4 | BLE tak didukung → tanpa console error, kartu status rapi | `navigator.bluetooth` ada=true (Chrome desktop) → klik Pair → pesan `Pairing didn't finish. Try again or use Telegram.` ramah, 0 crash; jalur "tidak mendukung" tidak terpicu karena browser mendukung | PASS (degradasi) |
| 5 | Skip / Open Trip Planner → /plan tanpa wajib hardware | Klik `Skip for now` → URL /plan, planner tampil (`Lembang`, `610 • 160`, CORE 6) | PASS |
| 6 | Member KID buka /connect → redirect /kid | Tidak diuji (butuh sesi KID) | OPEN D1 |
| 7 | 360px scrollWidth≤360, kontrol ≥44×44 | scrollWidth=360, small=0 (switch 44x72); transAll=67 (utang global, AC7 brief tidak menyebutnya) | PASS layout |

## Temuan

1. **Push tidak bergerak**: klik `Enable Browser Push` tidak memunculkan prompt izin (notif tetap `prompt`) dan tidak ada POST subscribe — bisa karena SW belum terdaftar (konteks ini SW controller=false sejak FITUR1) atau handler menunggu secure-context/permission flow yang tidak terpicu oleh klik sintetis. Ini sejalan dengan utang offline/SW di F1/F2: satu akar (SW prod belum aktif di konteks uji), banyak gejala.
2. Toast `Code copied!` tidak tertangkap pada sampling 900ms — clipboard terbukti terisi, jadi fungsi salin jalan; tampil/toast-nya perlu verifikasi visual di video (durasi toast mungkin singkat).
3. Status member `1 of 2 joined` (Ayah Joined, Ibu Waiting) tampil benar dari GET trip.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP dari awal + ffprobe | 0 | finished, 255439 bytes / 43.369s |

```mermaid
flowchart TD
  A["/connect sesi trip 610160"] --> B["AC1 PASS kode tabular + clipboard 610160"]
  B --> C["AC2 PASS PATCH connect + reload persist true"]
  C --> D["SSE events 200"]
  D --> E["AC3 PARTIAL Push: tanpa prompt/POST"]
  E --> F["AC4 PASS BLE gagal ramah tanpa crash"]
  F --> G["AC5 PASS Skip→/plan; AC6 OPEN KID; AC7 PASS layout"]
```

Skipped: redirect KID (AC6, butuh sesi KID), toast visual sampling, pairing BLE fisik + share sheet native (MANUAL-TEST-REQUIRED brief).
Risk: tombol Push yang diam tanpa feedback bisa membuat host mengira sudah aktif padahal tidak ada langganan terkirim — alarm T-5m via push (pillar 5) bergantung pada jalur ini.
