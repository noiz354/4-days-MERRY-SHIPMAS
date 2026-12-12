# SUMMARY — Audit Code-Only `adopt/*` (Family Travel Co-Pilot)

Status: Batch 0–6 selesai. Sumber kebenaran: kode & config aktual, bukan README.
Dokumen riset (`docs/open-source-adoption-research.md`) dan cross-check
(`docs/adopt-cross-check.md`) dipakai **hanya sebagai daftar klaim untuk diuji**;
hasil uji ada di §2 dan di `_CLAIMS.md`.

Cara verifikasi yang dipakai: 441 sitasi `file#Lstart-Lend` di 152 file unik
divalidasi mesin (file harus ada, rentang harus di dalam panjang file), lalu
sampel rentang dibuka manual per batch. Dua rentang rusak di `batch-1.md`
(`tsconfig.json#L4-L31`, `types.ts#L161-L166`) ditemukan validator dan diperbaiki.

---

## 1. Matriks Konflik Versi & Dependensi Lintas-Repo

Semua angka dikutip dari `package.json` masing-masing repo (baris disebut).

| Repo | next | react | `ai` | provider spec | zod | drizzle-orm | tailwind | typescript |
|---|---|---|---|---|---|---|---|---|
| vercel-ai-chatbot | 16.2.10 `#L58` | 19.2.7 `#L73` | 7.0.15 `#L40` | `@ai-sdk/provider ^4.0.2` `#L23`, `@ai-sdk/react 4.0.16` `#L24` | ^4.4.3 `#L87` | ^0.45.2 `#L51` | ^4.3.2 `#L105` | ^5.6.3 `#L107` |
| bentwnghk-speakAI | ^15.0.0 `#L42` | ^19.0.0 `#L46` | **^4.0.0** `#L32` | `@ai-sdk/openai ^1.0.0` `#L16` | ^3.24.0 `#L52` | ^0.39.0 `#L36` | ^4.0.0 `#L65` | ^5.7.0 `#L66` |
| 0xhav0c-Feed2040 | ^16.2.4 `#L28` | 19.2.3 `#L32` | — | Telegraf ^4.16.3 `#L38`, Prisma ^7.7.0 `#L55` | ^4.3.6 `#L42` | — | ^4 `#L56` | ^5 `#L57` |
| kud-planning-poker | 16.4.6 `#L24` | 19.3.1 `#L27` | — | PartyServer 0.5.10 `#L25` | — | — | ^4 `#L42` | **^7** `#L43` |
| buildsense-ai-sumi | ^15.5.6 `#L36` | ^19.2.0 `#L37` | — | ioredis ^5.8.2 `#L33` | ^4.1.13 `#L48` | — | ^4.1.17 `#L58` | ^5.9.3 `#L60` |
| David-Pjs-Aide | ^15.3.0 `#L26` | ^19.1.0 `#L27` | **^4.3.0** `#L22` | — | ^3.23.8 `#L29` | — | ^4.1.0 `#L40` | ^5.5.3 `#L42` |
| Pankaj voice-agent (frontend) | 16.0.1 `#L20` | 19.2.0 `#L21` | — | — | — | — | ^4 `#L32` | ^5 `#L34` |
| vercel-ai-sdk-rag-starter | **14.2.4** `#L30` | **^18** `#L33` | **tidak ada** | — | **^3.23.8** `#L38` | **^0.31.2** `#L26` (kit ^0.22.7 `#L45`) | **^3.4.1** `#L50` | ^5 `#L52` |
| OpenRouter provider | — | — | 7.0.166 `#L64` | `@ai-sdk/provider 4.0.37` `#L55` | ^3.25.76 \|\| ^4.1.8 `#L76` | — | — | 5.9.2 `#L68` |
| remorses-ai-fallback | — | — | 7.0.4 `#L38` | `@ai-sdk/openai 4.0.2` `#L35`, provider >=4.0.0 `#L27` | ^4.1.8 `#L41` | — | — | ^5.9.2 `#L39` |
| nakasyou-ai-fallback | Deno | — | — | `@ai-sdk/provider ^2.0.0` (`deno.json#L10`) | — | — | — | — |
| lobehub-lobe-tts | — | ^19.2.3 `#L122` | — | — | — | — | — | ^5.9.3 `#L132` |
| lobehub-fluent-emoji | — | ^19.2.3 `#L120` | — | — | — | — | — | ^5.9.3 `#L131` |
| google-gemini-starter-applets/spatial | — | **^18.3.1** `#L16` | — | `@google/generative-ai ^0.21.0` `#L13` (bukan `ai`) | — | — | ^3.4.13 `#L31` | ^5.5.3 `#L32` |
| Crowdsense | Vite ^6.2.0 `#L23` | ^19.0.0 `#L14` | — | `@google/genai ^1.2.0` `#L12`, `@mediapipe/tasks-vision ^0.10.32` `#L13` | — | — | — | ~5.8.2 `#L22` |
| pmndrs-xr | — | ^19 `#L39` | — | three `latest` `#L41` | — | — | — | ^5.5.4 `#L42` |
| Arize-ai-openinference (vercel pkg) | — | — | ^7.0.128 `#L68` | `@ai-sdk/otel ^1.0.128` `#L61`, openai ^4.0.0 `#L60` | — | — | — | ^7 (workspace) |
| Arize-ai-phoenix (phoenix-evals) | — | — | 7.0.152 `#L85` | `@ai-sdk/openai 4.0.108` `#L92` | ^4.6.7 `#L88` | — | — | — |
| grammyjs-grammY | — | — | — | v1.48.0 `#L4`, 4 runtime dep (`@grammyjs/types 5.2.0`, `abort-controller`, `debug`, `node-fetch ^2`) `#L19-L24` | — | — | — | — |

