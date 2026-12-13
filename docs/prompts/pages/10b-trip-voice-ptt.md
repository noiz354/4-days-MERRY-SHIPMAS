# 10b — Walkie-Talkie Voice PTT Overlay (`/trip`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §3/§5, `docs/SPEC.md` §4 P0 butir 5, `docs/DESIGN-SYSTEM.md` §5–§6, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Overlay** walkie-talkie *Push-to-Talk* (`TAHAN BICARA`, Artboard 14) yang dipicu dari tombol bulat oranye di **Thumb Deck** `/trip` (`10a-trip-core.md`):
1. Saat tombol ditahan (pointer/touch hold atau tekan-tahan `Space` via keyboard), mikrofon aktif (`useMicrophone` + `useAudioRecorder`), menampilkan *radial pulse rings* oranye + `LiveWaveform` + `LevelMeter` + `DbReadout` secara real-time.
2. Saat tombol dilepas, audio (dan/atau transkrip **Power Feature** `localWhisper` bila aktif) dikirim ke `POST /api/trips/:tripId/voice` lewat `lib/api.ts`.
3. Server/mock mengembalikan `{ transcript, reply, actions, lang }`; klien langsung menerapkan `actions` (update item, tambah item kustom + `FluentEmoji`, simpan/jawab memori `pgvector`, catat **Stop**, atau picu offloading) dan memutar balasan suara TTS bilingual (`EN` / `ID`) dengan *audio unlock* Safari iOS pada gesture pertama.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `components/trip/VoicePttOverlay.tsx` | **Overlay** walkie-talkie penuh: status mic 6 state, `LiveWaveform`, `LevelMeter`, `DbReadout`, radial pulse oranye, pratinjau transkrip & kartu hasil aksi |
| `components/trip/usePushToTalk.ts` | hook orkestrasi PTT: `useAudioRecorder` + `useMicrophone` + `localWhisper` (lazy worker) + haptic `[20]` + kirim `lib/api.ts` `sendTripVoice()` |
| `components/trip/TtsReplyPlayer.tsx` | pemutar balasan TTS bilingual (`audiocn-ui/AudioPlayer` + `lobe-tts` `EdgeSpeechTTS` / `window.speechSynthesis` fallback + unlock Safari iOS) |
| `lib/local-whisper.ts` | pembungkus lazy Web Worker `huggingface-transformers.js-examples` (`realtime-whisper-webgpu`, **Power Feature** `localWhisper` default `ON`, tampilkan progres unduh bila memuat model) |

Endpoint di **Overlay** ini: `POST /api/trips/:tripId/voice` lewat `lib/api.ts` (menerima `{ text?, audioBase64?, lang: "id" | "en" }`).

Kontrak interaksi PTT, `actions[]` & siklus hidup audio yang mengikat:
- **Guard durasi tahan (`< 300 ms`), `pointercancel`, & closure:** ukur durasi tahan lewat `performance.now()` dari `pointerdown → pointerup` (`setPointerCapture`, `touch-action: none`, `select-none`, baca status dari `stateRef`). Bila dilepas `< 300 ms`: hentikan rekaman/track, kembali ke `idle`, tampilkan toast `"Tahan sedikit lebih lama."` / `"Hold a little longer."`, **0 request**. Pada `pointercancel`: batal diam-diam (**0 request**, tanpa toast). Pada keyboard `Space`/`Enter`: wajib `if (e.repeat) return` di `keydown`, kirim saat `keyup`.
- **Race izin mikrofon & timeout STT:** bila `getUserMedia` selesai setelah user sudah melepas tombol (`released === true`), segera hentikan semua track (`track.stop()`) dan buka fallback. Bila memakai browser `SpeechRecognition`, set `interimResults: false`, `continuous: false`, batas tunggu maks **8 detik** pasca-`pointerup` (timeout atau transkrip spasi saja → buka fallback, 0 request).
- **Aturan penerapan `actions[]` di klien:**
  - `item.updated`: terapkan langsung `status` ke state lokal (**0 request `GET`**; `remindCount` penuh ikut tersinkron via SSE).
  - `item.created`: lakukan **maksimal 1** `GET /api/trips/:tripId` meski ada beberapa item baru, lalu upsert berdasarkan `id` (dedupe terhadap SSE `item.created`).
  - `memory.created`: tampilkan toast `"Lokasi tersimpan"` / `"Location saved"` (**0 request `/memories`**).
  - Tipe aksi tak dikenal diabaikan diam-diam.
