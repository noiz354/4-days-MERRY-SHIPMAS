# Cross-Check `adopt/*` vs SPEC — Family Travel Co-Pilot

Diverifikasi 2026-12-11 dengan membaca isi repo (bukan hanya README): `package.json`, struktur direktori, file kunci, dan `LICENSE`.
**Jumlah repo aktual: 21, bukan 22.** Semua klaim di bawah punya path bukti.

---

## 1. Koreksi terhadap `docs/open-source-adoption-research.md`

| Klaim lama | Fakta terverifikasi | Dampak |
| --- | --- | --- |
| Semua repo berlisensi permisif (MIT/Apache) | **4 repo tanpa LICENSE sama sekali**: `David-Pjs-Aide`, `PankajKumardev-ai-voice-agent`, `darknecrocities-GeminiHackathon-Crowdsense-`, `vercel-ai-sdk-rag-starter`. `Arize-ai-phoenix` = **ELv2**, bukan Apache. | Kode 4 repo itu **tidak boleh disalin**. Phoenix boleh dijalankan sebagai container, tidak boleh di-fork. |
| `vercel-ai-sdk-rag-starter` 95% untuk vector memory | Migration hanya `CREATE EXTENSION vector` + tabel `resources(content text)`; **tidak ada kolom embedding, tidak ada cosine search**. | Skema pgvector harus ditulis sendiri (±50 baris). Repo ini hanya contoh struktur Drizzle, dan tanpa lisensi. |
| `openinference` punya contoh `js/examples/next-openai-telemetry-app` | Path itu **sudah tidak ada**; `js/examples/` hanya berisi `pii-shield-chat`. Package `openinference-vercel@3.3.8` masih ada. | Jangan ikuti instruksi copy dari dokumen lama. Jalur tracing terbaru ada di `vercel-ai-chatbot/instrumentation.ts`. |
| `Feed2040` = Next.js + Drizzle + PG advisory lock | Aktual: **Prisma** (`@prisma/client` 7.7), **Telegraf**, **ioredis** (`src/lib/redis.ts`). | Pola lock/cron bisa diambil, implementasinya harus diganti ke Postgres. |
| `kud-planning-poker` untuk 6-digit room + SSE | Room server-nya **PartyServer di Cloudflare Workers** (WebSocket), bukan SSE; kode room 6 karakter. | Ambil hanya UI/alur join; jangan bawa Workers sebagai dependency ke VPS Docker. |

---

## 2. Verdict per repo

Legenda: **AS-IS** = pakai langsung (install/container) tanpa menyalin kode · **PARTIAL** = salin pola/file tertentu · **SKIP** = tidak dipakai (lisensi/kebutuhan/duplikat).

