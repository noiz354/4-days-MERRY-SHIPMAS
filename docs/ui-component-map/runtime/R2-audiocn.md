# R2 — Runtime Capture: AudioCN (audiocn.dev)

Tanggal: 12 Des 2026. Viewport **390×844, DPR 3, mobile+touch**.
Demo dibuka dari tab `Preview` di setiap halaman docs (default tab = Code). Tema situs gelap
(`body` ≈ `lab(2.86 …)` = near-black); token target tidak muncul.

### #96 Waveform live — audiocn-ui/LiveWaveform
- URL: https://www.audiocn.dev/docs/components/live-waveform (Live Waveform for React — audiocn)
- Langkah: klik tab `Preview`, hash canvas `toDataURL` 3× (0/500/1500 ms), lalu ulangi dengan `prefers-reduced-motion: reduce` + reload.
- Klaim statis: `AS-IS + CLI` 89/100 (`export const LiveWaveform`, impor `core` lengkap)
- Teramati:
  - Warna: canvas `color: oklab(0.985 … /0.9)` ≈ `#FBFBF9` 90%; pembungkus `bg-background` near-black, border `rgba(255,255,255,0.10)`, radius 14 px. Track/bar tidak memakai token target.
  - Interaksi: **tanpa mic dan tanpa tombol play, canvas bergerak** — signature berubah `23126 → 23354 → 31306`. Demo memakai sinyal sintetis (bukan `getUserMedia`).
  - Reduced motion: **tetap bergerak** setelah reload di bawah `reduce` (`11658 → 13474 → 18366 → 21518`).
  - Console: 0 error, 0 warning (`window.__rt` kosong).
  - Jaringan: 0 request eksternal untuk komponen.
- Bukti: `runtime/R2-audiocn/96-live-waveform.png`, `runtime/R2-audiocn/96-live-waveform-console.txt`
- Runtime verdict: **CONFIRMED** untuk "bergerak tanpa mic" · **REFUTED** untuk reduced-motion
- Dampak ke skor: tetap 89/100 (`AS-IS + CLI` hanya soal instalasi/token).
- Catatan implementasi: hook `use-reduced-motion` yang diimpor `live-waveform.tsx` tidak mematikan loop canvas di demo ini; di app wajib dicek manual.

### #87 Level meter dB — audiocn-ui/LevelMeter
- URL: https://www.audiocn.dev/docs/components/level-meter
- Langkah: klik `Preview`, baca elemen meter + variabel CSS `--meter-level`.
- Klaim statis: `ADAPT-LIGHT` 85/100 (track `bg-muted` di simpul dalam)
- Teramati:
  - Warna: track `bg-muted` → **`lab(15.03 1.96 1.53)` ≈ `#262320`**; hold marker `bg-foreground/80` → `#FBFBF9` 80%; label skala `lab(66.2 …)` ≈ `#A6A09B`, 10 px `tabular-nums`, tick `bg-border` `rgba(255,255,255,0.10)`.
  - Interaksi: meter dirender pada `--meter-level: 0`, `--meter-hold: 0`, `--meter-rms: 0`; tidak ada sumber sinyal di halaman ini → bar tidak bergerak.
  - Reduced motion: tidak ada animasi (`getAnimations() === 0`), jadi tidak ada yang perlu dimatikan.
  - Console: 0 error, 0 warning.
  - Jaringan: 0 request eksternal.
- Bukti: `runtime/R2-audiocn/87-level-meter.png`, `runtime/R2-audiocn/87-level-meter-console.txt`
- Runtime verdict: **CONFIRMED** (render + token dalam simpul terbukti)
- Dampak ke skor: tetap `ADAPT-LIGHT`; warna track/peak wajib dipetakan ke `--action-later`/`--accent-voice`.
- Catatan implementasi: `bg-muted`/`bg-foreground/80` ada di `<div>` dalam tanpa prop warna — sesuai alasan statis.