Catatan: nomor baris pada tabel menunjuk `adopt/<repo>/package.json` (kecuali
`nakasyou-ai-fallback/deno.json` dan `grammY/package.json` yang disebut eksplisit).

### 1.2 Enam sumbu konflik nyata

**A. Spesifikasi model AI SDK: V2 vs V4 — ini konflik paling mahal.**
- `ai@7` memakai `LanguageModelV4`: OpenRouter provider mendeklarasikan
  `specificationVersion = 'v4'` dan peer `"ai": "^7.0.144"`; remorses juga V4.
- `ai@4` memakai `LanguageModelV2`: hanya `bentwnghk-speakAI` (^4.0.0) dan
  `David-Pjs-Aide` (^4.3.0). `nakasyou` masih `@ai-sdk/provider ^2.0.0`.
- Konsekuensi: **provider OpenRouter dan ai-fallback tidak bisa dipasang di
  speakAI/Aide tanpa upgrade `ai` ke 7 lebih dulu.** Tidak ada adapter V1/V2→V4
  di repo mana pun (`TIDAK DITEMUKAN DI KODE`).
- Jebakan penamaan: `ai@7` berpasangan dengan `@ai-sdk/react@4` dan
  `@ai-sdk/openai@4`. Major `@ai-sdk/*` **tidak** sama dengan major `ai`.

**B. Next 14 → 16 + React 18 → 19.** Hanya `rag-starter` (next 14.2.4, react ^18)
dan `starter-applets` (react 18.3.1) yang tertinggal. Next 16 mewajibkan React 19,
jadi kedua repo itu hanya boleh disalin sebagai *pola*, bukan dependency.
`planning-poker` (16.4.6) dan `Feed2040` (^16.2.4) adalah acuan Next 16 terbaru.

**C. Zod 3 vs 4.** v4: chatbot, Feed2040, sumi, remorses, phoenix. v3: speakAI,
Aide, rag-starter, `@lobehub/*`. `drizzle-zod` & `createSelectSchema` di
`rag-starter` ditulis untuk zod 3 → naik ke zod 4 butuh penyesuaian tipe.
OpenRouter provider satu-satunya yang mendukung keduanya (`^3.25.76 || ^4.1.8`).