| # | Repo | Lisensi | Verdict | Yang diambil (path bukti) | Estimasi |
| --- | --- | --- | --- | --- | --- |
| 1 | `bentwnghk-speakAI` | Apache-2.0 | **PARTIAL** | `Dockerfile`, `docker-entrypoint.sh` (gosu + migrasi saat start), `next.config.ts` (Serwist PWA), `drizzle.config.ts` | 2–3 j |
| 2 | `vercel-ai-chatbot` | Apache-2.0 | **PARTIAL** | `instrumentation.ts` → `@ai-sdk/otel` + `registerTelemetry`; pola `experimental_telemetry` | 2 j |
| 3 | `buildsense-ai-sumi` | MIT | **PARTIAL** | SSE bus dengan replay `Last-Event-ID`: `src/ui-bus/sse-handler.ts`, `lib/use-ui-events.ts`, `app/api/ui/events/route.ts`, `tests/sse-replay.test.ts` | 3–4 j |
| 4 | `0xhav0c-Feed2040` | MIT | **PARTIAL** | Auth cron (`src/lib/cron-auth.ts`), digest builder (`src/lib/telegram/digest-builder.ts`), alur link `/start <code>` (`src/lib/telegram/bot.ts`) | 3 j |
| 5 | `google-gemini-starter-applets` | Apache-2.0 | **PARTIAL** | `spatial/src/Prompt.tsx` — prompt + parsing `box_2d` skala 0–1000 (baris ~65, 152) | 1–2 j |
| 6 | `kud-planning-poker` | MIT | **PARTIAL** | UI/alur buat-join room code 6 karakter; **buang** PartyServer/Cloudflare | 2 j |
| 7 | `lobehub-lobe-tts` | MIT | **AS-IS** | `pnpm add @lobehub/tts`; `src/core/EdgeSpeechTTS` + contoh `api/edge-speech.ts` | 1–2 j |
| 8 | `lobehub-fluent-emoji` | MIT | **AS-IS** | `pnpm add @lobehub/fluent-emoji`; `<FluentEmoji type="3d">` / `getFluentEmojiCDN` | 0,5 j |
| 9 | `remorses-ai-fallback` | MIT | **AS-IS (opsional)** | `ai-fallback` v3 untuk AI SDK v7; hanya jika fallback OpenRouter dipakai | 1 j |
| 10 | `OpenRouterTeam-ai-sdk-provider` | Apache-2.0 | **AS-IS (opsional)** | `npm i @openrouter/ai-sdk-provider` (butuh key OpenRouter — **di luar 2 key SPEC**) | 1 j |
| 11 | `Arize-ai-phoenix` | **ELv2** | **AS-IS (container)** | `docker-compose.yml` port 6006; jalankan image, jangan fork | 0,5 j |
| 12 | `microsoft-fluentui-emoji` | MIT | **SKIP** | Duplikat aset dari #8 | – |
| 13 | `grammyjs-grammY` | MIT | **SKIP** | SPEC sudah cukup `fetch()` ke `api.telegram.org`; menambah dep tidak sepadan | – |
| 14 | `nakasyou-ai-fallback` | MIT | **SKIP** | Deno/JSR, duplikat #9 | – |
| 15 | `pmndrs-xr` | MIT | **SKIP** | WebXR tidak jalan di iOS Safari; SPEC memakai foto + canvas 2D | – |
| 16 | `google-gemini-cookbook` | Apache-2.0 | **SKIP** | Notebook referensi; konsep sudah tercakup #5 | – |
| 17 | `PankajKumardev-ai-voice-agent` | **NO LICENSE** | **SKIP (jangan salin)** | Konsep push-to-talk boleh; tulis ulang `MediaRecorder` sendiri (±60 baris, MDN) | 2 j |
| 18 | `darknecrocities-...-Crowdsense-` | **NO LICENSE** | **SKIP (jangan salin)** | Ide EMA/IoU tidak diperlukan: SPEC hanya analisis 1 foto, bukan AR live | – |
| 19 | `David-Pjs-Aide` | **NO LICENSE** | **SKIP** | Stack-nya Convex + DeepSeek, tidak cocok dengan arsitektur SPEC | – |
| 20 | `vercel-ai-sdk-rag-starter` | **NO LICENSE** | **SKIP (jangan salin)** | Klaim pgvector tidak terbukti; tulis skema sendiri | 1 j |
| 21 | `Arize-ai-openinference` | Apache-2.0 | **SKIP (sementara)** | Contoh Next yang diklaim sudah hilang; AI SDK v7 + `@ai-sdk/otel` lebih ringkas (#2) | – |

**Ringkas: 6 PARTIAL, 5 AS-IS (2 opsional), 10 SKIP.** Tidak ada satu repo pun yang bisa dipakai *as-is end-to-end* — SPEC sudah menyimpulkan ini.

---

## 3. Yang benar-benar perlu ditulis sendiri (tidak ada di repo mana pun)

1. **Skema pgvector + tool `save_memory`/`ask_memory`** — `memories(content, embedding vector(768))` + cosine distance; tidak ada repo berlisensi yang menyediakannya.
2. **Multi-tool agent loop** (`update_item_status`, `add_custom_item`, `save_memory`, `ask_memory`) — semua repo hanya single-purpose chat.
3. **Push-to-talk + Gemini native audio** — repo berlisensi hanya Whisper/Edge TTS; audio langsung ke Gemini tidak ada contohnya.
4. **One-card focus queue + state machine fase** — tidak ada di repo mana pun.
5. **Escalation lock di Postgres** — `UNIQUE(trip_id, alert_window)` atau `pg_try_advisory_lock`; Feed2040 memakai Redis.
6. **Jury Demo Mode seed** — murni milik proyek ini.

---

## 4. Rencana stitching minimal (revisi)

| Fase | Pakai | Hasil |
| --- | --- | --- |
| Fondasi | #1 speakAI (Docker/PWA/Drizzle) | 1 container Next.js standalone + PWA |
| Tracing | #2 ai-chatbot `instrumentation.ts` | Trace AI SDK v7 → Phoenix |
| Realtime | #3 sumi SSE handler + replay | Sync keluarga <500 ms, tahan reconnect |
| Escalation | #4 Feed2040 pola cron/auth/digest | Alert T-45/15/5 ke Telegram |
| Vision | #5 applets `Prompt.tsx` + image dari SPEC | Deteksi barang + confidence guardrail |
| Room join | #6 planning-poker UI saja | Kode 6 digit tanpa auth |
| Ikon & TTS | #8 fluent-emoji, #7 lobe-tts | Ikon 3D instan + TTS aman iOS |

---

## 5. Risiko / OPEN-QUESTION

- **OPEN-QUESTION (D1):** suara `id-ID-*` tidak ditemukan di source `@lobehub/tts`; daftar voice diambil dari endpoint Edge. Uji `id-ID-GadisNeural` saat runtime sebelum mengandalkannya di demo.
- **OPEN-QUESTION (D2):** `ai-fallback` v3 mensyaratkan AI SDK v7; pastikan versi `ai` di proyek sama sebelum memasang.
- **Lisensi:** 4 repo tanpa LICENSE tidak boleh disalin walau hanya "beberapa baris" — tulis ulang dari dokumentasi resmi.
- **ELv2 Phoenix:** aman dijalankan sebagai service internal; jangan mendistribusikan ulang image yang dimodifikasi.
