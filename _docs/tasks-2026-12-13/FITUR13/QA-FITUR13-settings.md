# QA FITUR13 — Settings, Hardware Sync, Platform & Power Features `/settings` (13-settings)

- Target: https://v73169.tail3689cd.ts.net/trippack/settings (prod, sesi demo pid138)
- Tanggal: 2026-12-13, viewport 360x740 @2x, recording dari blok toggle
- Bukti: screenshot `prod-trippack-settings-fit13.png` (158K); video `fitur13-settings-2026-12-13.mp4` (24,1 dtk, ffprobe exit 0)
- Catatan: power features **dikembalikan ON semua** di akhir sesi (restore eksplisit) agar sesi demo tidak tertinggal dalam Mode Ringan.

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Storage bersih → 6 Power Feature ON tersimpan pb.powerFeatures | Ke-6 switch `checked=true`: onDeviceYolo, webar3d, webPush, webBluetooth, localWhisper, shaderAmbience; `pb.powerFeatures` = semua true | PASS |
| 2 | Matikan YOLO + Shader → reload tetap OFF, worker/shader tak dimuat di `/` & vision | Toggle off keduanya tersimpan false; setelah reload yolo=false shader=false webar=true. Efek "tidak dimuat" di / dan vision tidak diamati terpisah sesi ini | PASS (persistensi) |
| 3 | `Turn off all heavy features` → ke-6 OFF serentak + toast | pb.powerFeatures semua false setelah klik; toast terdeteksi teks terkait | PASS |
| 4 | Test L3 → POST alerts/trigger level3 + overlay muncul, stop via SAYA SADAR | `POST …/alerts/trigger [201]`; L3 hadir di /settings; klik I'M AWAKE → `closedAfterSadar=true`, URL tetap /settings | PASS |
| 5 | Desktop tanpa BLE/Push → 0 console error + kartu panduan ramah | Console 0 error; kartu tampil: BLE `Not connected`, Wake Lock `Screen may sleep`, NetworkInfo nyata (`4G · 1.5 Mbps · 50 ms · Data saver OFF`), queue `Offline sync queue · 0 / Nothing waiting to sync.` | PASS |
| 6 | Bahasa EN↔ID → copy berubah seketika + pb.lang | ID: `lang=id`, pbLang=id, judul `Pengaturan & Perangkat`; kembali EN: `lang=en`, judul `Settings & Hardware` | PASS |
| 7 | Leave current trip + konfirmasi → token hapus → `/` tanpa overlay resume | **Tidak diklik** — sesi demo masih dipakai untuk fitur 14/15. Tombol `Leave current trip` tampil di panel Bahasa & Perjalanan | OPEN D1 |
| 8 | KID buka /settings → /kid | Tidak diuji (butuh sesi KID) | OPEN |
| 9 | 360px scrollWidth≤360, switch/tombol ≥44×44 | scrollWidth=360, small=0 (semua switch 44px); transAll=150 (utang global, di luar teks AC9) | PASS layout |

## Temuan

1. Panel lengkap 5 grup sesuai brief dalam satu layar gulir: Alarm (Level3/Mute/jadwal T-45/15/5/TTS/Test L1/L2/L3), Hardware (Telegram OFF, Mi Band OFF, Test vibrate, Pair BLE), Power Features + Mode Ringan, PWA/Push/Network (Install app, Enable Browser Push, badge 0, Wake Lock, network info, offline queue viewer + Sync now), Bahasa & Keluar Trip.
2. Kartu diagnostik menampilkan data browser nyata (bukan placeholder): tipe 4G, downlink 1.5 Mbps, RTT 50 ms.
3. Push di panel ini sama seperti FITUR7: tombol `Enable Browser Push` ada; subscribe POST tidak terpicu pada klik sesi FITUR7 (SW belum aktif) — di sesi ini tidak diklik ulang.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 632772 bytes / 24.058s |

```mermaid
flowchart TD
  A["/settings sesi demo"] --> B["6 Power ON tersimpan"]
  B --> C["YOLO+Shader OFF persist reload"]
  C --> D["Mode Ringan: semua OFF"]
  D --> E["Test L3: POST 201 overlay, Sadar menutup"]
  E --> F["Bahasa ID↔EN + pb.lang"]
  F --> G["Power direstore ON; AC7/8 OPEN"]
```

Skipped: Leave trip (D1, sesi masih dipakai), guard KID, pairing BLE/getar fisik & push VAPID end-to-end (MANUAL-TEST-REQUIRED brief).
Risk: tidak ada yang baru selain utang push/SW yang sama — tombol Enable Browser Push di dua tempat (/connect & /settings) sama-sama belum terbukti mengirim langganan.