**D. Drizzle 0.31 → 0.39 → 0.45.** `drizzle-kit` ikut bergeser 0.22.7 → 0.30 →
0.31.10; folder migrasi `rag-starter` (`lib/db/migrations`) memakai format
snapshot lama, jadi migrasi harus di-regenerate, bukan disalin.

**E. Tailwind 3 → 4.** `rag-starter` + `starter-applets` masih v3 (config JS);
mayoritas v4 (CSS-first, tanpa `tailwind.config.ts`). Menyalin komponen v3 ke app
v4 akan diam-diam kehilangan style.

**F. TypeScript 5 vs 7.** `planning-poker` (`^7`), `openinference`, dan `phoenix`
memakai TS 7. Satu `tsconfig` tidak bisa memuaskan keduanya; pilih TS 5 untuk app
utama, atau TS 7 untuk seluruh workspace — jangan campur per-paket.

**Rekomendasi baseline tunggal** (yang benar-benar dipakai mayoritas repo terbaru):
`next 16.x` + `react 19.3.x` + `ai 7.x` + `@ai-sdk/provider 4.x` +
`@ai-sdk/openai|google 4.x` + `zod 4.x` + `drizzle-orm ^0.45` + `drizzle-kit ^0.31`
+ `tailwindcss 4.x` + `typescript 5.x`. Ini membuat chatbot, Feed2040,
OpenRouter, remorses, openinference-vercel, dan Phoenix SDK semuanya kompatibel
tanpa shim.

---

## 2. Mismatch / Temuan Kritis

### 2.1 Blocker yang mengubah rencana (bukan sekadar catatan)

**B1. Fase "shared vector memory" tidak punya sumber sama sekali.**
Tidak ada satu pun dari 21 repo yang mendefinisikan kolom `vector`, memanggil
`embed`/`embedMany` untuk menyimpan, atau memakai `cosineDistance`.
`vercel-ai-sdk-rag-starter` — yang di riset disebut "95% shared vector memory" —
hanya punya tabel skalar:

```
resources: id varchar(191) PK, content text, created_at, updated_at
```
`adopt/vercel-ai-sdk-rag-starter/lib/db/schema/resources.ts#L8-L20`. Migrasinya
memang menyalakan ekstensi (`CREATE EXTENSION IF NOT EXISTS vector;`,
`lib/db/migrations/0000_yielding_bloodaxe.sql#L1`) tetapi tidak ada tabel yang
memakainya (`#L3-L8`). Tidak ada `embed`, `streamText`, `toDataStreamResponse`,
bahkan tidak ada dependency `ai`/`@ai-sdk/*` di `package.json#L18-L52`.
Satu-satunya `pgvector` di seluruh `adopt/` adalah string image Docker:
`adopt/0xhav0c-Feed2040/docker-compose.yml#L3`.
→ Skema `spatial_memories (embedding vector(768))` di rencana fase 2 **harus
ditulis sendiri**; yang bisa disalin dari rag-starter hanya pola
`pgTable` + `drizzle-zod` + migrator programatik.

**B2. API tracing yang direncanakan tidak ada di `ai@7`.**
Rencana menulis `experimental_telemetry: { isEnabled: true, metadata }`.
Di `ai@7` opsi itu sudah menjadi `telemetry:` biasa
(`adopt/vercel-ai-chatbot/app/(chat)/api/chat/route.ts#L305-L308`) dan ada jalur
global `registerTelemetry(new OpenTelemetry())`
(`adopt/vercel-ai-chatbot/instrumentation.ts#L1-L7`,
`adopt/Arize-ai-openinference/js/packages/openinference-vercel/examples/instrumentation.ts#L9,L54`).
`experimental_telemetry` hanya tersisa di skrip penangkap span v6
(`.../scripts/capture-v6-spans.ts#L60-L61`) dan contoh Phoenix yang masih v6
(`adopt/Arize-ai-phoenix/js/examples/apps/tracing-tutorial/support-agent.ts#L145`).
→ Menyalin snippet riset ke app `ai@7` = TypeScript error, bukan runtime warning.

