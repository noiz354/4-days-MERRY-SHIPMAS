# QA FITUR10C — Alert Escalation & Demo Controls `/trip` (10c-trip-alerts-demo)

- Target: https://v73169.tail3689cd.ts.net/trippack/trip (prod, konteks baru `fitur10c-v2` pid138 — konteks lama pid136 tertutup sesi lain di tengah jalan, data sesi ditulis ulang)
- Tanggal: 2026-12-13, viewport 360x740 @2x, recording dari blok Demo
- Bukti: screenshot drawer `prod-trippack-demo-drawer-fit10c.png` (137K) + L3 `prod-trippack-l3alarm-fit10c.png` (986K); video `fitur10c-alerts-2026-12-13.mp4` (15,1 dtk, 1,2M, ffprobe exit 0)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Pintasan 4 → POST alerts/trigger level3, L3 fullscreen, Web Audio bunyi, Escape/klik luar tidak menutup | `POST /alerts/trigger [201]`; dialog L3 muncul `CRITICAL ALERT — T-5M` + item `Charger HP milik Ayah masih di jok tengah.`; tombol `I'M AWAKE — CHECK NOW` **68px**; Escape → alarm **tetap di sana** | PASS (inti; klik-luar tidak diuji) |
| 2 | Pause/Mute hentikan bunyi+denyut, overlay tetap; I'M AWAKE tutup tuntas | Snapshot L3: tombol `Pause / Mute` ada (uid268_1). Klik via DOM tidak menemukan teks persis (button ter-reset label antar render — klik pertama miss), **I'M AWAKE menutup overlay** (`closed=true`) | PARTIAL |
| 3 | Level 1 → toast role=status ≥5dtk + chime, tanpa tutup Screen | Tidak dipicu sesi ini (Level 2 banner sudah ada sejak masuk demo, lihat temuan) | OPEN |
| 4 | Level 2 + Telegram off → banner fokus + simulasi Mi Band, tutup 1 tap | Banner `T-15m check-out prep / Charger HP milik Ayah masih di jok tengah.` + `Mi Band alert (in-app simulation — connect Telegram in Settings)` tampil sejak masuk; tombol `Got it` ada (tidak diklik sesi ini) | PASS (tampil) |
| 5 | Drawer Escape tertutup; 6 pintasan jalan tanpa console error | Drawer tampil lengkap: `1 Cross-Trip Flashback … 6 Garmin Debrief + Phoenix` + `Phoenix traces: set NEXT_PUBLIC_PHOENIX_URL` (fallback info env kosong persis guardrail) + `Reset demo`. Escape drawer **tidak diuji terpisah** (drawer tertutup oleh aksi pintasan 4). Pintasan 1/2/3/5/6 tidak diklik sesi ini | PARTIAL |
| 6 | Offline L3 → Web Audio tetap nada tanpa MP3 | Tidak diuji (utang offline) | OPEN |
| 7 | 360px scrollWidth≤360, SAYA SADAR ≥64px | scrollWidth=360 pada L3; tombol I'M AWAKE **68px** | PASS |

## Temuan

1. **Banner Level 2 + simulasi Mi Band sudah tampil sejak masuk /trip demo** (bukan menunggu pintasan 2) — karena demo seed memang membawa alert T-15m. Bagus untuk demo, tapi berarti jalur "pintasan 2 memicu L2 baru" tidak bisa dibedakan dari state bawaan sesi ini.
2. **Tombol Pause/Mute sulit ditangkap klik sintetis** (label berubah antar-render/snapshot) — bukan bukti bug, tapi jalur Mute belum terbukti menghentikan audio. Web Audio state tidak teramati dari luar (headless tak mengeluarkan suara fisik — MANUAL-TEST-REQUIRED brief).
3. Link Phoenix menampilkan fallback teks `set NEXT_PUBLIC_PHOENIX_URL` sebagai link disabled — sesuai guardrail brief ("fallback info bila env kosong"), bukan error.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP + ffprobe | 0 | finished, 1185019 bytes / 15.075s |

```mermaid
flowchart TD
  A["Masuk demo /trip"] --> B["L2 banner + Mi Band sim sudah tampil"]
  B --> C["Buka Demo → 6 pintasan + Phoenix fallback"]
  C --> D["Pintasan 4 → POST alerts/trigger 201"]
  D --> E["L3 takeover 68px, Escape diblokir"]
  E --> F["Pause/Mute ada, klik sintetis miss"]
  F --> G["I'M AWAKE → overlay tertutup"]
```

Skipped: Level 1 toast, klik-luar L3, Escape drawer murni, pintasan 1/2/3/5/6, offline audio, kenyaringan/getar fisik (MANUAL-TEST-REQUIRED).
Risk: bila Pause/Mute memang tidak menghentikan audio di HP nyata, alarm tak bisa dibisukan selain dismiss penuh — pelanggaran WCAG 2.2.2 yang brief wajibkan; perlu verifikasi klik manusia di perangkat.
