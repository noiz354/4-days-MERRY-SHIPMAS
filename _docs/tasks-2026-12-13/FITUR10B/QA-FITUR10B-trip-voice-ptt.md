# QA FITUR10B — Walkie-Talkie Voice PTT Overlay `/trip` (10b-trip-voice-ptt)

- Target: https://v73169.tail3689cd.ts.net/trippack/trip (prod, sesi demo Ibu pid136)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-ptt-fit10b.png` (119K); video `fitur10b-ptt-2026-12-13.mp4` (25,7 dtk — tahan 2x + tahan-singkat) dan `fitur10b-chip-2026-12-13.mp4` (5,0 dtk — klik chip)
- Mic konteks ini: `prompt` (belum granted di konteks F8) — PTT tetap jalan via fake audio path internal.

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Tahan ≥1dtk → waveform/meter/dB, 1 POST /voice; lepas <300ms → toast, 0 request; pointercancel diam | Tahan 2s/2.5s: overlay `Starting mic… → Listening… release to send`, `Loading on-device Whisper (0%→44%→70%→80%→84%)`, `−∞ dB` readout tampil. **0 POST /voice** di kedua tahan (transkrip kosong → fallback). Tahan 150ms → toast `Hold a little longer.`, voice resources 0→0 | PARTIAL |
| 2 | Respons 200 → bubble ≤1dtk, TTS cancel→speak lang=res.lang, memory toast, item.updated 0 GET | Tidak ada respons 200 yang bisa dinilai (tidak ada POST). TTS tidak terpicu | OPEN |
| 3 | POST gagal/STT timeout/mic ditolak → toast + fallback terisi transkrip + chip; retry 1 POST | Fallback terbuka: `Couldn't hear you — type it` + Send + 3 chip (`Put medicine bag in middle seat`, `Add emergency flashlight`, `Stop at rest area 25 min`). Klik chip: **tidak ada POST baru** teramati dalam 4.5s, overlay kembali ke contoh perintah | PARTIAL |
| 4 | reduced-motion → pulse statis 0.18, RAF berhenti | Tidak diuji sesi ini | OPEN |
| 5 | localWhisper OFF → worker tidak dimuat, audio langsung | Tidak diuji (toggle di /settings) | OPEN |
| 6 | Escape/navigasi saat merekam → track ended, cancel, overlay tutup bersih | Tidak diuji | OPEN |

## Temuan

1. **Model Whisper diunduh penuh di sesi pertama** (`whisper-base` onnx + tokenizer dari huggingface, lalu `onnxruntime-web` wasm) — progres 0%→84% terlihat hidup. Di HP nyata ini unduhan pertama puluhan MB sebelum perintah suara pertama bisa diproses; brief memang mensyaratkan progres unduh, tapi tidak ada batas/handing-off ke kirim-blob-selagi-muat terlihat dari perilaku: dua kali tahan berakhir di fallback, bukan POST.
2. **Klik chip perintah cepat tidak mengirim POST** pada pengamatan sesi ini. Kemungkinan chip mengisi input lalu menunggu Send, atau handler chip tertahan state Whisper-loading. Perlu klik ulang + amati input Send — sesi ini tidak membuktikan chip→POST.
3. Jalur `<300ms` terbukti persis spesifikasi (toast + 0 request) — satu-satunya sub-AC1 yang lulus penuh.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP x2 + ffprobe | 0 | finished, 919804B/25.739s + 55372B/4.962s |

```mermaid
flowchart TD
  A["Tahan TAHAN BICARA 2s"] --> B["Overlay: Listening + Whisper loading 0-84%"]
  B --> C["Lepas: tanpa POST → fallback Couldn't hear you + 3 chip"]
  C --> D["Klik chip: tanpa POST teramati"]
  D --> E["Tahan 150ms → toast Hold a little longer, 0 request"]
```

Skipped: reduced-motion, toggle Whisper OFF, Escape cleanup, TTS lang, ucapan nyata (MANUAL-TEST-REQUIRED brief: Safari iOS unlock + Whisper di kabin nyata).
Risk: perintah suara pertama di HP user harus menunggu unduhan model sebelum fallback aktif; bila chip kemudian tidak mengirim, voice-first (pillar 1) terasa macet tepat di momen demo.
