# Riset Repositori Open-Source — Family Travel Co-Pilot

Berikut adalah hasil riset repositori open-source aktif (2024–2026) berlisensi permisif (MIT / Apache-2.0) untuk membangun **Family Travel Co-Pilot** dalam satu arsitektur **Next.js App Router (Docker standalone) + PostgreSQL (`pgvector` + `drizzle-orm`) + Arize Phoenix**.

---

## 0. Fondasi Terdekat (End-to-End Starters)

Belum ada satu repositori tunggal yang menggabungkan WebAR HUD, push-to-talk agent, room PIN real-time, dan Telegram scheduler sekaligus. Dua repositori berikut menjadi **kerangka induk (base skeleton)** terbaik sebelum menyuntikkan 6 modul spesialis.

### 1. Vercel AI Chatbot

1. **Nama Proyek & Link URL:** `vercel/ai-chatbot` — [https://github.com/vercel/ai-chatbot](https://github.com/vercel/ai-chatbot) (Lisensi: Apache-2.0)
2. **Tech Stack:** Next.js (App Router), TypeScript, Vercel AI SDK (`ai`), Drizzle ORM, PostgreSQL, Tailwind CSS, shadcn/ui.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **85% untuk kerangka AI + DB.** Menjadi standar industri resmi Vercel untuk routing multi-model, streaming tool-calling, dan integrasi Drizzle ORM ke PostgreSQL sehingga menghilangkan boilerplate setup awal.
4. **Copy-Paste Blueprint:**
   * `lib/ai/models.ts` — pola konfigurasi routing per-model/provider.
   * `app/(chat)/api/chat/route.ts` — pola streaming Route Handler Vercel AI SDK.
   * `lib/db/schema` & `lib/db/queries` — struktur skema dan query Drizzle ORM.

### 2. Mr. SpeakAI

1. **Nama Proyek & Link URL:** `bentwnghk/speakAI` — [https://github.com/bentwnghk/speakAI](https://github.com/bentwnghk/speakAI) (Lisensi: Apache-2.0)
2. **Tech Stack:** Next.js 15 (App Router, React 19), TypeScript, Tailwind CSS v4, PostgreSQL 16 + Drizzle ORM, Serwist (PWA Service Worker), Zod, Framer Motion / Motion, Docker multi-stage (`node:22-slim`, non-root).
3. **Tingkat Kecocokan & Alasan Memilihnya:** **90% untuk fondasi Produksi VPS + PWA.** Sudah menyatukan Next.js modern, Drizzle ORM, PWA via **Serwist**, serta `Dockerfile` multi-stage siap `docker compose up` di VPS.
4. **Copy-Paste Blueprint:**
   * `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` — konfigurasi build Docker standalone non-root + migrasi DB otomatis saat startup.
   * `next.config.ts` & setup **Serwist** — template instalasi PWA modern untuk Next.js App Router.
   * `drizzle.config.ts` — setup Drizzle ORM ke PostgreSQL 16.

---

## 1. [WebAR + Vision LLM Spatial Bounding Box]

### 1. Google AI Studio Starter Applets (`Spatial Understanding`) & Gemini Cookbook

1. **Nama Proyek & Link URL:**
   * `google-gemini/starter-applets` — [https://github.com/google-gemini/starter-applets](https://github.com/google-gemini/starter-applets) (Lisensi: Apache-2.0; arsip resmi Jul 2026 namun tetap menjadi referensi kanonik parsing `box_2d`)
   * `google-gemini/cookbook` (Spatial 3D/2D) — [https://github.com/google-gemini/cookbook/blob/main/examples/Spatial_understanding_3d.ipynb](https://github.com/google-gemini/cookbook/blob/main/examples/Spatial_understanding_3d.ipynb)
2. **Tech Stack:** React, TypeScript, `@google/genai`, JSON structured spatial coordinates (`[ymin, xmin, ymax, xmax]` ternormalisasi `0–1000`).
3. **Tingkat Kecocokan & Alasan Memilihnya:** **95% untuk logika koordinat Gemini.** Format `box_2d` Gemini (`[y_min, x_min, y_max, x_max]` skala `0–1000`) sering meleset jika di-parse manual; applet resmi Google ini berisi prompt sistem dan konversi koordinat yang sudah teruji untuk Gemini 2.5 Flash ke atas.
4. **Copy-Paste Blueprint:**
   * `Prompt.tsx` (di dalam applet Spatial Understanding) — logika parsing JSON `box_2d` dan prompt ekstraksi label + bounding box.
   * Konvensi skala `0–1000` di `Spatial_understanding_3d.ipynb` untuk proyeksi ke ukuran canvas kamera HP.

### 2. CrowdSense (Hybrid WebRTC Camera + Canvas HUD + Gemini Vision)

1. **Nama Proyek & Link URL:** `darknecrocities/GeminiHackathon-Crowdsense-` — [https://github.com/darknecrocities/GeminiHackathon-Crowdsense-](https://github.com/darknecrocities/GeminiHackathon-Crowdsense-)
2. **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, HTML5 Canvas, Webcam/MediaStream, Google Gemini API (`box_2d`), MediaPipe Tasks Vision (WASM), ByteTrack-lite + EMA Smoothing.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **90% untuk kelancaran AR HUD 2D di HP.** Menangani masalah terbesar Vision LLM di kamera HP: kotak bounding box yang "berkedip/jitter" antar-frame saat pengguna menggerakkan kamera menyapu kamar hotel.
4. **Copy-Paste Blueprint:**
   * Komponen `CameraFeed` & overlay HTML5 Canvas — capture frame kamera secara periodik tanpa membekukan preview video.
   * `TrackingService` — algoritma **Greedy IoU Matching** + **Exponential Moving Average (EMA) smoothing** ($\alpha = 0.3$) untuk meredam jitter bounding box di HUD secara halus.

### 3. React Three XR *(Opsional — Jika Membutuhkan 3D WebAR)*

1. **Nama Proyek & Link URL:** `pmndrs/xr` — [https://github.com/pmndrs/xr](https://github.com/pmndrs/xr) (Lisensi: MIT)
2. **Tech Stack:** `@react-three/fiber`, `@react-three/xr`, Three.js, TypeScript, `iwer/devui` emulator.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **75% (khusus Android Chrome).** Standar emas WebXR di ekosistem React, dilengkapi emulator `iwer/devui` agar bisa diuji di desktop. **Catatan arsitektur:** Karena iOS Safari belum mendukung WebXR AR penuh, gunakan **WebRTC + HTML5 Canvas 2D Spatial HUD** sebagai jalur utama lintas-HP dan jadikan `@react-three/xr` sebagai progressive enhancement.
4. **Copy-Paste Blueprint:**
   * Pola `createXRStore()`, `<Canvas><XR store="{store}">`, dan hook `useXRHitTest` / `XRHitTest` dari `docs/getting-started/development-setup.md` dan core package.

---

## 2. [Multimodal Push-to-Talk Voice Agent]

### 1. AI Voice Agent (Next.js 16 + MediaRecorder + Edge TTS)

1. **Nama Proyek & Link URL:** `PankajKumardev/ai-voice-agent` — [https://github.com/PankajKumardev/ai-voice-agent](https://github.com/PankajKumardev/ai-voice-agent) (Lisensi: MIT)
2. **Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Web Audio API, `MediaRecorder` API, `edge-tts-universal`.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **88% untuk pipeline rekam suara mobile.** Sudah memecahkan problem nyata di lapangan seperti deteksi ambang suara, minimal ukuran chunk audio, dan filter transkrip noise/kosong sebelum menghabiskan kuota LLM.
4. **Copy-Paste Blueprint:**
   * `frontend/components/VoiceChat.tsx` — logika capture `MediaRecorder`, `SPEECH_THRESHOLD`, `MIN_SPEAKING_DURATION`, `MIN_AUDIO_SIZE`, dan sanitasi transkrip pendek/repetitif.

### 2. Lobe TTS (`@lobehub/tts`)

1. **Nama Proyek & Link URL:** `lobehub/lobe-tts` — [https://github.com/lobehub/lobe-tts](https://github.com/lobehub/lobe-tts) (Lisensi: MIT)
2. **Tech Stack:** TypeScript, ESM, React Hooks, `EdgeSpeechTTS` (Microsoft Edge Neural Voices gratis), `OpenAITTS`, komponen visualisasi audio.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **98% untuk TTS aman di Android & iOS Safari.** Di iOS Safari PWA, `window.speechSynthesis` kerap gagal atau membisu setelah asynchronous `fetch()`. `@lobehub/tts` menyediakan `EdgeSpeechTTS` yang bisa dijalankan di Next.js Route Handler (`/api/tts`) untuk mengembalikan audio stream MP3 standar (suara natural Bahasa Indonesia seperti `id-ID-GadisNeural` / `id-ID-ArdiNeural` maupun Inggris) yang diputar lewat elemen `<audio>` / Web Audio API secara andal.
4. **Copy-Paste Blueprint:**
   * `EdgeSpeechTTS` dari `@lobehub/tts` untuk server-side Route Handler fallback + React audio playback hooks & audio visualizer bawaannya.

### 3. Aide Voice Agent

1. **Nama Proyek & Link URL:** `David-Pjs/Aide` — [https://github.com/David-Pjs/Aide](https://github.com/David-Pjs/Aide)
2. **Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Vercel AI SDK, Web Speech API + `edge-tts`.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **85% sebagai referensi integrasi hybrid TTS + Vercel AI SDK.** Menunjukkan pola konkret menggabungkan Vercel AI SDK dengan Web Speech API dan `edge-tts` dalam proyek Next.js App Router modern.
4. **Copy-Paste Blueprint:**
   * Pola routing respons teks dari Vercel AI SDK menuju synth engine hybrid (Web Speech API di Android Chrome + fallback `edge-tts` untuk iOS Safari).

---

## 3. [Multi-Provider AI SDK Router (Anti-SPOF)]

### 1. Official OpenRouter Provider for Vercel AI SDK

1. **Nama Proyek & Link URL:** `OpenRouterTeam/ai-sdk-provider` — [https://github.com/OpenRouterTeam/ai-sdk-provider](https://github.com/OpenRouterTeam/ai-sdk-provider)
2. **Tech Stack:** TypeScript, `@openrouter/ai-sdk-provider`, Vercel AI SDK (`ai`), Zod (`streamText`, `streamObject`).
3. **Tingkat Kecocokan & Alasan Memilihnya:** **100% wajib untuk jalur fallback.** Menyediakan akses satu API key ke 300+ model (termasuk Qwen-2.5-VL, Claude, GPT-4o, dan model embedding) dengan dukungan penuh `providerOptions.openrouter`, routing provider otomatis, serta tool streaming yang identik dengan antarmuka `@ai-sdk/google`.
4. **Copy-Paste Blueprint:**
   * Factory `createOpenRouter({ apiKey })` + konfigurasi `providerOptions.openrouter.provider` untuk menentukan urutan fallback internal di sisi OpenRouter sekaligus model Vision/Tool Calling cadangan.

### 2. AI Fallback (`remorses/ai-fallback`) & Multimodal Chain (`nakasyou/ai-fallback`)

1. **Nama Proyek & Link URL:**
   * `remorses/ai-fallback` — [https://github.com/remorses/ai-fallback](https://github.com/remorses/ai-fallback) (direkomendasikan luas di diskusi resmi `vercel/ai#2636` & `#9950`)
   * `nakasyou/ai-fallback` — [https://github.com/nakasyou/ai-fallback](https://github.com/nakasyou/ai-fallback) (Lisensi: MIT, via JSR `@ns/ai-fallback`)
2. **Tech Stack:** TypeScript, Vercel AI SDK (`ai`, `@ai-sdk/google`, `@openrouter/ai-sdk-provider`).
3. **Tingkat Kecocokan & Alasan Memilihnya:** **95% untuk arsitektur Anti-SPOF.** Vercel AI SDK secara bawaan belum menyediakan cross-provider fallback otomatis. `remorses/ai-fallback` unggul dengan `modelResetInterval` (otomatis mencoba kembali Gemini Primary setelah cooldown 60 detik), sementara `nakasyou/ai-fallback` menyediakan pola fallback lengkap lintas tipe model: Language, Embedding, dan Transcription.
4. **Copy-Paste Blueprint:**
   * Pola `createFallback({ models: [google('gemini-2.5-flash'), openrouter('qwen/qwen2.5-vl-72b-instruct')], onError, modelResetInterval: 60000 })` untuk chat/vision/tool-calling.
   * Pola `combineEmbeddings` & `combineTranscriptions` dari `nakasyou/ai-fallback` untuk mem-wrap model embedding `pgvector` dan STT agar tidak ada satu pun titik SPOF.

---

## 4. [No-Auth PIN Room Realtime PWA]

### 1. Planning Poker (6-Char Room Code + Zero-Auth + PWA)

1. **Nama Proyek & Link URL:** `kud/planning-poker` — [https://github.com/kud/planning-poker](https://github.com/kud/planning-poker) (Lisensi: MIT)
2. **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, PartyKit / PartyServer (`partysocket`), Tailwind CSS v4, Framer Motion 12, Base UI, PWA manifest.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **95% untuk UX No-Login Room Code.** Persis mencerminkan alur keluarga masuk lewat 6-digit PIN/kode ruangan, memilih nama/avatar tanpa akun, sinkronisasi instan antar-HP, serta penyimpanan identitas host di `localStorage`.
4. **Copy-Paste Blueprint:**
   * `src/app/page.tsx` & `src/app/room/[id]/` — alur pembuatan/join 6-karakter room code dan routing ruangan.
   * `party/index.ts` — logika authoritative room state & broadcast ke seluruh klien yang terhubung.
   * `public/manifest.json` & pola `localStorage` host capability secret (tanpa login/password).

### 2. Sumi (Self-Hosted Next.js App Router SSE Event Bus)

1. **Nama Proyek & Link URL:** `buildsense-ai/sumi` — [https://github.com/buildsense-ai/sumi](https://github.com/buildsense-ai/sumi)
2. **Tech Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4, Zustand, SSE Event Bus (`app/api/ui/events` & `app/api/ui/publish`) + self-hosted WebSocket.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **92% untuk syarat 1 Docker Container VPS.** Jika Anda tidak ingin men-deploy PartyKit terpisah di Cloudflare Workers, pola SSE Event Bus di Sumi memungkinkan Next.js standalone container langsung memancarkan patch UI real-time ke semua HP di ruangan yang sama (termasuk saat **AI Agent** mengeksekusi tool update checklist!).
4. **Copy-Paste Blueprint:**
   * `app/api/ui/events` — endpoint Server-Sent Events (SSE) tahan putus untuk subscribe perubahan state per `roomCode`.
   * `app/api/ui/publish` — internal publisher yang dipicu oleh mutation checklist maupun hasil tool-calling AI.

---

## 5. [Drizzle ORM + pgvector + Arize Phoenix Tracing]

### 1. Vercel AI SDK RAG Starter

1. **Nama Proyek & Link URL:** `vercel/ai-sdk-rag-starter` — [https://github.com/vercel/ai-sdk-rag-starter](https://github.com/vercel/ai-sdk-rag-starter)
2. **Tech Stack:** Next.js (App Router), TypeScript, Vercel AI SDK, Drizzle ORM, PostgreSQL + `pgvector`, Tailwind CSS, shadcn/ui.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **95% untuk Shared Vector Memory.** Dirancang persis untuk skenario "menyimpan dan mencari fakta lewat tool calling agent" (contoh: *"Simpan lokasi paspor di kantong depan tas biru"* → embedding tersimpan di `pgvector`, lalu bisa ditanyakan anggota keluarga lain).
4. **Copy-Paste Blueprint:**
   * `drizzle.config.ts` & `lib/db/migrate.ts` — setup migrasi Drizzle dengan ekstensi `vector`.
   * Skema tabel `embeddings` + fungsi similarity search (`cosineDistance`) dan tool `addResource` / `getInformation` untuk diadaptasi menjadi `saveItemLocation` dan `findItemLocation` (ditambah kolom `room_id`).

### 2. Arize Phoenix & OpenInference Vercel Instrumentation

1. **Nama Proyek & Link URL:**
   * `Arize-ai/phoenix` — [https://github.com/Arize-ai/phoenix](https://github.com/Arize-ai/phoenix)
   * `Arize-ai/openinference` (Next.js Vercel AI SDK Example) — [https://github.com/Arize-ai/openinference/tree/main/js/examples/next-openai-telemetry-app](https://github.com/Arize-ai/openinference/tree/main/js/examples/next-openai-telemetry-app) (Lisensi: Apache-2.0)
2. **Tech Stack:** `@arizeai/phoenix-otel`, `@arizeai/openinference-vercel`, `@arizeai/openinference-core`, `@opentelemetry/sdk-trace-base`, Next.js `instrumentation.ts`, Docker Compose (`arizephoenix/phoenix`).
3. **Tingkat Kecocokan & Alasan Memilihnya:** **100% resmi & production-ready.** Mendukung pemetaan otomatis span Vercel AI SDK (`ai.streamText`, `ai.toolCall`, `ai.embed`) ke format OpenInference di Phoenix, lengkap dengan `reparentOrphanedSpans` agar span Next.js tidak pecah dan `setSession` untuk mengelompokkan trace berdasarkan 6-digit Room Code keluarga.
4. **Copy-Paste Blueprint:**
   * `instrumentation.ts` dari `js/examples/next-openai-telemetry-app` — registrasi `OpenInferenceBatchSpanProcessor` / `OpenInferenceSimpleSpanProcessor` + `OTLPTraceExporter` mengarah ke `http://phoenix:6006/v1/traces`.
   * Opsi `reparentOrphanedSpans: true` dan `setSession(context.active(), { sessionId: roomCode })` dari `js/packages/openinference-vercel/src/OpenInferenceSpanProcessor.ts`.
   * Parameter `experimental_telemetry: { isEnabled: true, metadata: { roomCode } }` pada setiap panggilan `streamText` / `generateObject`.

---

## 6. [Assets & Proactive Bot]

### 1. LobeHub Fluent Emoji & Microsoft Fluent UI Emoji

1. **Nama Proyek & Link URL:**
   * `lobehub/fluent-emoji` — [https://github.com/lobehub/fluent-emoji](https://github.com/lobehub/fluent-emoji) (Lisensi: MIT)
   * `microsoft/fluentui-emoji` — [https://github.com/microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) (Lisensi: MIT)
2. **Tech Stack:** React 19, Next.js (`transpilePackages`), TypeScript, ESM, on-demand CDN asset loading.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **100% plug-and-play.** Anda tidak perlu membundel ribuan PNG/WebP 3D ke dalam PWA. Cukup instruksikan LLM melalui Zod schema untuk memilih 1 karakter emoji Unicode relevan (misal `"🔌"`, `"🛂"`, `"🧸"`), lalu `@lobehub/fluent-emoji` merendernya langsung sebagai **Microsoft Fluent 3D Emoji** via CDN secara on-demand.
4. **Copy-Paste Blueprint:**
   * `pnpm add @lobehub/fluent-emoji` + tambah `transpilePackages: ['@lobehub/fluent-emoji']` di `next.config.ts`.
   * Komponen `<FluentEmoji emoji="{item.emoji}" size="{48}" type="3d"/>` dan helper `getFluentEmojiCDN(char, { type: '3d' })` / `getEmojiByCharacter()`.

### 2. Feed2040 (Next.js Cron Worker + Lock + Telegram Bot) & grammY

1. **Nama Proyek & Link URL:**
   * `0xhav0c/Feed2040` — [https://github.com/0xhav0c/Feed2040](https://github.com/0xhav0c/Feed2040) (Lisensi: MIT)
   * `grammyjs/grammY` — [https://github.com/grammyjs/grammY](https://github.com/grammyjs/grammY) (Lisensi: MIT)
2. **Tech Stack:** Next.js App Router, TypeScript, PostgreSQL (`pgvector/pgvector:pg16`), Telegraf / grammY (Telegram Bot API), Cron Worker + Distributed Lock, Docker Compose.
3. **Tingkat Kecocokan & Alasan Memilihnya:** **92% untuk Proactive Escalation ke Mi Band.** `Feed2040` membuktikan pola menjalankan **App Router + Cron Worker + Lock anti-duplikasi + Telegram Bot** dalam satu stack Next.js Docker. Notifikasi Telegram Group inilah yang diteruskan otomatis oleh aplikasi Zepp Life / Mi Fitness untuk menggetarkan Xiaomi Mi Band.
4. **Copy-Paste Blueprint:**
   * Arsitektur `Cron Worker` + mekanisme **task lock** + `Telegram Bot` linking flow (`/start <roomCode>` untuk mengikat Chat ID grup Telegram ke ruangan keluarga) dari `0xhav0c/Feed2040`.
   * Untuk menghindari container Redis tambahan (sesuai target 1 container app + Postgres + Phoenix), ganti Redis lock dengan **PostgreSQL Advisory Lock** (`SELECT pg_try_advisory_lock(...)`) atau tabel `scheduled_alerts` dengan `UNIQUE(room_id, alert_window)` dan kirim pesan via `grammY` (`bot.api.sendMessage`).

---

## Peta Integrasi Singkat (Stitching Plan) ke 1 VPS Docker

Susunan ini menghemat waktu setup menjadi **6 fase linear** untuk menghasilkan 1 `docker-compose.yml` berisi tepat 3 service (`app`, `postgres-pgvector`, `phoenix`):

| Fase | Sumber Repo | Tugas Integrasi Konkret |
| --- | --- | --- |
| **1. Base Container & PWA Shell** | `bentwnghk/speakAI` + `vercel/ai-chatbot` | Gunakan `Dockerfile` (multi-stage `output: 'standalone'`) dan setup **Serwist PWA** dari `speakAI`. Buat `docker-compose.yml` berisi 3 container: `app` (Next.js), `db` (`pgvector/pgvector:pg16`), dan `phoenix` (`arizephoenix/phoenix:latest`). |
| **2. Database & Shared Vector Memory** | `vercel/ai-sdk-rag-starter` | Pasang Drizzle ORM + skema 4 tabel: `rooms` (6-digit PIN + `telegram_chat_id` + `checkout_time`), `items` (`emoji`, `status`, `assignee`, `updated_at`), `spatial_memories` (`content`, `embedding vector(768)`), dan `escalation_locks` (idempotency key). |
| **3. AI Gateway Anti-SPOF + Tracing** | `OpenRouterTeam/ai-sdk-provider` + `remorses/ai-fallback` + `Arize-ai/openinference` | Buat `src/lib/ai/gateway.ts` yang membungkus `@ai-sdk/google` (`gemini-2.5-flash`) sebagai primary dan `@openrouter/ai-sdk-provider` (`qwen/qwen2.5-vl-72b-instruct` / `gpt-4o`) sebagai fallback otomatis. Daftarkan `OpenInferenceBatchSpanProcessor` di `src/instrumentation.ts` menuju `http://phoenix:6006/v1/traces`. |
| **4. No-Auth PIN Room & Tactile UI** | `kud/planning-poker` + `buildsense-ai/sumi` + `lobehub/fluent-emoji` | Port alur join 6-digit kode ruangan (`/room/[code]`) tanpa login. Pasang SSE Event Bus (`app/api/rooms/[code]/events/route.ts`) terinspirasi dari `sumi` agar semua HP tersinkronisasi instan dalam 1 container. Bangun tombol thumb-zone chunky dengan `<FluentEmoji type="3d"/>` + wrapper `navigator.vibrate(30)`. |
| **5. Walkie-Talkie & WebAR Room Sweep** | `PankajKumardev/ai-voice-agent` + `lobehub/lobe-tts` + `google-gemini/starter-applets` + `GeminiHackathon-Crowdsense-` | **Voice:** Ambil tombol `MediaRecorder` dari `ai-voice-agent` → kirim ke `/api/agent/voice` (Vercel AI SDK multi-tool calling + Zod untuk bulk update item & query `pgvector`) → balas suara via Web Speech API + fallback `/api/tts` (`EdgeSpeechTTS` dari `@lobehub/tts` untuk iOS Safari).<br><br>**Vision AR:** Pasang `CameraFeed` + HTML5 Canvas overlay + EMA smoothing dari `Crowdsense` + parser koordinat `box_2d` dari `starter-applets` → tampilkan bounding box berkedip + tombol konfirmasi Human-in-the-Loop sebelum mencentang item. |
| **6. Proactive Telegram Escalation** | `0xhav0c/Feed2040` + `grammyjs/grammY` | Jalankan cron internal ringan (`node-cron` di `instrumentation.ts` saat `NEXT_RUNTIME === 'nodejs'`) tiap 5 menit yang mengakuisisi PostgreSQL advisory lock, mengecek kamar mendekati jam check-out dengan item belum beres + lookup konteks `pgvector`, lalu mengirim alert spesifik ke Grup Telegram via `grammY` untuk menggetarkan Mi Band. |
