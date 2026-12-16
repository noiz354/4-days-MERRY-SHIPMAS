# QA RETEST FITUR1–3 — permission camera/mic/location diberikan user

- Target: https://v73169.tail3689cd.ts.net/trippack (prod)
- Tanggal: 2026-12-13. Konteks lama dipakai ulang: F1=`fitur1-entry-v2` (pid130), F2=`fitur2-setup1` (pid131), F3=`fitur3-setup2` (pid132)
- Status permission terukur: pid131 mic=`granted` (cam prompt); pid130 & pid132 cam/mic/geo=`prompt`. Pemberian permission user berlaku per-context/origin, tidak merata.

## Hasil retest

| Item asal | Retest | Bukti | Verdict baru |
|---|---|---|---|
| F2 AC6 voice POST | Tekan-tahan pointerdown 3s → `Listening… 0:02`, lepas → label idle, toast `Voice filled your trip details…`, network `POST /api/voice [200]` 1x; kosongkan field lalu ulangi → terisi `Keluarga Pratama/Ayah` | pid131 network reqid124; pb.setup terisi; recording `retest-fitur2-voice-2026-12-13.mp4` 7.4s | **PASS** (naik dari PARTIAL) |
| F2 AC7 mic ditolak | Tidak diuji terpisah — jalur sukses kini terbukti; penolakan belum disimulasikan | — | OPEN tetap |
| F3 AC5 solo + Prev | Seed members=[] → /setup/2 solo tampil; Next→/setup/3; Prev dari /setup/3→/setup/2, members tetap [] | pid132 F3_SOLO_NEXTPREV | **PASS** (naik dari PARTIAL) |
| F3 AC6 voice | pid132 mic masih `prompt` → PTT tidak ditekan sesi ini | — | OPEN (butuh grant di konteks F3) |
| F1 AC7 Escape | Overlay resume tampil; dispatch Escape keydown → overlay hilang | pid130 F1_ESCAPE overlayGone=true | PASS (fokus awal/Tab-trap tetap belum) |
| F1 AC10 / F2 AC8 offline | `navigator.serviceWorker.getRegistrations()` = [] dan controller=false di pid130 — SW prod belum terdaftar/terkontrol di konteks ini, jadi reload offline masih halaman error Chrome | pid130 F1_OFFLINE_PREP | OPEN tetap (bukan salah permission) |
| F1 AC9 mock mati | Tidak disentuh (prod tidak boleh dimatikan) | — | OPEN tetap |

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast pid131 + ffprobe | 0 | finished, 175247 bytes / 7.388s |

```mermaid
flowchart TD
  A["Permission user diberikan"] --> B["F2 mic=granted di pid131"]
  B --> C["AC6 voice PASS POST /api/voice 200 + toast + draft terisi"]
  C --> D["F3 AC5 solo/Prev PASS"]
  D --> E["F1 Escape overlay PASS"]
  E --> F["AC10/AC8 offline OPEN: SW regs=[] controller=false"]
  F --> G["AC9 + mic-ditolak + F3 voice tetap OPEN"]
```

Skipped: F3 AC6 (mic konteks F3 masih prompt — grant dulu di konteks itu), AC7 mic-ditolak, offline (perlu SW terdaftar: load → reload sampai controller, konteks baru), AC9.
Risk: permission tidak merata antar isolated context — kesimpulan "mic jalan" hanya sahih untuk konteks pid131; jangan generalisasi ke F3/F1.