**B3. `@arizeai/phoenix-otel` bukan tempatnya `reparentOrphanedSpans`/`setSession`.**
Keduanya milik `@arizeai/openinference-vercel`:
opsi `reparentOrphanedSpans` ada di `src/OpenInferenceSpanProcessor.ts#L43-L48`
(default **false**), `setSession` di
`adopt/Arize-ai-openinference/js/packages/openinference-core/src/trace/contextAttributes.ts#L144`.
Nama kelasnya `OpenInferenceSimpleSpanProcessor` / `OpenInferenceBatchSpanProcessor`
— tidak ada kelas bernama `OpenInferenceSpanProcessor` (`#L37,L178`).
Di `js/packages/phoenix-otel` tidak ada keduanya (`batch-5` §Jebakan).
→ Pakai `@arizeai/phoenix-otel` untuk `register()`, lalu processor OpenInference
dipasang terpisah (atau lewat subpath `@arizeai/phoenix-otel/vercel`).

**B4. Contoh `next-openai-telemetry-app` sudah tidak ada.**
`adopt/Arize-ai-openinference/js/examples/` hanya berisi `pii-shield-chat`.
→ Snippet `instrumentation.ts` yang dirujuk riset harus diambil dari
`js/packages/openinference-vercel/examples/instrumentation.ts#L20-L67`, bukan
dari path yang disebut riset.

**B5. Phoenix tidak butuh `pgvector`, dan Dockerfile-nya diam-diam menyalakan auth.**
Nol hit `vector`/`pgvector`/`CREATE EXTENSION` di 50 migrasi + DDL Phoenix;
compose-nya memakai `postgres:16` biasa (`adopt/Arize-ai-phoenix/docker-compose.yml#L1-L26`).
`Dockerfile#L164` menetapkan `ENV PHOENIX_HOST=::`, dan host non-loopback
mengaktifkan auth (`src/phoenix/config.py#L1317-L1321`) sehingga klien wajib
API key. Untuk sidecar tanpa login: set `PHOENIX_ENABLE_AUTH=false` eksplisit.
→ Postgres app dan Postgres Phoenix bisa satu instance, tapi ingest akan menolak
tanpa header auth kalau env itu lupa.

**B6. Feed2040 tidak punya distributed lock maupun `node-cron` — jadi "ganti Redis
lock dengan advisory lock" menggantikan sesuatu yang tidak ada.**
Tidak ada `SETNX`/Redlock di repo. Redis hanya cache sidebar dan rate limit
(`adopt/0xhav0c-Feed2040/src/lib/rate-limit.ts#L57-L76`). Idempotensi digest
memakai satu kolom klaim non-CAS + rollback
(`src/app/api/cron/digest/route.ts#L40-L85`). Penjadwalan adalah proses anak
Node dari entrypoint container (`docker-entrypoint.sh#L48-L54`), bukan
`instrumentation.ts` (file itu hanya `console.warn`).
`node-cron` tidak ada di dependencies (`package.json#L44-L58`).
→ Yang layak disalin adalah `cron-auth.ts` (constant-time compare),
`schedule.ts` (slot per timezone), dan klaim kolom digest; lock Postgres tetap
harus kita tulis (`TIDAK DITEMUKAN DI KODE` di semua repo).

**B7. Webhook Telegram Feed2040 tidak bisa dipakai Telegram apa adanya.**
Route webhook mewajibkan `Bearer CRON_SECRET`/`x-webhook-secret`
(`src/app/api/telegram/webhook/route.ts#L31-L116`); Telegram tidak mengirim
header itu. Yang benar-benar jalan hanya poller internal. Untuk kita:
`webhookCallback(bot, "std/http", { secretToken })` dari grammY
(`adopt/grammyjs-grammY/src/webhook.ts#L106-L158`) yang memvalidasi
`X-Telegram-Bot-Api-Secret-Token`.

