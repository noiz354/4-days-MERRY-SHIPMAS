# BATCH 2 — Voice PTT & TTS

Audit code-only terhadap 3 repo di `adopt/`. Semua klaim teknis dikutip
`adopt/<repo>/<path>#L<start>-L<end>`. Tidak ada `README`/`*.md` yang dipakai sebagai
bukti perilaku; hanya dipakai untuk mendaftar klaim yang diuji.

Repo dalam batch ini:
1. `PankajKumardev-ai-voice-agent`
2. `lobehub-lobe-tts`
3. `David-Pjs-Aide`

---

## PankajKumardev-ai-voice-agent

**License:** `TIDAK ADA FILE LICENSE` (tidak ada `LICENSE`/`COPYING` di root; satu-satunya
penanda lisensi adalah field `"license": "ISC"` di `adopt/PankajKumardev-ai-voice-agent/backend/package.json#L14`,
dan `frontend/package.json` tidak punya field `license` sama sekali). **Kode tidak boleh disalin.**

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| Next.js | `16.0.1` | `adopt/PankajKumardev-ai-voice-agent/frontend/package.json#L20` |
| React | `19.2.0` | `.../frontend/package.json#L21-L22` |
| Tailwind | `^4`, `@tailwindcss/postcss ^4` | `.../frontend/package.json#L26,L32` |
| shadcn/ui | `components.json` style `new-york`, `rsc: true` | `.../frontend/components.json#L2-L4` |
| script frontend | `dev: "next dev --webpack"`, `build: "next build --webpack"`, `start: "next start"` | `.../frontend/package.json#L5-L9` |
| `next.config.ts` | kosong (tidak ada `output: 'standalone'`) | `.../frontend/next.config.ts#L1-L7` |
| Backend runtime | Express `^5.1.0` + `ws ^8.18.3`, **proses Node terpisah** | `.../backend/package.json#L21,L27` |
| script backend | `dev: "ts-node src/index.ts"`, `build: "tsc"`, `start: "node dist/index.js"` | `.../backend/package.json#L6-L11` |
| STT | `groq-sdk ^0.34.0`, model `whisper-large-v3` | `.../backend/package.json#L22`; `.../backend/src/services/groqSTT.ts#L18` |
| LLM | `llama-3.3-70b-versatile`, `max_tokens: 150` | `.../backend/src/services/groqLLM.ts#L79-L81` |
| TTS | `edge-tts-universal ^1.3.2` (`UniversalEdgeTTS`) | `.../backend/package.json#L20`; `.../backend/src/services/edgeTTS.ts#L1,L11-L12` |
| LiveKit | `livekit-client ^2.15.14`, `livekit-server-sdk ^2.14.0` (di frontend **dan** backend) | `.../frontend/package.json#L17-L18`; `.../backend/package.json#L23-L24` |
| Docker | `FROM node-20-alpine` — **nama image tidak valid**, `EXPOSE 3001` saja | `.../backend/Dockerfile#L2,L20` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `backend/src/index.ts` | 101 | Express + `WebSocket.Server({ port: 3002 })` |
| `backend/src/voiceAgent.ts` | 164 | orkestrasi STT→filter→LLM→TTS, singleton |
| `backend/src/services/groqSTT.ts` | 49 | Whisper via Groq |
| `backend/src/services/groqLLM.ts` | 97 | chat completion + history in-memory |
| `backend/src/services/edgeTTS.ts` | 24 | `UniversalEdgeTTS` |
| `backend/src/config/livekit.ts` | 20 | pembuat token agent — **tidak di-import siapa pun** |
| `backend/package.json` | 32 | |
| `backend/.env.example` | 4 | |
| `backend/Dockerfile` | 22 | |
| `backend/tsconfig.json` | 15 | |
| `frontend/app/api/token/route.ts` | 57 | `AccessToken` LiveKit |
| `frontend/app/page.tsx` | 7 | render `<VoiceChat/>` |
| `frontend/app/layout.tsx` | 35 | metadata menyebut Groq/LiveKit |
| `frontend/components/VoiceChat.tsx` | 665 | seluruh klien audio |
| `frontend/components/ui/button.tsx` | 60 | shadcn boilerplate |
| `frontend/components/ui/card.tsx` | 92 | shadcn boilerplate |
| `frontend/components/ui/select.tsx` | 187 | shadcn boilerplate |
| `frontend/lib/utils.ts` | 6 | `cn()` |
| `frontend/next.config.ts` | 7 | |
| `frontend/package.json` | 36 | |
| `frontend/tsconfig.json` | 34 | |
| `frontend/components.json` | 22 | |
| `frontend/app/globals.css` | 1-20 dibaca (impor Tailwind v4 + token tema) | bukan logika |
| `frontend/app/favicon.ico`, `frontend/public/*.svg` | – | aset Next.js default, dikecualikan |

Dikecualikan: `backend/package-lock.json` (11.018 baris) dan `frontend/package-lock.json`
(lockfile), `frontend/README.md`/`README.md` (bukan bukti perilaku).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

Ini **bukan** push-to-talk. Tidak ada handler `onPointerDown`/`onTouchStart` yang memulai
rekaman; `Button` mic hanya memanggil `toggleMute` (`adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L449-L483,L620-L634`).
Rekaman berjalan terus sejak mount lewat `startContinuousListening()` (`#L86,L268-L350`)
dan dihentikan oleh **VAD ambang amplitudo**, bukan oleh jari pengguna.

1. Mount → `initializeRoom()`, `initializeWebSocket()`, `startContinuousListening()`
   (`VoiceChat.tsx#L83-L91`).
2. `getUserMedia({ echoCancellation, noiseSuppression, sampleRate: 48000, channelCount: 1 })`
   → `MediaRecorder(stream)` → `.start()` (`#L270-L290,L344`).
3. `AudioContext` + `AnalyserNode` `fftSize = 256`; `requestAnimationFrame` loop menghitung
   rata-rata `getByteFrequencyData` (`#L283-L287,L352-L409`).
4. VAD: `SPEECH_THRESHOLD = 50`, `MIN_SPEAKING_DURATION = 500`, `SILENCE_DURATION = 3000`
   (`#L358-L360`). Diam 3 detik → `mediaRecorder.stop()` (`#L382-L400`).
5. `onstop` → `Blob` tipe `audio/webm` → **gerbang ukuran literal `> 100000` byte**
   (`#L306-L317`).
6. `blobToBase64` via `FileReader.readAsDataURL` lalu `split(',')[1]` (`#L427-L437`),
   kirim JSON `{type:'audio', audio, voice}` ke `ws://localhost:3002` (`#L113,L412-L425`).
7. Backend `index.ts`: pesan `type === 'audio'` → `voiceAgent.processAudio` → Groq
   `whisper-large-v3` (file selalu dinamai `audio.webm`) → filter transkrip pendek/
   hanya-tanda-baca/repetitif (`voiceAgent.ts#L96-L126`, `groqSTT.ts#L12-L14`) →
   `GroqLLM.generateResponse` (history 6 pesan terakhir, `groqLLM.ts#L69-L82`).