### #91 Readout dB numerik — audiocn-ui/DbReadout
- URL: https://www.audiocn.dev/docs/components/db-readout
- Langkah: klik `Preview`, baca 5 angka, sampel teks 3×600 ms.
- Klaim statis: `AS-IS + CLI` 89/100 (`font-mono tabular-nums`, tanpa token shadcn)
- Teramati:
  - Warna: angka `#FBFBF9` opacity 0.9 (≈ `#FBFBF9` 90%), 14 px, **`font-variant-numeric: tabular-nums`**, `font-family: "Geist Mono"`. Label "Peak, held 1" `#A6A09B` 14 px `normal` (bukan angka).
  - Interaksi: nilai demo statis `−32.1 dB`, `−44.1 dB`, `−6.9 dB`, `−6.0 dB` — 3 sampel identik (tidak ada sinyal).
  - Reduced motion: n/a (tidak ada animasi).
  - Console: 0 error, 0 warning.
  - Jaringan: 0 request eksternal.
- Bukti: `runtime/R2-audiocn/91-db-readout.png`, `runtime/R2-audiocn/91-db-readout-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap 89/100 (`AS-IS + CLI`).
- Catatan implementasi: klaim `tabular-nums` terbukti di render; angka statis hanya karena demo tidak diberi sinyal.

### #94/#95 Hook mic (status 6 state + sumber frame) — audiocn-ui/useMicrophone
- URL: https://www.audiocn.dev/docs/hooks/use-microphone (halaman hook, tanpa demo hidup)
- Langkah: buka halaman + tab demo; cari kontrol mic. Tidak ada kanvas/tombol demo.
- Klaim statis: `AS-IS + CLI` 89/100
- Teramati:
  - Warna: n/a.
  - Interaksi: halaman hanya dokumentasi API (`deviceId`, `enabled`, `echoCancellation`, `noiseSuppression`, `autoGainControl`); tidak ada instance hook yang bisa dijalankan.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: n/a.
- Bukti: `runtime/R2-audiocn/94-use-microphone.png`, `runtime/R2-audiocn/94-use-microphone-console.txt`
- Runtime verdict: **BLOCKED** — tidak ada demo yang menjalankan hook (bukan REFUTED; kode hook terbukti dipakai oleh `mic-setup` di bawah)
- Dampak ke skor: tetap 89/100.
- Catatan implementasi: jalur uji nyata adalah `mic-setup` (#85) yang memakai hook ini.

### #85 Mic setup (indikator status) — audiocn-ui/mic-setup
- URL: https://www.audiocn.dev/docs/blocks/mic-setup
- Langkah: klik `Preview`, baca state awal, klik `Turn on microphone`.
- Klaim statis: `ADAPT` 69/100 (indikator `active` di `#L196`, sitasi lama salah baris)
- Teramati:
  - Warna: kartu demo `#0A0A0A`/`#161616`, teks `#FBFBF9`; meter memakai `bg-muted` yang sama dengan #87.
  - Interaksi: state awal "Finding devices…" + Level `−∞ dB`; setelah `Turn on microphone`, `navigator.permissions.query({name:'microphone'}).state === "granted"` (browser otomasi memberi fake device), level berhenti di **`+1.1 dB`** (4 sampel 0,5 s identik), tombol `Clip indicator`, `Reset`, `Check level` tampil.
  - Reduced motion: n/a (tidak ada animasi terukur).
  - Console: 0 error, 0 warning.
  - Jaringan: 0 request eksternal.
- Bukti: `runtime/R2-audiocn/85-mic-setup.png`, `runtime/R2-audiocn/85-mic-setup-active.png`, `runtime/R2-audiocn/85-mic-setup-console.txt`
- Runtime verdict: **CONFIRMED** (alur device → level berjalan; izin mic di mesin uji diberikan otomatis)
- Dampak ke skor: tetap `ADAPT`; indikator status terbukti hidup.
- Catatan implementasi: level `+1.1 dB` konstan berasal dari fake audio device Chrome, bukan bug komponen.