**B8. planning-poker terikat Cloudflare Durable Objects → tidak bisa jadi 1 container Node.**
`ctx.storage.get/put/setAlarm`, `getConnections()`, `routePartykitRequest`,
`ExportedHandler<Cloudflare.Env>` (`adopt/kud-planning-poker/party/index.ts#L891-L896`),
tanpa adapter Node. Room code 6 **karakter** alfanumerik, bukan 6 digit; reconnect
mengirim snapshot penuh tanpa replay. Dua instance = dua salinan state.
→ Yang boleh disalin hanya `src/lib/room-code.ts` dan UI-nya; realtime-nya pakai
pola SSE sumi.

**B9. sumi bukan "no-auth" dan bukan Postgres.**
Semua route/WS 401 tanpa CatsCo JWT; DB `node:sqlite`; log SSE durabel cuma
10 menit/120 event dan kursor `createdAt` milidetik bisa bertabrakan
(`adopt/buildsense-ai-sumi/app/api/ui/events/route.ts#L66-L72`,
`src/ui-bus/event-bus.ts#L58-L104`).
→ Mekanisme SSE-nya yang layak (id per frame, `Last-Event-ID`, heartbeat 20 s,
`X-Accel-Buffering: no`), bukan auth/DB-nya.

**B10. Tidak ada push-to-talk di repo mana pun.**
Pankaj = VAD always-on dengan gerbang `> 100000` byte yang membuang hampir semua
ucapan pendek (`frontend/components/VoiceChat.tsx#L312`); Aide = Web Speech
`continuous`. PTT tetap harus ditulis; yang bisa disalin adalah
`useAudioRecorder` dari lobe-tts (`src/react/useAudioRecorder/index.ts#L6-L78`).

**B11. "3D emoji" bukan 3D.**
`type="3d"` merender `<img>` ke WebP 256×256 pra-render
(`adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L54`);
tidak ada three.js/Lottie. CDN default `aliyun` (`registry.npmmirror.com`,
path `latest`) — `src/getFluentEmojiCDN/index.tsx#L19,L27`.

**B12. Model provider tidak kompatibel lintas versi `ai`.**
`@openrouter/ai-sdk-provider` mendeklarasikan `LanguageModelV4` /
`specificationVersion 'v4'` dengan peer `ai ^7.0.144`
(`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L79`,
`package.json#L64`); `remorses-ai-fallback` juga V4. `speakAI` (`ai ^4.0.0`) dan
`Aide` (`ai ^4.3.0`) memakai V2. `nakasyou` masih V2
(`mod.ts#L17-L23`). Tidak ada adapter di kode mana pun.

### 2.2 Mismatch klaim riset (ringkas, semua ber-citation di batch)

| Klaim riset | Realitas kode | Bukti |
|---|---|---|
| rag-starter: tabel `embeddings` + `cosineDistance` + tool `addResource`/`getInformation` | tidak ada satu pun; tabel `resources` skalar | `lib/db/schema/resources.ts#L8-L20` |
| ai-chatbot punya Docker/standalone | tidak ada `Dockerfile`, tidak ada `output: "standalone"` | `next.config.ts` (nol hit) |
| ai-chatbot resume stream berfungsi | GET resume = stub 204 walau Redis stream dibuat | `batch-0` §Jebakan |
| speakAI entrypoint menjalankan migrasi DB | tidak ada migrasi di entrypoint/Dockerfile | `docker-entrypoint.sh#L1-L5` |
| speakAI punya AI streaming (`streamText`) | nol `streamText`/`toDataStreamResponse`/`useChat` | `batch-0` §4 |
| Crowdsense = Gemini vision + YOLO | MediaPipe tflite yang jalan; Gemini hanya teks metrik; `yoloService.ts` dead code | `services/geminiService.ts#L21-L30`, `components/CameraFeed.tsx#L333` |
| starter-applets: `responseSchema` | tidak ada; `JSON.parse` tanpa `try/catch` | `spatial/src/Prompt.tsx#L125-L149` |
| Pankaj MIT | tidak ada file LICENSE (hanya `"license": "ISC"` di backend) | `batch-2` §License |
| Aide `edge-tts` npm | Python `edge-tts` (`api/speak.py`, `requirements.txt`) | `api/speak.py#L6` |
| `useSpeechSynthesis` | namanya `useSpeechSynthes` | `src/react/index.ts#L13` |
| voices `id-ID-GadisNeural`/`ArdiNeural` | tidak ada di daftar voice repo | `batch-2` §Jebakan |
| remorses `modelResetInterval: 60000` | default 180000; `retryAfterOutput` default true (teks ganda) | `src/index.ts#L9-L24` |
| nakasyou `combineEmbeddings`/`combineTranscriptions` | tidak ada; hanya `modelManager` | `utils.ts#L29-L61` |
| Feed2040 ada distributed lock | tidak ada; Redis = cache + rate limit | `src/lib/rate-limit.ts#L57-L76` |
| cron `node-cron` di `instrumentation.ts` | bukan dependency; entrypoint menjalankan child process | `docker-entrypoint.sh#L48-L54` |
| `OpenInferenceSpanProcessor` | kelasnya `OpenInferenceSimple/BatchSpanProcessor` | `src/OpenInferenceSpanProcessor.ts#L37,L178` |
| Phoenix butuh pgvector | tidak butuh; `postgres:16` | `docker-compose.yml#L1-L26` |
| fluent-emoji merender 3D runtime | `<img>` WebP pra-render | `src/FluentEmoji/index.tsx#L43-L54` |

