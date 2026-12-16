# QA FITUR2 — Onboarding Step 1 `/setup/1` (02-setup-1)

- Target: https://v73169.tail3689cd.ts.net/trippack/setup/1 (prod, isolated context `fitur2-setup1-20261213`)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-setup1-fit2.png` (720x1480, 64K); video `docs/qa-screenshots/fitur2-setup1-2026-12-13.mp4` (6.3 dtk, 18K — hanya potongan tombol suara)
- Brief: `docs/prompts/pages/02-setup-1.md` (AC1–AC9); fitur sebelumnya FITUR1 PASS sebagian

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | `1 / 4` + 4 batang (pertama accent), Ayah/Dad terpilih, console bersih | `1 / 4` tampil, Dad `aria-pressed=true`, console 0 error, lang=en | PASS |
| 2 | Prev → `/` | Klik Prev → URL `/trippack`, Entry tampil | PASS |
| 3 | Next kosong → 2x `role=alert`, URL tetap, fokus ke Family name | alerts=`["Enter a name.","Enter a name."]`, activeId=`setup-family-name`, URL tetap /setup/1 | PASS |
| 4 | 41 char → hanya error 40 char field 1, fokus di situ | alerts=`["Use 40 characters or fewer."]`, activeId=`setup-family-name` | PASS |
| 5 | Isi valid + Next → /setup/2, `pb.setup` simpan, reload pulihkan | URL /setup/2; pb.setup=`familyName=Keluarga Pratama, displayName=Ayah, role=ayah…`; reload /setup/1 pulihkan kedua field + Dad | PASS |
| 6 | PTT tekan-lepas → LiveWaveform, 1x POST /api/voice, draft terisi, toast | Tekan (pointerdown sintetis) → label `Listening… release to fill 0:00` (waveform/timer jalan), **tetapi** lepas via pointerup+click sampai 3.5s: tidak ada `POST /api/voice` di network, label tidak kembali idle, draft tidak berubah. Mic permission Chrome profil ini tidak terkonfirmasi (fake media tidak dipasang) | PARTIAL/FAIL-metode |
| 7 | Mic ditolak → toast, field tetap bisa diisi | Tidak dibuktikan: tidak ada penolakan izin yang teramati (PTT macet di "Listening…"). Input manual terbukti selalu jalan (AC3–5) | OPEN D1 |
| 8 | Offline manual + Next → pb.setup + /setup/2 | Tidak diuji (SW prod di konteks segar belum controller, sama seperti FITUR1 AC10) | OPEN D2 |
| 9 | 360px scrollWidth≤360, semua ≥44px, Tab logis, nol transition:all | scrollWidth=360, smallTouch=0 (semua 56px), urutan fokus input×2→role×3→voice→Prev→Next logis; **transAllCount=29** | FAIL (parsial) |

## Temuan

1. **AC9 `transition-property: all` berulang** — 29 elemen di /setup/1 (sama seperti FITUR1: 30). Ini temuan lintas-screen, bukan khusus setup-1: semua layar kemungkinan mewarisi CSS global yang sama. Perbaiki sekali di stylesheet global, bukan per komponen.
2. **PTT tidak selesai pada simulasi klik sintetis** — pointerdown mengubah label ke "Listening…", tapi pointerup+click tidak memicu POST /api/voice dan label macet. Bisa jadi (a) butuh pointer capture/real press-and-hold, (b) mic permission/gUM gagal diam-diam tanpa toast, atau (c) fake-media Chrome tidak aktif di profil ini. Perlu uji dengan fake media stream nyata (Playwright `launched with --use-fake-device-for-media-stream`) atau HP fisik — lihat MANUAL-TEST-REQUIRED di brief.
3. Draft Step 2 ikut terpra-isi host (`Ayah / Dad / Host (You)` di /setup/2) — konsisten dengan AC5.

## Commands

| Command | Exit | Status |
|---|---|---|
| `screencast_start/stop` via MCP (page 131) | 0 | finished, mp4 18287 bytes / 6.318s terverifikasi ffprobe |
| `ffprobe -show_entries format=duration,size` | 0 | finished |

OPEN-QUESTION: D1 = toast mic-ditolak (AC7) belum terbukti; D2 = offline (AC8) belum terbukti. Keduanya jangan ditandai lulus.

```mermaid
flowchart TD
  A["Prod /setup/1 konteks bersih"] --> B["AC1,2 PASS 1/4, Dad, Prev→/"]
  B --> C["AC3,4 PASS validasi kosong & 41char + fokus"]
  C --> D["AC5 PASS Next→/setup/2 pb.setup pulih"]
  D --> E["AC6 PARTIAL PTT Listening, tanpa POST /api/voice"]
  E --> F["AC7/8 OPEN mic-ditolak & offline"]
  F --> G["AC9 FAIL transition:all x29"]
  G --> H["Verdict FITUR2: 5 PASS, 1 PARTIAL, 2 OPEN, 1 FAIL"]
```

Skipped: uji mic nyata + fake-media AC6/7, offline AC8, ring fokus pixel — sama seperti FITUR1, ditunda ke sesi khusus (butuh Playwright fake device / HP fisik).
Risk: tombol suara yang macet di "Listening…" tanpa jalan keluar terlihat user bila mic gagal — bila itu bug nyata (bukan artefak simulasi), host baru tidak bisa isi via suara dan hanya manual yang selamat; `transition:all` x29 lintas layar berisiko jank di HP low-end.