- **TTS terikat `res.lang` & rantai gesture:** panggil `speechSynthesis.cancel()` lalu `speechSynthesis.speak(utterance)` langsung di kelanjutan async `pointerup` dengan `.lang` mengikuti `res.lang` (`"id-ID"` / `"en-US"`), bukan `pb.lang`, dan tampilkan/ucapkan `res.reply` apa adanya tanpa diterjemahkan klien.
- **Fallback tanpa kehilangan transkrip & cleanup unmount:** bila `POST /voice` gagal jaringan/non-2xx, tampilkan toast error dan buka/pertahankan input fallback **sudah terisi transkrip yang tertangkap** (`Kirim` disabled bila `< 2` karakter) plus chip perintah cepat 1-tap. Saat event `offline` mendadak atau unmount/navigasi SPA, segera stop semua `MediaStream` track, hentikan recorder/recognition, panggil `speechSynthesis.cancel()`, dan bersihkan timer 8 detik.
- **Spesifikasi Radial Pulse & Reply Bubble:** dua cincin `1200ms linear infinite` (cincin kedua `animation-delay: 600ms`, `scale(1) opacity 0.45 → scale(1.35) opacity 0`; `prefers-reduced-motion` → cincin statis `opacity: 0.18`). Gelembung balasan (`role="status" aria-live="polite"`) bertahan sampai `pointerdown` berikutnya atau fallback dibuka.

## 2. Overlay & state

Saat tombol `TAHAN BICARA` di **Thumb Deck** ditekan/ditahan, **Overlay** muncul di atas `/trip` (sheet bawah penuh `rounded-t-[28px]`, latar `--surface-card`, backdrop `--hud-pill` 60%):