8. Balasan → `UniversalEdgeTTS.synthesize()` → `Buffer` MP3 → base64 → WS
   (`index.ts#L42-L67`, `edgeTTS.ts#L11-L16`).
9. Klien `data.type === 'response'` → push ke `audioQueueRef` → `base64ToBlob(...,'audio/mp3')`
   → `new Audio(objectURL).play()`; rekaman dijeda (`shouldPauseRecordingRef`) lalu
   di-restart 100 ms setelah antrean habis (`VoiceChat.tsx#L119-L147,L171-L238`).

```mermaid
sequenceDiagram
  participant P as Phone (VoiceChat.tsx)
  participant W as ws://localhost:3002 (Express)
  participant G as Groq (Whisper + LLaMA)
  participant E as edge-tts-universal
  P->>P: getUserMedia + MediaRecorder (always-on)
  P->>P: AnalyserNode VAD 50/500/3000ms
  P->>W: {type:audio, audio:base64(webm), voice}
  W->>G: transcriptions whisper-large-v3
  W->>G: chat.completions llama-3.3-70b
  W->>E: UniversalEdgeTTS(text, voice)
  E-->>W: MP3 buffer
  W-->>P: {type:response, text, audio:base64(mp3)}
  P->>P: new Audio(blob).play()
```

LiveKit ada tapi **tidak dipakai untuk audio**: `initializeRoom()` memanggil
`room.connect(...)` + `localParticipant.setMicrophoneEnabled` (`VoiceChat.tsx#L249-L266,L478-L482`),
namun tidak ada `RoomEvent.TrackSubscribed`/konsumsi track di mana pun; audio tetap lewat
WebSocket base64. Token LiveKit dibuat di Route Handler (`frontend/app/api/token/route.ts#L27-L43`),
dan `backend/src/config/livekit.ts` tidak pernah di-import.

### 4. Blueprint Adopsi

**Copy-Paste Ready** — **tidak ada**, karena repo tanpa lisensi. Yang boleh diambil hanya
*konsep* berikut, ditulis ulang sendiri:

- Gerbang ukuran chunk sebelum kirim: `VoiceChat.tsx#L312` (`> 100000`). Untuk PTT, angka
  ini harus diturunkan; rekaman PTT 3 detik webm/opus ≈ 10–30 KB, jadi 100 KB **membuang
  hampir semua ucapan pendek**. Ini bug perilaku, bukan fitur.
- Sanitasi transkrip sebelum LLM: regex tanda-baca `#L106`, rasio kata unik `< 0.3` `#L113-L120`,
  minimal 2 kata / 10 karakter `#L123-L126`. Ini bagian paling bernilai dari repo dan
  hanya ±30 baris.
- Antrean audio sekuensial + jeda rekam saat TTS berbunyi: `#L171-L238`.

**Perlu Adaptasi** (kalau tetap mau meniru polanya secara clean-room):

| yang diganti | alasan | bukti |
|---|---|---|
| VAD always-on → PTT `pointerdown`/`pointerup` | target app minta tombol tahan; VAD 3 detik silence membuat percakapan lambat dan merekam suara sekitar | `VoiceChat.tsx#L358-L360` |
| `ws://localhost:3002` → route `/api/tts` atau WS ber-proxy | `localhost` di HP menunjuk HP itu sendiri; di halaman HTTPS browser memblokir `ws://` (mixed content) | `VoiceChat.tsx#L113` |
| Proses Express terpisah → Route Handler Next.js | target arsitektur satu container; backend ini butuh port 3001 + 3002 sendiri | `backend/src/index.ts#L9,L20` |
| `Express` + `ws` base64 → streaming binary / fetch biasa | base64 menambah ~33% ukuran dan menahan seluruh audio di memori | `VoiceChat.tsx#L417-L423` |
| Hapus LiveKit sepenuhnya | dua jalur audio paralel, satu tidak terpakai; menambah 2 dependency + kredensial wajib | `VoiceChat.tsx#L249-L266` |

**Jebakan / Hidden Dependency / Mismatch**

- `MISMATCH: research doc menyebut "tombol MediaRecorder" / push-to-talk → kode tidak punya PTT.`
  Tombol mic adalah mute toggle (`VoiceChat.tsx#L620-L634` → `toggleMute`), rekaman otomatis
  sejak mount (`#L86,L344`).
- `MISMATCH: research doc menaruh "SPEECH_THRESHOLD, MIN_SPEAKING_DURATION, MIN_AUDIO_SIZE,
  sanitasi transkrip" di frontend/components/VoiceChat.tsx → MIN_AUDIO_SIZE tidak ada;`
  nilainya literal `100000` (`#L312`). Sanitasi transkrip ada di **backend**
  (`backend/src/voiceAgent.ts#L96-L126`), bukan di frontend.
- `MISMATCH: "Next.js 16 + MediaRecorder + Edge TTS" sebagai satu stack → Edge TTS berjalan di
  proses Express terpisah`, bukan di Next.js (`backend/src/services/edgeTTS.ts#L11-L12`).
- `Dockerfile` tidak bisa di-build: `FROM node-20-alpine` bukan nama image yang ada
  (`backend/Dockerfile#L2`), dan WebSocket port 3002 tidak di-`EXPOSE` (`#L20`).
- `api/token/route.ts` menulis `console.log('API Key:', apiKey)` dan panjang secret ke log
  (`#L9-L10`) — kebocoran kredensial ke log produksi.
- Metadata project hardcoded di token: `project: 'voice-chat-mfk31cn4'`
  (`api/token/route.ts#L32`).
- Groq API key wajib (`voiceAgent.ts#L16-L17`), dan `VoiceAgent.initialize()` dipanggil tanpa
  guard env (`index.ts#L97`) → crash saat start jika kosong.
- Audio selalu dinamai `audio.webm` (`groqSTT.ts#L12-L14`) padahal `MediaRecorder` tanpa
  `mimeType` bisa menghasilkan format lain di Safari.
- Riwayat percakapan disimpan di memori proses, satu instance global untuk **semua** klien
  (`voiceAgent.ts#L9-L12`, `index.ts#L23`) → dua HP berbagi konteks percakapan.
- `@playai/sdk ^0.1.13` ada di dependencies backend tapi tidak di-import di file mana pun
  (`backend/package.json#L16`) — dependency mati.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `PORT` | `backend/src/index.ts#L9` | tidak (default 3001) | |