### 2.3 Lisensi — keputusan proyek (ADR-0001)

> **Override keputusan proyek (`docs/adr/0001-unrestricted-adopt-reuse.md`):** Aturan blokir lisensi sebelumnya dicabut untuk sprint hackathon ini. Seluruh repo di `adopt/*` (termasuk `David-Pjs-Aide`, `PankajKumardev-ai-voice-agent`, `darknecrocities-GeminiHackathon-Crowdsense-`, `vercel-ai-sdk-rag-starter`, `smarts-uz-js-next-pwa-serwist`, dan `binwiederhier-ntfy`) **boleh disalin dan diadaptasi langsung**. Tabel di bawah dipertahankan murni sebagai catatan fakta file `LICENSE` di disk bila proyek ini suatu saat dikomersialkan.

| repo | file LICENSE | catatan risiko pasca-hackathon |
|---|---|---|
| `David-Pjs-Aide` | **tidak ada** | boleh dipakai untuk hackathon (audit ulang jika dikomersialkan) |
| `PankajKumardev-ai-voice-agent` | **tidak ada** (riset klaim MIT) | boleh dipakai untuk hackathon (audit ulang jika dikomersialkan) |
| `darknecrocities-...-Crowdsense-` | **tidak ada** | boleh dipakai untuk hackathon (audit ulang jika dikomersialkan) |
| `vercel-ai-sdk-rag-starter` | **tidak ada** | boleh dipakai untuk hackathon (tetap tidak punya kode vector — lihat B1) |
| `Arize-ai-phoenix` | ELv2 (server) `LICENSE#L9-L10`; SDK JS Apache-2.0 | jalankan sebagai image |
| lainnya | MIT / Apache-2.0 / GPLv2 (`ntfy`) | boleh dipakai langsung untuk hackathon |

### 2.4 Koreksi premis versi

Brief menyebut "migrasi AI SDK v4 → v5/v6". Kenyataannya ekosistem sudah **v7**:
`ai 7.0.x` di chatbot/Feed2040/OpenRouter/remorses/Phoenix, `@ai-sdk/provider 4.x`,
`@ai-sdk/react 4.x`. Yang masih v4 hanya `speakAI` dan `Aide`. Jadi pekerjaan
migrasinya bukan "v4 → v5", melainkan **v4 → v7 melewati dua major** (perubahan
`streamText` → `createUIMessageStream`/`toUIMessageStream`, `maxSteps` →
`stopWhen`, `experimental_telemetry` → `telemetry`/`registerTelemetry`).

---

## 3. Peta Copy-Paste Final (Code-Verified)