| # | Elemen | Posisi & ukuran |
|---|---|---|
| 1 | Indikator status mic | badge status 6 state (`idle`/`acquiring`/`active`/`denied`/`unavailable`/`error`) + tombol tutup `44×44 px` |
| 2 | Visualisasi audio live | `LiveWaveform` oranye (`--accent-voice`) + `LevelMeter` dB dengan ballistics/peak-hold + `DbReadout` (`tabular-nums`, mono `14px`) |
| 3 | Tombol PTT + Radial Pulse | tombol bulat `88×88 px` `--accent-voice` dengan cincin pulse `linear 1200ms` (berhenti saat `prefers-reduced-motion`) |
| 4 | Kartu transkrip & balasan | menampilkan transkrip ucapan, daftar aksi yang dieksekusi (`item.updated`, `item.created`, `memory.created`, `stop.created`), dan `<TtsReplyPlayer />` |
| 5 | Fallback input & chip cepat (kondisional) | muncul otomatis bila izin mic ditolak, STT timeout/kosong, atau `POST /voice` gagal: input teks **terisi otomatis transkrip terakhir** (`Kirim` aktif bila `≥ 2` karakter) + chip perintah cepat 1-tap ("Tas obat di jok tengah", "Tambah lampu emergency", "Mampir rest area 25 menit") |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Idle / Ready | **Overlay** dibuka tanpa menahan | Petunjuk singkat "Tahan untuk bicara" + contoh kalimat | Tahan tombol PTT atau tekan `Space` |
| Acquiring / Recording | Tombol ditahan | Haptic `[20]`, radial pulse aktif, `LiveWaveform` + `LevelMeter` + `DbReadout` bergerak sesuai suara mic | Lepas tombol untuk mengirim; geser keluar/klik batal untuk membatalkan |
| Processing | Audio dilepas | Status "Memproses perintah…" (`aria-busy="true"`); bila `localWhisper` aktif & offline, tampil progres transkripsi lokal | Menunggu respons `POST /voice` |
| Replying (Ideal) | Respons `200 {transcript, reply, actions, lang}` | Transkrip + chip hasil aksi + balasan teks tampil; TTS memutar balasan sesuai `lang` (`EN`/`ID`) | Putar ulang TTS atau tahan lagi untuk perintah berikutnya |
| Error / Denied | Mic ditolak (`denied`), tidak ada mic, atau API gagal | Toast `sonner` + pesan jelas + tampilkan chip perintah cepat 1-tap sebagai fallback tanpa mengetik | Pilih chip perintah cepat atau tutup **Overlay** |
| Offline | `navigator.onLine === false` | Bila `localWhisper` `ON`: transkripsi lokal tetap berjalan dan perintah dasar (`sudah`/`nanti`) langsung masuk `lib/offline-queue.ts`; bila `OFF`/gagal: tampil toast "Butuh internet" + fallback tap di **Thumb Deck** | Tidak pernah macet saat offline |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Status siap | `Hold to speak a command` | `Tahan untuk bicara` |
| Tahan terlalu singkat | `Hold a little longer.` | `Tahan sedikit lebih lama.` |
| Toast memori tersimpan | `Location saved` | `Lokasi tersimpan` |
| Fallback ketik | `Couldn't hear you — type it` · `Send` | `Tidak bisa mendengar — ketik saja` · `Kirim` |
| Status merekam | `Listening… release to send` | `Mendengarkan… lepas untuk kirim` |
| Status proses | `Understanding your request…` | `Memahami perintahmu…` |
| Contoh perintah | `Try: "Put medicine bag in middle seat" or "Add flashlight"` | `Coba: "Taruh tas obat di jok tengah" atau "Tambah lampu emergency"` |
| Status mic ditolak | `Microphone access blocked. Use quick commands below.` | `Izin mikrofon ditolak. Pakai perintah cepat di bawah.` |
| Status Whisper lokal | `On-device Whisper active` | `Whisper lokal aktif di perangkat` |
| Offline fallback | `Offline — basic commands queued locally` | `Offline — perintah dasar disimpan di antrean lokal` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Badge`, `Sheet`) **bebas dipilih coding agent** (ADR-0003). Seluruh teknologi audio & suara diambil langsung dari `adopt/*`:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Rekam PTT jadi blob lintas browser | `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79`, `src/core/utils/getRecordMineType.ts#L1-L23` | Rekam hanya selama tombol ditahan; sanitasi transkrip maks 2000 char |
| Status mic 6 state & frame Web Audio | `adopt/audiocn-ui/hooks/use-microphone.ts#L5-L103` (`MicrophoneStatus`, `useMicrophone`), `components/blocks/mic-setup/mic-setup.tsx#L306-L318` | Sumber frame real-time untuk waveform & meter |
| Waveform live, LevelMeter dB, DbReadout | `adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375`, `components/ui/level-meter.tsx#L710`, `components/ui/db-readout.tsx#L96-L120` | Sesuaikan warna track/bar ke `--action-later` & `--accent-voice`; hentikan RAF saat `prefers-reduced-motion` (temuan `RUNTIME-VERIFIED.md` #96) |
| Pola walkie-talkie & radial pulse | `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L299-L341`, `#L491-L502` | Boleh disalin/diadaptasi langsung (ADR-0001); ganti gerbang VAD menjadi PTT hold |
| Pemutar balasan TTS bilingual | `adopt/audiocn-ui/components/ui/audio-player.tsx#L210-L253`, `adopt/lobehub-lobe-tts/src/core/EdgeSpeechTTS/index.ts#L17-L62`, `src/react/AudioPlayer/index.tsx#L53-L179` | Putar balasan `EN`/`ID`; fallback `window.speechSynthesis` saat offline; unlock audio Safari iOS pada gesture pertama |
| Transkripsi lokal (`localWhisper`) | `adopt/huggingface-transformers.js-examples/realtime-whisper-webgpu/src/worker.js#L14-L101` | **Power Feature** default `ON`, lazy-loaded di Web Worker saat PTT pertama kali dibuka (dtype `encoder_model:"fp32", decoder_model_merged:"q4"`), fallback langsung kirim audio ke `/api/trips/:id/voice` bila perangkat tak dukung WebGPU/WASM |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `usePushToTalk.ts` | Menggabungkan event hold pointer/keyboard dengan `useAudioRecorder`, `localWhisper`, dan `lib/api.ts`. |
| `VoicePttOverlay.tsx` & chip fallback cepat | Susunan UI walkie-talkie + penerapan `actions[]` ke state `/trip` & fallback 1-tap saat mic ditolak. |
| Sanitasi transkrip & Safari iOS audio unlock | Penjaga panjang teks/karakter kontrol dan unlock `AudioContext` pada interaksi pertama. |

## 6. Acceptance Criteria

1. **Given** `/trip` terbuka dan izin mic tersedia, **When** tombol `TAHAN BICARA` ditekan (`pointerdown`) lalu ditahan ≥ `1 dtk` dan dilepas, **Then** haptic `[20]` terpicu ≤ `100 ms`, indikator mic aktif hanya selama ditahan, `LiveWaveform`/`LevelMeter`/`DbReadout` (`tabular-nums`) tampil, dan 1 `POST /api/trips/:tripId/voice` dikirim lewat `lib/api.ts`; **When** dilepas terlalu cepat (`150 ms`), **Then** batal dengan toast `"Tahan sedikit lebih lama."`, 0 request, dan `track.readyState === "ended"`; `pointercancel` batal diam-diam (0 request).
2. **Given** mock aktif dan perintah `"taruh tas obat di jok tengah"` (atau rekaman audio mock), **When** respons `200` diterima, **Then** gelembung balasan (`role="status"`) tampil ≤ `1000 ms`, `TtsReplyPlayer` memanggil `cancel()` lalu `speak()` dengan `.lang` mengikuti `res.lang` (`id-ID`/`en-US`), `memory.created` menampilkan toast `"Lokasi tersimpan"` (0 request `/memories`), `item.updated` memajukan kartu (0 `GET`), dan `item.created` memicu maks 1 `GET` tanpa duplikat ID.
3. **Given** `POST /voice` gagal jaringan atau STT timeout (`8 dtk`) / izin mic ditolak, **When** terjadi, **Then** toast error tampil, input fallback terbuka dengan transkrip terakhir tetap utuh (plus chip perintah cepat 1-tap), dan retry mengirim tepat 1 `POST` baru.
4. **Given** `prefers-reduced-motion: reduce` aktif, **When** PTT ditekan, **Then** radial pulse menjadi cincin statis (`opacity: 0.18`) dan RAF `LiveWaveform` berhenti.
5. **Given** `pb.powerFeatures.localWhisper` dimatikan di `/settings`, **When** PTT dipakai, **Then** Web Worker Whisper tidak dimuat dan audio langsung dikirim ke `POST /api/trips/:tripId/voice`.
6. **Given** user menekan `Escape` atau bernavigasi keluar saat sedang merekam, **Then** seluruh `MediaStream` track berhenti (`ended`), recognition dibatalkan, `speechSynthesis.cancel()` dipanggil, dan **Overlay** tertutup bersih.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, `DbReadout` memakai `tabular-nums`, tombol PTT bisa diakses lewat keyboard (`Space`/`Enter`) dan sentuh, hentikan animasi saat `prefers-reduced-motion`.
- **Satu Pintu Data:** semua panggilan suara ke `POST /api/trips/:tripId/voice` lewat `lib/api.ts`.
- **Degradasi Mulus:** mic tidak ada/ditolak → chip perintah cepat 1-tap; WebGPU/Whisper gagal → kirim blob langsung ke server; Edge TTS gagal/offline → fallback `window.speechSynthesis` atau teks saja.
- **Kosakata Kanonik:** gunakan `Trip`, `Overlay`, `Thumb Deck`, `Power Feature`, `Stop` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/10b-trip-voice-ptt/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` dengan flag fake media stream Chromium pada viewport `360×740` (cek tahan `< 300 ms` batal + 0 request, `pointercancel` batal diam-diam, tahan ≥ `1 dtk` → 1 `POST /api/trips/:tripId/voice`, dispatch `item.updated`/`item.created`/`memory.created`, urutan `speechSynthesis.cancel()` → `speak()` dengan `.lang` mengikuti `res.lang`, fallback input terisi transkrip saat gagal/timeout 8 dtk/mic ditolak, toggle `localWhisper: false` mencegah muat worker, cleanup `MediaStream` track pada `Escape`/unmount, dan `prefers-reduced-motion`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (akses keyboard `Space`/`Enter` dengan guard `e.repeat`, `DbReadout` `tabular-nums`, status `role="status"`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Audio unlock TTS Safari iOS & suara bilingual ID/EN di speaker fisik HP:** browser headless tidak memutar audio fisik dan tidak meniru kebijakan autoplay Safari iOS — wajib dilaporkan ke user untuk uji langsung di iPhone/Android.
- **Performa & akurasi `localWhisper` (`Transformers.js` WebGPU/WASM) dengan suara lingkungan kabin mobil/kamar nyata:** wajib uji manual oleh user.