| `GROQ_API_KEY` | `backend/src/voiceAgent.ts#L16-L17` | ya | STT + LLM, satu key |
| `LIVEKIT_API_KEY` | `frontend/app/api/token/route.ts#L6`, `backend/src/config/livekit.ts#L4` | ya untuk jalur LiveKit | dicetak ke log |
| `LIVEKIT_API_SECRET` | `frontend/app/api/token/route.ts#L7` | ya untuk jalur LiveKit | panjangnya dicetak ke log |
| `NEXT_PUBLIC_LIVEKIT_URL` | `frontend/components/VoiceChat.tsx#L261` | ya untuk jalur LiveKit | tidak ada di `.env.example` mana pun |
| `LIVEKIT_URL` | hanya muncul di `backend/.env.example#L4` | tidak dibaca kode | variabel mati |

Eksternal: Groq API (STT+LLM), endpoint Edge TTS Microsoft (tanpa API key, tapi bukan API
resmi ber-SLA), LiveKit Cloud/self-host (opsional secara fungsi), port **3001** (HTTP) dan
**3002** (WebSocket mentah), HTTPS tidak didukung oleh klien apa adanya.

VERDICT: **DO NOT COPY (no license)** — tidak ada file LICENSE dan implementasinya justru
bukan PTT (VAD always-on, ambang 100 KB, backend proses ganda, LiveKit mati); pakai hanya
sebagai daftar masalah yang harus dihindari. File paling berguna untuk dibaca ulang secara
konseptual: `adopt/PankajKumardev-ai-voice-agent/backend/src/voiceAgent.ts` (filter transkrip
`#L96-L126`).

---

## lobehub-lobe-tts