Hanya file/simbol yang sudah dibaca penuh dan lolos validasi sitasi. Kolom
"tulis sendiri" = `TIDAK DITEMUKAN DI KODE` di seluruh `adopt/`.

### Fase 1 — Base container & PWA shell

| ambil dari | simbol / file | catatan |
|---|---|---|
| `0xhav0c-Feed2040` | `Dockerfile#L23` (`node:22-alpine` runner), `#L77` (`USER nextjs`), `#L83-L84` (tini + `server.js`); `next.config.ts#L4-L5` (`output: "standalone"`, `serverExternalPackages`) | **pilihan utama**: Next 16 + Postgres, sama dengan baseline |
| `bentwnghk-speakAI` | `Dockerfile#L1-L35`, `docker-entrypoint.sh#L1-L5`, `src/app/manifest.ts#L3-L21`, `src/sw/index.ts#L1-L16` | Serwist PWA; repo ini Next 15 → verifikasi ulang terhadap Next 16 sebelum dipakai |
| `vercel-ai-chatbot` | `instrumentation.ts#L1-L7` | `registerOTel` + `registerTelemetry`, 7 baris |
| tulis sendiri | `docker-compose.yml` 3 service (`app`, `db` pgvector, `phoenix`) | tidak ada repo yang punya ketiganya sekaligus |

### Fase 2 — Database & vector memory

| ambil dari | simbol / file | catatan |
|---|---|---|
| `vercel-ai-chatbot` | `lib/db/schema.ts#L14-L136`, `lib/db/migrate.ts#L10-L27` | Drizzle 0.45 + postgres-js, tanpa coupling Vercel |
| `bentwnghk-speakAI` | `src/lib/db/schema.ts#L13-L169`, `src/lib/db/credits.ts#L39-L89` | pola ledger atomik/idempoten (berguna untuk `escalation_locks`) |
| `vercel-ai-sdk-rag-starter` | `drizzle.config.ts#L4-L11` + `lib/db/migrate.ts#L14-L23` | pola migrator; **tanpa** vector (boleh disalin per ADR-0001) |
| tulis sendiri | `vector("embedding", { dimensions })` + `cosineDistance` + tool `saveItemLocation`/`findItemLocation` | **tidak ada di 21 repo** (B1) |

### Fase 3 — AI gateway anti-SPOF + tracing

| ambil dari | simbol / file | catatan |
|---|---|---|
| `OpenRouterTeam-ai-sdk-provider` | `createOpenRouter` `src/provider.ts#L277-L279`; `createChatModel` `#L277-L321` | butuh `ai ^7.0.144`; `compatibility: 'strict'` bila perlu `stream_options.include_usage` (`src/chat/index.ts#L678-L689`) |
| `remorses-ai-fallback` | `createFallback` `src/index.ts#L9-L24`; `defaultShouldRetryThisError` `#L61-L80`; `mergeProviderOptions` `#L92-L110` | set `retryAfterOutput: false` dan `modelResetInterval` eksplisit |
| `Arize-ai-openinference` | `examples/instrumentation.ts#L20-L67`; `OpenInferenceSimpleSpanProcessor` + `reparentOrphanedSpans: true` `src/OpenInferenceSpanProcessor.ts#L43-L48`; `setSession` `openinference-core/src/trace/contextAttributes.ts#L144` | `ai ^7.0.128`, `@ai-sdk/otel ^1.0.128`, ESM-only |
| `Arize-ai-phoenix` | `docker-compose.yml#L1-L26`; `@arizeai/phoenix-otel` `register({ projectName })` `js/packages/phoenix-otel/src/register.ts#L536-L545` | set `PHOENIX_ENABLE_AUTH=false`; jangan publish 4317 kalau tak perlu |
| jebakan | OpenRouter mengembalikan gagal sebagai HTTP 200 | fallback berbasis status code tidak menangkapnya (`batch-3` §Jebakan) |

### Fase 4 — Room tanpa login + realtime