### #89 Pemutar balasan TTS — audiocn-ui/AudioPlayer
- URL: https://www.audiocn.dev/docs/components/audio-player
- Langkah: klik `Preview`, klik `Play`, sampel waktu 5×600 ms, klik `Mute`.
- Klaim statis: `ADAPT-LIGHT` 79/100 (`bg-primary`, `bg-background`, `ring-foreground`)
- Teramati:
  - Warna: track/slider `bg-muted` ≈ `#262320`; teks judul `#FBFBF9`/90%, subtitle `#A6A09B`; ikon di `bg-muted` 48×48. Tidak ada `#C2410C`.
  - Interaksi: tombol `Play` → label berubah `Pause`; waktu bergerak `0:00 → 0:01 → 0:02`; `Mute` → `Unmute`. Judul demo "Night Drive / audiocn".
  - Reduced motion: tidak ada animasi CSS (`getAnimations() === 0`).
  - Console: 0 error, 0 warning.
  - Jaringan: audio demo diputar (tidak ada request gagal).
- Bukti: `runtime/R2-audiocn/89-audio-player.png`, `runtime/R2-audiocn/89-audio-player-console.txt`
- Runtime verdict: **CONFIRMED**
- Dampak ke skor: tetap `ADAPT-LIGHT` (token simpul dalam).
- Catatan implementasi: kontrol waktu memakai `tabular-nums` (0:00) — pertahankan saat re-theme.

### #97 Riwayat level (contoh) — audiocn-ui/live-waveform-microphone
- URL: **URL-NOT-FOUND**. `https://audiocn.dev/sitemap.xml` tidak memuat halaman contoh ini (54 item docs, tanpa slug `live-waveform-microphone`); dua percobaan: `/docs/components/live-waveform-microphone` dan `/docs/blocks/live-waveform-microphone`.
- Klaim statis: `ADAPT` 75/100 (file `components/examples/*` bukan registry item)
- Teramati: —
- Bukti: —
- Runtime verdict: **BLOCKED** — contoh tidak dipublikasikan di situs
- Dampak ke skor: tetap `ADAPT`.
- Catatan implementasi: uji harus dilakukan terhadap build lokal file contoh, bukan situs.

### Ringkasan R2

| # | Komponen | Runtime |
|---|---|---|
| 96 | LiveWaveform | CONFIRMED (tanpa mic) + reduced-motion REFUTED |
| 87 | LevelMeter | CONFIRMED |
| 91 | DbReadout | CONFIRMED (`tabular-nums` benar) |
| 94/95 | useMicrophone | BLOCKED (tanpa demo) |
| 85 | mic-setup | CONFIRMED (level +1.1 dB) |
| 89 | AudioPlayer | CONFIRMED (play/Mute jalan) |
| 97 | live-waveform example | BLOCKED / URL-NOT-FOUND |

Temuan khusus R2: waveform **bergerak tanpa mic** (sinyal sintetis) dan **tidak berhenti** saat
`prefers-reduced-motion: reduce`; `db-readout` benar-benar `tabular-nums`; warna track/bar
terhitung `#262320`/`#FBFBF9`, bukan `--accent-voice`/`--action-later`.

---

## Tambahan cakupan penuh (P2)

| # | Sumber/demo | Teramati | Console | Verdict |
|---|---|---|---|---|
| 98 | `/docs/components/level-meter` (sama dengan #87) | track/peak hold ter-render; `--meter-level: 0`, `--meter-hold: 0` → tidak ada gerak naik/turun/peak yang bisa diamati | 0/0 | CONFIRMED render · ballistics **BLOCKED** (tanpa sinyal) |
| 86 | audiocn `use-copy-to-clipboard` (haptik) | tidak ada demo haptic; `navigator.vibrate` tersedia di browser | — | BLOCKED (tidak ada UI pemicu) |
| 88 | Lobe TTS `https://tts.lobehub.com/docs/components/audio-player` | **404 Documentation not found**; halaman root TTS memunculkan **React error #418** (hydration mismatch) di console | 1 error | BLOCKED / URL-NOT-FOUND |

Catatan: error #418 di situs Lobe TTS adalah milik halaman docs, bukan `AudioPlayer`; tetap dicatat
sebagai risiko bila menyalin pola halaman mereka.