**License:** `LICENSE` — `MIT License`, `Copyright (c) 2023 LobeHub` (`adopt/lobehub-lobe-tts/LICENSE#L1-L3`), plus `"license": "MIT"` (`adopt/lobehub-lobe-tts/package.json#L13`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| nama & versi paket | `@lobehub/tts` `6.1.0` | `adopt/lobehub-lobe-tts/package.json#L2-L3` |
| format modul | ESM saja; `exports` `.` / `./react` / `./server` → `es/*.mjs` | `.../package.json#L16-L32` |
| build | `tsdown`, `format: 'es'`, `unbundle: true`, entry `index`/`react`/`server` | `.../tsdown.config.ts#L3-L13`; `.../package.json#L37` |
| script | `build: "tsdown"`, `dev: "tsdown --watch"`, `test: "vitest --passWithNoTests"`, `type-check: "tsrs --noEmit"` | `.../package.json#L36-L58` |
| peerDependencies | `@lobehub/ui ^6.0.0`, `react ^19.0.0`, `react-dom ^19.0.0` | `.../package.json#L137-L141` |
| deps runtime | `openai ^6.15.0`, `swr ^2.3.8`, `es-toolkit ^1.43.0`, `uuid ^11.1.0`, `query-string ^9.3.1`, `remark-*`, `unified`, `markdown-to-txt`, `lucide-react` | `.../package.json#L82-L95` |
| TS target | `target: "es6"`, `module: "es2022"`, `jsx: "react-jsx"` | `.../tsconfig.json#L5-L12` |
| test env | `vitest` + `jsdom`, globals, alias `@`→`./src` | `.../vitest.config.ts#L5-L13` |
| `"use client"` | **tidak ada satu pun** di `src/` atau `api/` | `rg -n "use client" src/ api/` → kosong |
| docs site | `lobedocs` + Vercel functions di `api/` (Edge runtime) | `.../package.json#L40-L42`; `.../api/edge-speech.ts#L5-L7` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `src/index.ts` | 1 | re-export `./core` |
| `src/core/index.ts` | 17 | permukaan publik core |
| `src/core/EdgeSpeechTTS/index.ts` | 62 | kelas `EdgeSpeechTTS` |
| `src/core/EdgeSpeechTTS/createEdgeSpeech.ts` | 131 | WebSocket ke Bing + token `Sec-MS-GEC` |
| `src/core/EdgeSpeechTTS/options.ts` | 14 | opsi voice |
| `src/core/EdgeSpeechTTS/edgeVoiceList.ts` | 33 | 11 locale, tanpa `id-ID` |
| `src/core/MicrosoftSpeechTTS/index.ts` | 61 | kelas `MicrosoftSpeechTTS` |
| `src/core/MicrosoftSpeechTTS/createMicrosoftSpeech.ts` | 63 | endpoint `accfreetrial` |
| `src/core/MicrosoftSpeechTTS/voiceList.ts` | 176 | daftar Azure |
| `src/core/OpenAITTS/index.ts` | 87 | `OpenAITTS` |
| `src/core/OpenAITTS/voiceList.ts` | 19 | 10 voice |
| `src/core/OpenAISTT/index.ts` | 103 | `OpenaiSTT` (Whisper) |
| `src/core/SpeechSynthesisTTS/index.ts` | 18 | **hanya daftar voice**, tanpa `speak()` |
| `src/core/SpeechSynthesisTTS/options.ts` | 31 | baca `SpeechSynthesis.getVoices()` |
| `src/core/SpeechSynthesisTTS/voiceList.ts` | 94 | voice browser fallback |
| `src/core/VoiceList.ts` | 31 | agregator |
| `src/core/const/api.ts` | 5 | 5 konstanta URL |
| `src/core/const/polyfill.ts` | 32 | `SpeechRecognition`/`SpeechSynthesis` global |
| `src/core/data/voiceList.ts` | 149 | peta voice→label; **tanpa `id-ID`** |
| `src/core/data/locales.ts` | 13 | 11 locale; **tanpa `id-ID`** |
| `src/core/data/styleList.ts` | 13 | 11 style SSML |
| `src/core/utils/*.ts` | 12 file, 1-64 baris | `arrayBufferConvert`, `audioBufferToBlob` (WAV encoder + `mergeAudioBuffers`), `cleanContent`, `genSSML`, `genSendContent`, `getHeadersAndData`, `getRecordMineType`, `getSHA256`, `getVoiceList`, `playAudioBlob`, `secondsToMinutesAndSeconds`, `splitTextIntoSegments` |
| `src/react/index.ts` | 14 | permukaan publik React |
| `src/react/useTTS/index.ts` | 101 | segmentasi + SWR per-segmen |
| `src/react/useEdgeSpeech/index.ts` | 37 | |
| `src/react/useMicrosoftSpeech/index.ts` | 42 | |
| `src/react/useOpenAITTS/index.ts` | 36 | |
| `src/react/useSpeechSynthes/index.ts` | 56 | Web Speech API |
| `src/react/useAudioRecorder/index.ts` | 79 | `getUserMedia` + `MediaRecorder` |
| `src/react/hooks/useAudioPlayer.ts` | 260 | fetch+blob **atau** streaming |
| `src/react/hooks/useStreamAudioPlayer.ts` | 158 | gabung chunk berurutan |
| `src/react/hooks/useBlobUrl.ts` | 45 | |
| `src/react/hooks/useAudioVisualizer.ts` | 78 | `AnalyserNode` |
| `src/react/AudioPlayer/index.tsx` | 181 | komponen `@lobehub/ui` |
| `src/react/AudioVisualizer/index.tsx` | 49 | |
| `src/react/AudioVisualizer/Visualizer.tsx` | 39 | |
| `src/react/useSpeechRecognition/*.ts` | 4 file, 15-101 | browser SR + auto-stop/interactive |
| `src/react/useOpenAISTT/*.ts` | 5 file, 12-104 | Whisper + SR |
| `src/react/_util/api.ts` | 2 | URL backend demo |
| `src/react/_util/leva.ts` | 7 | helper playground |
| `src/server/index.ts` + 2 file | 9/24/30 | wrapper `openai` SDK |
| `api/edge-speech.ts` | 16 | Edge runtime |
| `api/microsoft-speech.ts` | 16 | Edge runtime |
| `api/openai-tts.ts` | 27 | Edge runtime |
| `api/openai-stt.ts` | 33 | Edge runtime |
| `lib/cors.ts` | 140 | CORS web-API |
| `examples/text-to-speech-on-server/*.ts` | 3 file, 28-32 | Edge/OpenAI/Microsoft di Node |
| `package.json`, `tsconfig.json`, `tsdown.config.ts`, `vitest.config.ts`, `vercel.json` | – | `vercel.json#L1-L4` |

Dikecualikan (fixture/dokumentasi/aset, bukan logika):
- `src/react/hooks/__tests__/useAudioPlayer.test.ts` (175 baris) — test fixture, hanya dibaca 30 baris pertama untuk memastikan bukan implementasi.
- `src/react/*/demos/*.tsx` (10 file) dan `src/react/*/index.mdx` — demo docs.
- `docs/**`, `*.md`, `AGENTS.md`, `.agents/skills/**`, `public/robots.txt`, `.github/**`, `.husky/**`, `*.config.cjs/mjs`, `CHANGELOG.md`.
- `tests/.gitkeep` (0 byte).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

Tiga kelas engine + satu kelas voice-list, lalu hooks yang menumpuk di atas `useTTS`.

```mermaid
flowchart LR
  A[useEdgeSpeech/useOpenAITTS/useMicrosoftSpeech] --> B[useTTS: splitTextIntoSegments 100 char]
  B --> C[SWR fetch per segmen: Engine.create payload]
  C --> D[Response.arrayBuffer]
  D --> E[useStreamAudioPlayer.load]
  E --> F[Blob audio/mp3 + URL.createObjectURL + audio.play]
  F --> G[onended: merge arrayBuffers -> blob baru, currentTime=cacheTime]
```

1. `useTTS(key, text, fetchTTS, opts)` — `text` dipecah `splitTextIntoSegments(text)` (default `chunkSize = 100`,
   `splitTextIntoSegments.ts#L27-L65`), lalu satu `useSWR` per segmen berurutan (`useTTS/index.ts#L50-L72`).
   `start()` hanya menyalakan flag `shouldFetch` (`#L74-L80`).
2. `useEdgeSpeech` membuat `new EdgeSpeechTTS({...api, locale})` per segmen, `create({input, options})`,
   lalu `res.arrayBuffer()` (`useEdgeSpeech/index.ts#L21-L31`).
3. `EdgeSpeechTTS.create` → kalau `serviceUrl` diset: `POST` ke situ; jika tidak: `createEdgeSpeech`
   langsung dari browser (`EdgeSpeechTTS/index.ts#L36-L50`).
4. `createEdgeSpeech` membuka `new WebSocket('wss://speech.platform.bing.com/.../edge/v1?ConnectionId=..&Sec-MS-GEC=..')`,
   mengirim frame `speech.config` + SSML, merakit frame biner sampai `Path: turn.end`, resolve `new Response(audioData)`
   (`createEdgeSpeech.ts#L19-L22,L75-L130`). Output `audio-24khz-48kbitrate-mono-mp3` (`#L30`) → MP3.
5. `useStreamAudioPlayer.load(arrayBuffer)`: chunk pertama → `new Blob([buf], {type:'audio/mp3'})` → `src` →
   `load()` → `play()`; chunk berikutnya hanya diakumulasi; pada `ended`, semua buffer digabung jadi blob baru dan
   diputar dari `cacheTime` (`useStreamAudioPlayer.ts#L50-L94`). `maxLength` mencegah loop.
6. Playback alternatif: `useAudioPlayer({src, streaming})` — mode default fetch→blob→`URL.createObjectURL`
   (`useAudioPlayer.ts#L73-L101`), mode `streaming` menyerahkan URL ke elemen `<audio>` agar range-request
   (`#L103-L131`). Error handling membedakan `AbortError`/`NotAllowedError` (autoplay policy) dari error nyata
   (`#L186-L196`).
7. Jalur Web Speech: `useSpeechSynthes(defaultText, {voice, rate, pitch})` membuat `SpeechSynthesisUtterance`,
   `utterance.voice = voiceList.find(name===voice)`, `SpeechSynthesis.speak(utterance)`; `stop()` memanggil
   `speechSynthesis?.cancel()` (`useSpeechSynthes/index.ts#L18-L48`).
8. Jalur rekam: `useAudioRecorder(onBlobAvailable)` → `getUserMedia({audio:true})` → `new MediaRecorder(stream,
   {mimeType: getRecordMineType().mineType})` → `start()`; pada `dataavailable` track dihentikan dan Blob diteruskan
   (`useAudioRecorder/index.ts#L30-L60`, `getRecordMineType.ts#L6-L23`).

### 4. Blueprint Adopsi

**Copy-Paste Ready**

| symbol | path | catatan kompatibilitas |
|---|---|---|
| `useAudioRecorder` | `src/react/useAudioRecorder/index.ts#L6-L78` | primitif PTT: `start`/`stop`/`blob`/`onBlobAvailable`. Hanya butuh React 19 + `navigator.mediaDevices`. Tidak memakai `@lobehub/ui`. **Ini yang dipakai untuk tombol tahan.** |
| `getRecordMineType` | `src/core/utils/getRecordMineType.ts#L1-L23` | pilih `audio/webm` vs `audio/mp4` (Safari) — wajib untuk iOS |
| `EdgeSpeechTTS` (server-side) | `src/core/EdgeSpeechTTS/index.ts#L17-L62` + `createEdgeSpeech.ts#L69-L131` | `create()` → `Response` MP3. Butuh global `WebSocket` (Node ≥22 atau `ws`; contoh sendiri menyarankan `global.WebSocket = WebSocket` — `examples/text-to-speech-on-server/EdgeSpeechTTS.ts#L6-L8`). MIT, boleh disalin |
| `useTTS` + `useStreamAudioPlayer` | `src/react/useTTS/index.ts`, `src/react/hooks/useStreamAudioPlayer.ts` | TTS streaming per-kalimat; bisa dipakai apa adanya dengan `fetchTTS` = `fetch('/api/tts')` |
| `splitTextIntoSegments` | `src/core/utils/splitTextIntoSegments.ts#L27-L65` | memotong per kalimat ≤100 char; penting untuk latensi TTS |
| `cleanContent` | `src/core/utils/cleanContent.ts#L12-L23` | buang markdown sebelum TTS |

**Perlu Adaptasi**

| perubahan | alasan | bukti |
|---|---|---|
| Tambahkan `'use client'` di file pembungkus sendiri | tidak ada direktif di seluruh `src/`; impor hook dari Server Component akan gagal | `rg -n "use client" src/` kosong; `src/react/index.ts#L1-L14` |
| Jangan pakai `AudioPlayer`/`AudioVisualizer` di app target | keduanya impor `@lobehub/ui` (peer dep `^6.0.0`, ~besar); ganti tombol sendiri | `AudioPlayer/index.tsx#L1`; `AudioVisualizer/index.tsx#L1`; `package.json#L138` |
| Kalau hanya butuh MP3 dari server: bypass `useTTS`, langsung `fetch('/api/tts')` | `useTTS` membawa `swr` + segmentasi; untuk 1 balasan pendek tidak perlu | `useTTS/index.ts#L50-L72` |
| Ganti `SpeechSynthesisTTS` dengan `useSpeechSynthes` bila butuh bicara | `SpeechSynthesisTTS` **tidak punya** method `speak`/`create` | `SpeechSynthesisTTS/index.ts#L6-L18` |
| Perbaiki `pitch`/`rate` sebelum pakai `useSpeechSynthes` | `utterance.pitch = pitch * 10` dan `rate * 10` → nilai 1 menjadi 10, di luar rentang Web Speech (0.1–10 untuk rate, 0–2 untuk pitch) | `useSpeechSynthes/index.ts#L24-L25` |
| Pakai `SpeechSynthesis.cancel()` bukan `speechSynthesis?.cancel()` | variabel global mentah, bukan polyfill yang sudah di-capture | `useSpeechSynthes/index.ts#L46` vs `#L3` |
| Untuk `id-ID`, kirim nama voice sendiri | daftar bawaan tidak memuat `id-ID`; `genSSML` meneruskan string apa adanya, jadi `id-ID-GadisNeural` tetap dikirim ke Edge | `edgeVoiceList.ts#L1-L33`; `genSSML.ts#L21-L22` |

**Jebakan / Hidden Dependency / Mismatch**

- `MISMATCH: research doc menyebut useSpeechSynthesis/SpeechSynthesis factory → nama sebenarnya `useSpeechSynthes`
  (tanpa "is") dan `SpeechSynthesisTTS`; tidak ada kelas bernama `SpeechSynthesis`.`
  Bukti: `src/react/index.ts#L13`, `src/core/index.ts#L14`.
- `MISMATCH: "EdgeSpeechTTS bisa dijalankan di Next.js Route Handler (/api/tts)" → contoh resmi justru menaruhnya di
  Vercel Edge Function yang memakai `new WebSocket`, sementara WebSocket tidak tersedia di Edge runtime;`
  repo sendiri hanya memberi catatan polyfill untuk Node (`api/edge-speech.ts#L5-L7`, `createEdgeSpeech.ts#L91`,
  `examples/.../EdgeSpeechTTS.ts#L6-L8`).
- `MISMATCH: "suara natural Bahasa Indonesia id-ID-GadisNeural / id-ID-ArdiNeural" → TIDAK DITEMUKAN DI KODE.`
  Tidak ada `id-ID` di `edgeVoiceList.ts`, `data/voiceList.ts`, `data/locales.ts`, maupun
  `MicrosoftSpeechTTS/voiceList.ts` (`rg -ni 'id-id|indones' src/ api/ examples/` → kosong). Yang benar: string voice
  apa pun diteruskan apa adanya ke SSML, sehingga `id-ID-*` **tidak divalidasi** oleh library — hasilnya
  sepenuhnya ditentukan server Edge, dan tidak ada test/kode di repo ini yang membuktikannya.
- `EdgeSpeechTTS` memakai endpoint read-aloud konsumen Microsoft + token hardcoded
  `6A5AA1D4EAFF4E9FB37E23D68491D6F4` (`createEdgeSpeech.ts#L19-L22`) — bukan API ber-SLA, bisa berubah tanpa notice.
- `MicrosoftSpeechTTS` memakai `https://southeastasia.api.speech.microsoft.com/accfreetrial/...` dengan
  user-agent Chrome hardcoded (`createMicrosoftSpeech.ts#L5-L6,L42-L43`) — endpoint "free trial" tidak resmi.
- `VoiceList.microsoftVoiceOptions` mengembalikan `getEdgeVoiceOptions`, bukan Azure
  (`src/core/VoiceList.ts#L24-L26`) — duplikat, bukan bug fatal.
- `useAudioRecorder.stop()` membaca `mediaRecorder` dari state React (`useAudioRecorder/index.ts#L62-L67`);
  `setMediaRecorder` baru berlaku setelah render berikutnya (`#L43`). Tekan-lepas PTT sangat cepat (<1 render) bisa
  membuat `stop()` no-op dan rekaman berlanjut. Untuk target app, simpan recorder di `useRef`.
- `useSpeechRecognitionCore` memakai `result[0]` / `results[0]` saja sehingga hanya transkrip pertama yang dibaca
  (`useSpeechRecognitionCore.ts#L43-L50`).
- `useAudioPlayer` mode `streaming` butuh beberapa browser untuk mengirim `Range`; `duration` bisa `Infinity`
  (ditangani `Number.isFinite`, `useAudioPlayer.ts#L136-L139`).
- `arrayBufferConvert` membuat `new AudioContext()` tanpa `resume()` (`arrayBufferConvert.ts#L1-L4`) — di iOS butuh
  gesture; jalur `useTTS` tidak memakainya (memakai `<audio>` + Blob), jadi aman.
- Peer dep `@lobehub/ui ^6.0.0` wajib terpasang walau hanya memakai hook (karena `AudioPlayer` diekspor dari
  `src/react/index.ts#L1-L2`).
- `openai ^6.15.0` hanya dipakai `src/server/*` (impor `type OpenAI` + `openai.audio.*`), jadi tertarik hanya bila
  engine OpenAI dipakai (`createOpenaiAudioSpeech.ts#L1,L16-L23`).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `OPENAI_API_KEY` | `api/openai-tts.ts#L15`, `api/openai-stt.ts#L15` | hanya untuk engine OpenAI | contoh demo, bukan library |
| `OPENAI_BASE_URL` | `api/openai-tts.ts#L16`, `api/openai-stt.ts#L16` | tidak | untuk proxy |

Catatan: **tidak ada** `process.env` di `src/` — library ini murni menerima `apiKey` lewat konstruktor
(`OpenAITTS/index.ts#L40-L45`). Eksternal: `wss://speech.platform.bing.com` (Edge, tanpa key),
`southeastasia.api.speech.microsoft.com` (Azure free trial, tanpa key), `api.openai.com` (butuh key), dan
`window.speechSynthesis` (browser). Tidak butuh service/port/hardware tambahan.

VERDICT: **ADOPT WITH ADAPTATION** — MIT dan desainnya pas (engine `create(): Response` + hook segmentasi), tetapi
`EdgeSpeechTTS` mengandalkan endpoint tidak resmi dan tidak ada `id-ID` di daftar voice; ambil
`src/react/useAudioRecorder/index.ts` + `src/core/utils/getRecordMineType.ts` apa adanya, dan tulis Route Handler
`/api/tts` sendiri di atas `EdgeSpeechTTS.create` (bukan `api/edge-speech.ts` yang Edge-runtime).
File paling berguna: `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts`.

---

## David-Pjs-Aide

**License:** `TIDAK ADA FILE LICENSE` (tidak ada `LICENSE`/`COPYING` di root; `package.json` **tidak** punya
field `license`, hanya `"private": true` — `adopt/David-Pjs-Aide/package.json#L4`). **Kode tidak boleh disalin.**
Research doc juga tidak mencantumkan lisensi untuk repo ini (`docs/open-source-adoption-research.md#L85-L86`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| Next.js | `^15.3.0` | `adopt/David-Pjs-Aide/package.json#L26` |
| React | `^19.1.0` | `.../package.json#L27-L28` |
| Vercel AI SDK | `ai ^4.3.0` (**v4**) | `.../package.json#L22` |
| provider | `@ai-sdk/deepseek ^0.2.16` | `.../package.json#L21` |
| Zod | `^3.23.8` | `.../package.json#L29` |
| DB | `convex ^1.42.3` (bukan Postgres/Drizzle) | `.../package.json#L23`; `convex/schema.ts#L27` |
| Express | `^4.19.2` (hanya untuk skrip webhook lokal) | `.../package.json#L25` |
| Tailwind | `^4.1.0` + `@tailwindcss/postcss` | `.../package.json#L34,L40` |
| script | `dev: "next dev --turbopack"`, `build: "next build"`, `start: "next start"`, `test: "vitest run"` | `.../package.json#L8-L17` |
| `next.config.mjs` | hanya `reactStrictMode`, `outputFileTracingRoot`, `distDir` (dari `AIDE_DIST_DIR`) — **tidak ada `output: 'standalone'`** | `.../next.config.mjs#L3-L12` |
| Python TTS | `api/speak.py` (Vercel Python function), `requirements.txt` = `edge-tts`, `maxDuration: 30` | `.../api/speak.py#L1-L6`; `.../requirements.txt#L1`; `.../vercel.json#L1-L6` |
| worker TTS lokal | `scripts/tts_worker.py`, protokol panjang 4-byte big-endian | `.../scripts/tts_worker.py#L14-L16,L38-L40` |
| TypeScript | `target ES2022`, `module ESNext`, `paths @/*` | `.../tsconfig.json#L2-L18` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `app/aide/voice-engine.ts` | 1178 | seluruh mesin suara (STT, TTS, queue, echo, mute) |
| `app/aide/index.tsx` | 390 | `AideProvider`, `send`, greeting, `MiniAide` |
| `app/aide/agent-stream.ts` | 122 | NDJSON client + `extractSentences` |
| `app/api/agent/route.ts` | 173 | `streamText`, `maxSteps: 6`, NDJSON |
| `app/api/tts/route.ts` | 230 | worker Python, cache, circuit breaker |
| `app/api/greeting/route.ts` | 81 | greeting nyata dari state |
| `lib/agent/tools.ts` | 505 | **31 tool** (`tool({` × 31) |
| `lib/agent/system.ts` | 37 | `SYSTEM_PROMPT` |
| `lib/auth.ts` | 18 | scrypt + `timingSafeEqual` |
| `lib/session.ts` | 56 | HMAC cookie `aide-session` / `aide-user` |
| `lib/env.ts` | 23 | `required()` Monnify |
| `lib/convex-server.ts` | 81 | `ConvexHttpClient` + `publishConvexEvent` |
| `lib/store/index.ts` | 9 | re-export domain |
| `lib/store/state.ts` | 199 | tipe domain; **komentar L3-L5 sudah stale** (lihat jebakan) |
| `lib/store/accounts.ts` | 141 | seluruh file; semua operasi akun lewat `convexClient()` |
| `api/speak.py` | 79 | edge_tts di Python runtime |
| `scripts/tts_worker.py` | 49 | loop stdin/stdout |
| `package.json`, `next.config.mjs`, `.env.example`, `tsconfig.json`, `vercel.json`, `requirements.txt` | – | |
| `tests/unit/speech.test.ts` | 77 | menguji `forSpeech` |
| `tests/unit/tap-hold.test.ts` | 1-60 dibaca | menguji `TapRun` triple-tap |

Dikecualikan beserta alasan:
- `convex/_generated/*` (5 file, 59-162 baris) — kode hasil generate Convex, bukan logika.
- `lib/store/{jobs,applications,payments,events,messages,seed}.ts` (45-412 baris) — domain job/payment; bukan jalur suara.
  Yang relevan sudah terlihat dari pemanggilan `convexClient()` di `accounts.ts#L2`.
- `convex/{accounts,applications,events,jobs,messages,wallets,schema}.ts` — server DB Convex; hanya `schema.ts`
  yang dibaca untuk daftar tabel.
- `app/{about,login,signup,profile,payments,jobs,employer}/**` dan `app/nav.tsx`, `app/jobs/*.tsx` — UI halaman;
  tidak memuat logika suara (satu-satunya pemakai `useAide` untuk suara adalah `app/aide/index.tsx`).
  `app/page.tsx` dibaca L1-L60 (bukan selebihnya) karena satu-satunya `getUserMedia` meter level ada di sana.
- `src/{monnify,proof,inbound,webhook,balance,create-account,env}.ts`, `lib/monnify.ts`, `lib/payments.ts` — pembayaran.
- `tests/**` selain dua file di atas.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

**Ini bukan push-to-talk.** Tidak ada `MediaRecorder` dan tidak ada upload audio (STT seluruhnya di browser):
`rg -n "MediaRecorder" app lib src` → kosong. Satu-satunya `getUserMedia` di luar engine adalah meter level
input di `app/page.tsx#L27-L35` (`MicMeter`, hanya `AudioContext`+`AnalyserNode`, tidak merekam).
Mikrofon dibuka sekali saat mount dan dibiarkan terbuka
(`voice-engine.ts#L274-L288,L679-L693`); yang "menahan" hanya **triple-tap** mute (`#L495-L498,L532-L563`).

```mermaid
sequenceDiagram
  participant U as Pengguna
  participant SR as Web Speech Recognition (en-NG)
  participant VE as VoiceEngine
  participant A as POST /api/agent (NDJSON)
  participant T as /api/tts -> Python edge-tts
  U->>SR: bicara (mic selalu terbuka)
  SR-->>VE: onresult (interim + final)
  VE->>VE: buffer final, tunggu 450ms sunyi (FINAL_QUIET_MS)
  VE->>A: streamAgentReply(messages)
  A-->>VE: {t:delta} per potongan teks
  VE->>VE: extractSentences -> queueSpeak per kalimat
  VE->>T: GET /api/tts?text=... (prefetch 2 kalimat)
  T-->>VE: blob MP3
  VE->>U: new Audio(blobURL).play(), mic ditutup selama bicara
  VE->>VE: onended -> finishOrNext -> mic dibuka lagi (150ms)
```

1. Mount: `AideProvider` membuat **satu** `VoiceEngine` global (`app/aide/index.tsx#L73,L209-L222`) dan
   memanggil `engine.start()` (`#L222`) — komentar eksplisit "Aide wakes up the moment the platform loads —
   no tap, no gate" (`#L178-L180`).
2. `VoiceEngine.start()` memasang listener `visibilitychange` (hanya tab terlihat yang punya mic),
   `pointerdown`/`keydown` untuk unlock autoplay, lalu `startRecognition()` (`voice-engine.ts#L274-L294,L468-L481`).
3. `startRecognition()` membuat recognizer **baru** setiap kali dengan `lang = "en-NG"`,
   `interimResults = true`, `continuous = true` (`#L679-L693`); hasil final di-buffer dan baru menjadi satu
   giliran setelah `FINAL_QUIET_MS = 450` ms sunyi (`#L165,L637-L654`).
4. Half-duplex: sebelum bicara, `speakNow()` memanggil `pauseRecognition()` — mic ditutup selama Aide bersuara
   (`#L939-L957`). Echo yang lolos tetap disaring `looksLikeEcho()` dengan pencocokan konten
   (`#L660-L675,L753-L765`).
5. `send()` di provider mengirim transcript ke `streamAgentReply` (`app/aide/index.tsx#L106-L122`), yang
   `POST /api/agent` dan membaca NDJSON `{t:"delta"|"done"|"error"}` (`agent-stream.ts#L67-L121`).
6. Server: `streamText({ model: deepseek(MODEL), system, messages, tools: makeTools(account), maxSteps: 6,
   onError })` dari **AI SDK v4** (`app/api/agent/route.ts#L91-L101`), lalu `for await (const text of
   result.textStream)` → `{t:"delta"}` (`#L110-L112`). `result.steps` di-race dengan deadline 5 s
   (`#L20-L25,L119`) untuk menghitung `navigateTo`/`newUserId`/`loggedOut` (`#L120-L162`).
7. Klien memecah teks menjadi kalimat dengan `extractSentences()` (regex `SENTENCE_END`,
   `agent-stream.ts#L35-L65`) dan memanggil `queueSpeak` per kalimat (`app/aide/index.tsx#L121`).
8. TTS: `fetchSpeech()` melakukan `fetch(`${TTS_PATH}?text=...`)` dan menunggu **seluruh** blob
   (`voice-engine.ts#L907-L916`), lalu `new Audio(URL.createObjectURL(blob))` + `audio.play()` (`#L999-L1021`).
   `PREFETCH_AHEAD = 2` kalimat disintesis lebih awal (`#L172,L921-L927`).
9. Fallback: kalau `/api/tts` gagal (`null`) atau `audio.onerror`, pakai `window.speechSynthesis` dengan
   watchdog start 2.5 s dan runaway `10 s + 90 ms/char` (`#L1049-L1113`). Kalau `play()` melempar
   `NotAllowedError` (autoplay HP), teks disimpan di `pendingSpeech` dan diputar pada sentuhan pertama
   (`#L1027-L1040,L488-L503`).
10. Sisi server TTS lokal: satu proses Python `scripts/tts_worker.py` dijaga hidup, request diantrikan,
    timeout 30 s membunuh worker, request yang belum selesai di-*replay* maksimal 2 percobaan
    (`app/api/tts/route.ts#L38-L42,L75-L87,L122-L142`), cache 100 entri + circuit breaker 30 s
    (`#L44-L52,L204-L228`). Di Vercel worker tidak ada, sehingga `NEXT_PUBLIC_TTS_PATH=/api/speak`
    (`#L165-L169`; `api/speak.py#L8-L13`).

### 4. Blueprint Adopsi

**Copy-Paste Ready** — **tidak ada**, repo tanpa lisensi. Konsep yang layak ditulis ulang sendiri:

| pola | path | mengapa berguna untuk app target |
|---|---|---|
| `forSpeech()` | `voice-engine.ts#L1121-L1147` | normalisasi teks→ucapan (mata uang, pemisah ribuan, em dash, markdown). Ini yang membuat TTS tidak mengeja "₦12,000" digit per digit. ±25 baris, ditulis ulang dari logika, bukan disalin |
| `extractSentences()` | `agent-stream.ts#L35-L65` | memecah stream teks jadi kalimat siap-TTS, termasuk kasus `.I` hasil gabungan AI SDK di sekitar tool call |
| `TapRun` | `voice-engine.ts#L119-L142` | pola hitung tap tanpa target visual — relevan untuk UX tanpa melihat layar, bukan untuk PTT |
| antrean kalimat + prefetch | `voice-engine.ts#L199-L234,L921-L937` | cara menghindari dead air antar kalimat TTS |
| worker Python + framing 4-byte | `scripts/tts_worker.py#L14-L45` | hanya kalau memilih Python `edge-tts`; app target (satu container Node) sebaiknya pakai HTTP TTS |

**Perlu Adaptasi** (kalau pola ini mau dipakai di app target)

| perubahan | alasan | bukti |
|---|---|---|
| `tool({ parameters })` → skema AI SDK v7 | v4 memakai `parameters` + `maxSteps`; v7 memakai `inputSchema`/`stopWhen` | `lib/agent/tools.ts#L13-L26`; `app/api/agent/route.ts#L96` |
| Convex → Postgres + Drizzle | app target memakai PG/pgvector; 11 tabel Convex harus dipetakan | `convex/schema.ts#L27-L180` |
| Web Speech recognition → rekam + STT server | Web Speech **tidak tersedia** di Firefox dan sebagian iOS; app target butuh PTT yang deterministik | `voice-engine.ts#L270-L272,L685-L686`; `app/aide/index.tsx#L182-L206` |
| Terima bahwa mic selalu terbuka | bertentangan dengan PTT (hemat baterai + privasi) | `voice-engine.ts#L80-L84` (idle sleep 90 s sebagai gantinya) |
| Python `edge-tts` → provider TTS ber-SLA | butuh Python di image; `python3 -m pip install edge-tts` di container Node menambah lapisan | `app/api/tts/route.ts#L1-L3,L115-L118` |

**Jebakan / Hidden Dependency / Mismatch**

- `MISMATCH: research doc menyebut "Web Speech API + edge-tts" sebagai pola hybrid → benar, tetapi`
  `edge-tts` di sini adalah **library Python** (`requirements.txt#L1`, `api/speak.py#L6`), **bukan** paket npm;
  dan tidak ada `MediaRecorder`/PTT sama sekali.
- `MISMATCH: "85% referensi integrasi Vercel AI SDK" → SDK-nya v4 (`ai ^4.3.0`), bukan v7;`
  `tool()` masih memakai `parameters` (`tools.ts#L16`) dan `streamText` memakai `maxSteps`
  (`app/api/agent/route.ts#L96`). Migrasi ke v7 bukan salin-tempel.
- `TIDAK DITEMUKAN DI KODE: push-to-talk.` Mic dibuka otomatis dan hanya ditutup oleh triple-tap
  (`voice-engine.ts#L99-L100,L532-L563`) atau idle 90 s (`#L83,L588-L596`). Menekan layar **menghentikan**
  bicara Aide, bukan memulai rekaman (`#L511-L519`).
- Batas `en-NG` hardcoded: `rec.lang = "en-NG"` (`#L691`) dan `u.lang = "en-NG"` (`#L1061`). Untuk Bahasa
  Indonesia harus diubah, dan **tidak ada** voice `id-ID` yang dijamin ada di `speechSynthesis` perangkat.
- Dua sumber kebenaran: **akun** di Convex (`lib/store/accounts.ts#L2,L57-L65`) tetapi **jobs, wallets, attempts,
  withdrawals, external** masih di `globalThis` in-memory (`lib/store/state.ts#L175-L197`). Komentar di
  `lib/store/state.ts#L3-L5` ("Swap for Convex/Postgres later") sudah tidak mencerminkan akun, dan data in-memory
  itu hilang saat proses restart serta tidak dibagi antar-instance.
- `convexClient()` melempar error keras bila `NEXT_PUBLIC_CONVEX_URL` kosong (`lib/convex-server.ts#L51-L59`)
  — seluruh app (termasuk `/api/agent`) gagal tanpa deployment Convex, plus `npx convex dev` wajib berjalan
  (`lib/convex-server.ts#L20-L28`).
- AI SDK v4 tidak melempar saat model gagal; handler `onError` + `failure.error` dipakai agar stream tidak
  menggantung (`app/api/agent/route.ts#L72-L80,L97-L100,L113-L114`). Tanpa pola ini, kegagalan upstream =
  koneksi yang tidak pernah ditutup. Ini pelajaran mahal yang tetap berlaku di v7.
- `/api/tts` menyimpan `Map` cache dan proses anak di level modul (`app/api/tts/route.ts#L44-L46,L62-L67`) —
  tidak aman untuk lebih dari satu instance/multi-worker; di Vercel sengaja dimatikan (`#L165-L169`).
- `express`, `dotenv`, dan `tsx` ikut dependency produksi untuk skrip Monnify (`package.json#L24-L25,L41`),
  bukan untuk voice.
- Voice engine memakai `console.info` dengan teks transkrip pengguna (`voice-engine.ts#L763`) — untuk app
  target, log ini harus dihapus (data pribadi).
- `NEXT_PUBLIC_TTS_PATH` dibaca di modul klien (`voice-engine.ts#L50`) sehingga nilainya di-inline saat build;
  mengubahnya butuh rebuild, bukan restart.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `DEEPSEEK_API_KEY` | `app/api/agent/route.ts#L55` | ya | agen tidak jalan tanpa ini |
| `AIDE_MODEL` | `app/api/agent/route.ts#L12` | tidak | default `deepseek-chat` |
| `EDGE_TTS_VOICE` | `app/api/tts/route.ts#L21`; `api/speak.py#L17` | tidak | default `en-NG-EzinneNeural`; untuk ID perlu voice `id-ID-*` (tidak ada di contoh) |
| `PYTHON_BIN` | `app/api/tts/route.ts#L23-L32` | tidak | probe `python3`/`python` |
| `NEXT_PUBLIC_TTS_PATH` | `app/aide/voice-engine.ts#L50` | tidak | default `/api/tts`; produksi `/api/speak` |
| `NEXT_PUBLIC_CONVEX_URL` | `lib/convex-server.ts#L9` | ya | seluruh data |
| `CONVEX_DEPLOYMENT` | hanya disebut `.env.example#L26-L29` | – | ditulis otomatis `npx convex dev` |
| `SESSION_SECRET` | `lib/session.ts#L11` | tidak | fallback ke `MONNIFY_SECRET_KEY` lalu `"aide-dev-secret"` — **secret dev hardcoded** |
| `MONNIFY_*` (6 var) | `lib/env.ts#L12-L22` | untuk fitur bayar | tidak terkait suara |
| `WEBHOOK_PORT` | `lib/env.ts#L22` | tidak | 4000 |
| `MAX_WITHDRAWAL_NGN`, `PAYOUT_COOLING_OFF_MS` | `lib/payments.ts` | tidak | domain pembayaran |
| `AIDE_DIST_DIR` | `next.config.mjs#L11` | tidak | hindari tabrakan dua proses Next |

Eksternal: Convex deployment (wajib), DeepSeek API (wajib), Microsoft Edge TTS via Python `edge_tts`
(tanpa key), Remotive API (`lib/external.ts#L12`), Monnify sandbox, dan **Python 3 + `edge-tts`** di mesin
host. Tidak butuh port tambahan selain Next; tidak butuh GPU.

VERDICT: **DO NOT COPY (no license)** — tanpa LICENSE, dan stack-nya (Convex + AI SDK v4 + Python `edge-tts`,
plus voice mode always-on tanpa PTT) berbeda dari target; yang layak ditiru hanyalah *ide* `forSpeech()` dan
`extractSentences()` yang harus ditulis ulang sendiri. File paling berguna untuk dibaca:
`adopt/David-Pjs-Aide/app/aide/voice-engine.ts`.

---

## Batch 2 — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| `PankajKumardev-ai-voice-agent` | **DO NOT COPY** | `TIDAK ADA FILE LICENSE` (hanya `"license": "ISC"` di `backend/package.json#L14`) | bukan PTT (VAD always-on + ambang 100 KB) dan butuh proses Express/WS terpisah di `ws://localhost:3002` | `backend/src/voiceAgent.ts` (filter transkrip `#L96-L126`) |
| `lobehub-lobe-tts` | **ADOPT WITH ADAPTATION** | MIT (`LICENSE#L1-L3`) | `EdgeSpeechTTS` memakai endpoint read-aloud tidak resmi; `id-ID` tidak ada di daftar voice; tidak ada `'use client'` | `src/react/useAudioRecorder/index.ts` |
| `David-Pjs-Aide` | **DO NOT COPY** | `TIDAK ADA FILE LICENSE` | voice mode always-on Web Speech `en-NG` (bukan PTT), Convex + AI SDK v4, TTS lewat Python | `app/aide/voice-engine.ts` (`forSpeech`, `#L1121-L1147`) |