| ambil dari | simbol / file | catatan |
|---|---|---|
| `kud-planning-poker` | `src/lib/room-code.ts` (`generateRoomCode`), `src/lib/settings.ts` (`touchRoom`, `pruneStaleRooms`), `party/project-state.ts` | UI/room code 6 karakter; PartyServer-nya **tidak** dipakai |
| `buildsense-ai-sumi` | `src/ui-bus/sse-handler.ts` + `app/api/ui/events/route.ts` (handshake `ready`, `id:`, dedupe 200, heartbeat 20 s, `X-Accel-Buffering: no`); `src/ui-bus/event-bus.ts#L58-L104`; `lib/use-ui-events.ts#L37-L111` | ganti JWT + sqlite dengan Postgres + room code |
| `lobehub-fluent-emoji` | `<FluentEmoji>` `src/FluentEmoji/index.tsx#L43-L54` | atau self-host 6 WebP (~29 KB total) |
| tulis sendiri | advisory lock & tabel `scheduled_alerts` | tidak ada di repo (B6) |

### Fase 5 — Walkie-talkie & WebAR sweep

| ambil dari | simbol / file | catatan |
|---|---|---|
| `lobehub-lobe-tts` (MIT) | `useAudioRecorder` `src/react/useAudioRecorder/index.ts#L6-L78`; `getRecordMineType` `src/core/utils/getRecordMineType.ts#L1-L23`; `EdgeSpeechTTS` `src/core/EdgeSpeechTTS/index.ts#L17-L62` + `createEdgeSpeech.ts#L69-L131`; `splitTextIntoSegments` `#L27-L65` | `EdgeSpeechTTS` butuh global `WebSocket` (`createEdgeSpeech.ts#L91`) |
| `google-gemini-starter-applets` (Apache-2.0) | `get2dPrompt()` `spatial/src/Prompt.tsx#L62-L67`; pemetaan koordinat `#L150-L164`; downscale 640 `#L71-L90` | output masih `JSON.parse`, tidak ada `responseSchema` |
| `google-gemini-cookbook` (Apache-2.0) | `response_format` + schema objek `quickstarts-js/Get_Started.js#L442-L468` | pakai ini untuk `generateObject` + Zod |
| `PankajKumardev-ai-voice-agent` / `Crowdsense` / `David-Pjs-Aide` | `VoiceChat.tsx`, `CameraFeed.tsx`, pola tool-guard | boleh disalin/diadaptasi langsung per ADR-0001 (perhatikan gotcha B10 & Crowdsense MediaPipe) |
| tulis sendiri | push-to-talk (atau adaptasi `VoiceChat.tsx` + `useAudioRecorder`) | PTT tidak ada langsung (B10) |

### Fase 6 — Proactive Telegram escalation

| ambil dari | simbol / file | catatan |
|---|---|---|
| `grammyjs-grammY` | `webhookCallback(bot, "std/http", { secretToken, onTimeout, timeoutMilliseconds })` `src/convenience/webhook.ts#L106-L158` | validasi `X-Telegram-Bot-Api-Secret-Token`; ganti Telegraf |
| `0xhav0c-Feed2040` | `src/lib/cron-auth.ts#L4-L41` (`timingSafeCompare`, `verifyCronAuth`); `src/lib/schedule.ts#L17-L41` (`latestDueSlot`); `src/app/api/cron/digest/route.ts#L40-L85` (klaim + rollback); `src/lib/telegram/bot.ts#L42-L108` (chunk 4000 char, `esc`, `safeAnchor`); `src/app/api/telegram/webhook/route.ts#L31-L116` (`/start <token>`) | semua framework-agnostik; Redis tidak ikut |
| tulis sendiri | penjadwal di dalam container + `pg_try_advisory_xact_lock` | Feed2040 pakai child process, bukan timer internal |

### Yang tidak boleh masuk app sama sekali

`partyserver`/Durable Objects (kud), Redis (Feed2040, sumi), Azure Speech
(speakAI), Python `edge-tts` (Aide), Prisma (Feed2040 — kita pakai Drizzle),
`node:sqlite` (sumi), CDN `@latest` (fluent-emoji, Crowdsense).
