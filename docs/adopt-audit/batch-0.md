# Batch 0 — Base Skeleton (Code-Only Audit)

Repos: `adopt/vercel-ai-chatbot`, `adopt/bentwnghk-speakAI`.
Scope: integration surface (API routes, `lib/ai/**`, `lib/db/**`, `lib/artifacts/**`, stream client path, configs, Docker) for the first repo; all non-presentational code for the second.
No repo here has `.codegraph/`, so `rg` + full-file reads were used (allowed by `_BRIEF.md#L4`).
Every claim below cites `adopt/<repo>/<path>#L<start>-L<end>`.

---
## vercel-ai-chatbot

**License:** `adopt/vercel-ai-chatbot/LICENSE` — Apache-2.0 (`Copyright 2024 Vercel, Inc.` + `Licensed under the Apache License, Version 2.0`, LICENSE#L1-L3)

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| framework | `next`: `16.2.10` (exact pin) | `package.json#L58` |
| UI runtime | `react` / `react-dom`: `19.2.7` | `package.json#L73-L75` |
| AI SDK | `ai`: `7.0.15`; `@ai-sdk/react`: `4.0.16`; `@ai-sdk/provider`: `^4.0.2` | `package.json#L40`, `#L24`, `#L23` |
| tracing | `@ai-sdk/otel`: `^1.0.15`; `@vercel/otel`: `^1.12.0` | `package.json#L22`, `#L39` |
| DB | `drizzle-orm`: `^0.45.2`; `drizzle-kit`: `^0.31.10`; `postgres`: `^3.4.9` | `package.json#L51`, `#L101`, `#L63` |
| auth | `next-auth`: `5.0.0-beta.25` (Credentials, no OAuth provider) | `package.json#L59`; `app/(auth)/auth.ts#L58-L97` |
| queue/cache | `redis`: `^6.1.0`; `resumable-stream`: `^2.2.12` | `package.json#L76-L77` |
| Vercel-only deps | `botid` `^1.5.11`, `@vercel/blob` `^0.24.1`, `@vercel/functions` `^3.7.5` | `package.json#L42`, `#L37-L38` |
| validation | `zod`: `^4.4.3` | `package.json#L87` |
| scripts | `dev`=`next dev --turbo`; `build`=`tsx lib/db/migrate && next build`; `start`=`next start` | `package.json#L6-L8` |
| package manager | `pnpm@12.17.0` | `package.json#L113` |
| runtime pin (node) | `TIDAK DITEMUKAN DI KODE` (no `engines`, no Dockerfile) | `package.json#L1-L114` |
| Docker | `TIDAK ADA Dockerfile` / `docker-compose` (`ls Dockerfile* docker-compose*` → no such file) | directory listing of repo root |
| `output: "standalone"` | `TIDAK DITEMUKAN DI KODE` — `next.config.ts` has `cacheComponents: true`, `reactCompiler: true`, no `output` | `next.config.ts#L6-L52` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `package.json` | 114 | versions/scripts |
| `tsconfig.json` | 35 | `@/*` → `./*` |
| `next.config.ts` | 54 | botid wrapper, basePath for demo |
| `drizzle.config.ts` | 15 | out `./lib/db/migrations` |
| `instrumentation.ts` | 8 | OTel bootstrap |
| `instrumentation-client.ts` | 10 | botid client |
| `proxy.ts` | 51 | Next 16 middleware (`proxy`), guest redirect |
| `lib/db/schema.ts` | 136 | 7 tables |
| `lib/db/migrate.ts` | 33 | `drizzle-orm/postgres-js/migrator` |
| `lib/db/queries.ts` | 591 | all SQL |
| `lib/db/utils.ts` | 16 | bcrypt helpers |
| `lib/db/migrations/0000_initial.sql` | 67 | initial DDL |
| `lib/ai/providers.ts` | 33 | `gateway.languageModel` |
| `lib/ai/models.ts` | 229 | curated gateway models |
| `lib/ai/prompts.ts` | 131 | system prompt |
| `lib/ai/generate-title.ts` | 28 | `generateText` |
| `lib/ai/entitlements.ts` | 14 | 10 msg/hour |
| `lib/ai/tools/create-document.ts` | 89 | `tool()` + data parts |
| `lib/ai/tools/edit-document.ts` | 100 | replace-all edit |
| `lib/ai/tools/update-document.ts` | 77 | full rewrite |
| `lib/ai/tools/request-suggestions.ts` | 121 | `Output.array` stream |
| `lib/ai/tools/get-weather.ts` | 78 | Open-Meteo fetch |
| `lib/artifacts/server.ts` | 95 | document handler registry |
| `artifacts/{code,sheet,text}/server.ts` | 59/52/55 | per-kind generators |
| `artifacts/actions.ts` | 19 | server action |
| `app/(chat)/api/chat/route.ts` | 470 | core stream handler |
| `app/(chat)/api/chat/schema.ts` | 37 | request schema |
| `app/(chat)/api/chat/[id]/stream/route.ts` | 3 | 204 stub |
| `app/(chat)/api/{history,messages,models,suggestions,vote,document,files/upload}/route.ts` | 49/43/20/37/92/158/66 | all CRUD routes |
| `app/(auth)/auth.ts`, `auth.config.ts`, `actions.ts`, `api/auth/guest/route.ts`, `api/auth/[...nextauth]/route.ts` | 99/14/84/26/1 | auth surface |
| `app/(chat)/actions.ts`, `app/layout.tsx`, `app/(chat)/layout.tsx` | 58/86/53 | providers |
| `hooks/use-active-chat.tsx` | 311 | `useChat` + transport |
| `hooks/use-auto-resume.ts` | 50 | resume on refresh |
| `hooks/use-artifact.ts` | 89 | artifact SWR store |
| `components/chat/data-stream-provider.tsx` | 49 | data-part context |
| `components/chat/data-stream-handler.tsx` | 91 | applies `data-*` |
| `components/chat/shell.tsx` | 216 | chat shell |
| `lib/types.ts`, `lib/utils.ts`, `lib/constants.ts`, `lib/errors.ts`, `lib/ratelimit.ts` | 63/87/20/141/48 | shared types/errors/limiter |

**Dikecualikan (dengan alasan):** `tests/**` (Playwright e2e/fixtures; test-only), `components/ai-elements/**` and `components/ui/**` (presentational primitives, not imported by `route.ts`/`use-active-chat`), `components/chat/artifact.tsx` + `artifact-*` + editors (UI state machine; only `artifactDefinitions`/`UIArtifact` types are consumed by `data-stream-handler`), `lib/editor/**`, `artifacts/*/client.tsx`, `public/**`, `.github/**`. Import chain checked from `app/(chat)/api/chat/route.ts` and `hooks/use-active-chat.tsx`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. `proxy.ts` runs for `/`, `/chat/:id`, `/api/:path*`; without a JWT it redirects to `/api/auth/guest?redirectUrl=...`, which calls `signIn("guest")` — so the app is "no-login" but every request is still an authenticated NextAuth session. `proxy.ts#L24-L29`, `app/(auth)/api/auth/guest/route.ts#L6-L25`, matcher `proxy.ts#L41-L50`.
2. `POST /api/chat` parses the body with `postRequestBodySchema` (zod v4: `z.uuid()`, `z.url()`). `app/(chat)/api/chat/route.ts#L73-L78`, `app/(chat)/api/chat/schema.ts#L29-L35`.
3. Gate order: `checkBotId()` (Vercel BotID), `auth()`, IP rate-limit (Redis if `REDIS_URL`), per-user hourly entitlement (10), then chat ownership check. `route.ts#L84-L112`, `route.ts#L120-L124`, `lib/ratelimit.ts#L22-L47`, `lib/ai/entitlements.ts#L7-L13`.
4. New chat is inserted by the route, then the title generation promise is started; the user message is persisted before streaming. `route.ts#L126-L133`, `#L182-L195`.
5. `convertToModelMessages(uiMessages)` → `createUIMessageStream({ execute })` → `streamText` with `instructions`, `activeTools`, 5 tools, `stopWhen: isStepCount(5)`, `telemetry: { functionId: "stream-text", isEnabled }`. `route.ts#L203`, `#L205-L206`, `#L269-L329`.
6. The model stream is merged into the UI message stream, and the generated title is pushed as a transient `data-chat-title` part. `route.ts#L331-L346`.
7. `onEnd` persists the finished messages (`Message_v2.parts` as JSON), unless a tool-approval continuation is being updated in place. `route.ts#L349-L390`, `lib/db/schema.ts#L42-L51`.
8. Response: `createUIMessageStreamResponse`; if `REDIS_URL` exists, the SSE stream is also persisted via `resumable-stream` and a row is added to `Stream`. `route.ts#L405-L425`.

```mermaid
flowchart TD
  A[proxy.ts: JWT? no] -->|redirect| B[/api/auth/guest/]
  B --> C[NextAuth guest session]
  C --> D[POST /api/chat]
  D --> E[checkBotId + auth + Redis IP limit]
  E --> F[entitlement 10 msg/h]
  F --> G[load or insert Chat + save user Message]
  G --> H[convertToModelMessages]
  H --> I[createUIMessageStream execute]
  I --> J[streamText + tools + stopWhen isStepCount 5]
  J --> K[toUIMessageStream merge + data parts]
  K --> L[onEnd save messages to Message_v2]
  K --> M[createUIMessageStreamResponse]
  M --> N{REDIS_URL?}
  N -->|yes| O[resumable-stream + insert Stream row]
  N -->|no| P[plain SSE]
```

Client side: `useChat<ChatMessage>` + `DefaultChatTransport` posts to `/api/chat`, `onData` routes `data-waiting-status` to the UI and all other data parts to `DataStreamProvider`; `useAutoResume` calls `resumeStream()` when the last persisted message is a user message. `hooks/use-active-chat.tsx#L109-L119`, `#L147-L175`, `#L240-L245`, `hooks/use-auto-resume.ts#L23-L33`. `DataStreamHandler` consumes `data-id/data-title/data-kind/data-clear/data-finish` and pushes artifact deltas. `components/chat/data-stream-handler.tsx#L25-L87`.

**Resume is effectively disabled server-side:** `GET /api/chat/[id]/stream` is a 3-line handler returning `204`, so the `Stream` rows and Redis streams created above are never replayed. `app/(chat)/api/chat/[id]/stream/route.ts#L1-L3`.

Tracing: `instrumentation.ts` registers `@vercel/otel` with `serviceName: "chatbot"` and `registerTelemetry(new OpenTelemetry())` from `@ai-sdk/otel`. `instrumentation.ts#L1-L7`. Per-call telemetry is `telemetry: { functionId, isEnabled: isProductionEnvironment }`, not `experimental_telemetry`. `route.ts#L306-L309`.

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `lib/db/schema.ts#L14-L136` + `lib/db/migrate.ts#L10-L27` + `lib/db/migrations/0000_initial.sql` — plain Drizzle/postgres-js, no Vercel coupling; tables `User`, `Chat`, `Message_v2`, `Vote_v2`, `Document`, `Suggestion`, `Stream`. Assumes `drizzle-orm ^0.45.2` + `postgres ^3.4.9` and a file `./lib/db/migrations`.
- `instrumentation.ts#L1-L7` — 2-line OTel bootstrap for any Next app (`@vercel/otel` → `registerOTel`, `@ai-sdk/otel` → `registerTelemetry`), assumes `ai >= 7`.
- `hooks/use-active-chat.tsx#L147-L175` — `DefaultChatTransport` + `prepareSendMessagesRequest` that switches between `{message}` and `{messages}` for tool-approval continuations.
- `lib/ai/tools/create-document.ts#L17-L89` + `lib/artifacts/server.ts#L41-L95` — `tool()` writing transient `data-*` parts (`data-kind`, `data-id`, `data-title`, `data-clear`, `data-finish`) while a slow side effect streams. This is the pattern for "AI updates checklist" style UI.
- `lib/errors.ts#L38-L80` — `ChatbotError(errorCode).toResponse()` with per-surface visibility (`database` → log-only, API → message). Assumes `Response.json`.

**Perlu Adaptasi**
- AI SDK v7 only: `createUIMessageStream`, `toUIMessageStream`, `createUIMessageStreamResponse`, `instructions`, `stopWhen: isStepCount(5)`, `telemetry`. A v4/v5 project must rewrite these (`streamText` + `toDataStreamResponse`, `maxSteps`, `experimental_telemetry`). `route.ts#L205-L336`.
- Model routing is **not** multi-provider. `getLanguageModel` returns `gateway.languageModel(modelId)`; model ids are Vercel AI Gateway slugs (`deepseek/deepseek-v3.2`, `moonshotai/kimi-k2.5`, `openai/gpt-oss-20b`, `xai/grok-4.1-fast-non-reasoning`). Replace with `google(...)` / `createOpenRouter(...)` and drop `providerOptions.gateway`. `lib/ai/providers.ts#L20-L33`, `lib/ai/models.ts#L1-L64`.
- `getCapabilities()`/`getAllGatewayModels()` fetch `https://ai-gateway.vercel.sh/v1/models...` at request time; delete or replace for a self-hosted gateway. `lib/ai/models.ts#L66-L107`, `#L122-L150`.
- Docker: repo has no Dockerfile and no `output: "standalone"`. You must add both (`next.config.ts#L6-L52`; absence confirmed by listing).
- Resume: implement the missing GET handler (`resumeExistingStream`) or delete the `Stream` table writes. `app/(chat)/api/chat/[id]/stream/route.ts#L1-L3`.

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH: research-doc "experimental_telemetry: { isEnabled: true, metadata }" (docs/open-source-adoption-research.md#L160)` → code uses `telemetry: { functionId, isEnabled }` and no metadata/room id; `telemetry` is a top-level `streamText` option (`app/(chat)/api/chat/route.ts#L306-L309`). `rg -n 'experimental_telemetry' adopt/vercel-ai-chatbot` returns no hit, so the repo does not use that option name.
- `MISMATCH: cross-check "#2 ... pola experimental_telemetry" (docs/adopt-cross-check.md#L27)` → same: `instrumentation.ts` is verified, the `experimental_telemetry` pattern is not.
- `MISMATCH: research "routing per-model/provider" (docs/open-source-adoption-research.md#L17)` → one provider (`gateway`) with a curated model-id list; there is no `@ai-sdk/google`/`openai` factory in the repo (`lib/ai/providers.ts#L20-L33`; no `@ai-sdk/openai` in `package.json#L21-L88`).
- `MISMATCH: "resumable-stream/redis usage"` → creation exists (`route.ts#L405-L425`) but consumption is stubbed to 204 (`app/(chat)/api/chat/[id]/stream/route.ts#L1-L3`); `resumeStream()` client-side calls an endpoint that never returns a stream (`hooks/use-auto-resume.ts#L30-L32`).
- `TIDAK DITEMUKAN DI KODE`: Dockerfile, `output: "standalone"`, `middleware.ts` (renamed to `proxy.ts` for Next 16), `experimental_telemetry`, any `pgvector`/embedding column.
- Hard Vercel coupling: `checkBotId()` (`route.ts#L84-L91`), `geolocation()`/`ipAddress()` from `@vercel/functions` (`route.ts#L1`, `#L173`, `#L101`), `@vercel/blob` upload (`app/(chat)/api/files/upload/route.ts#L1`, `#L52-L54`), `x-vercel-id` header (`route.ts#L427`). All fail/return empty outside Vercel unless replaced.
- Fixed provider order strings (`gatewayOrder: ["fireworks","bedrock"]`, `["xai"]`) are Vercel-Gateway-specific. `lib/ai/models.ts#L26-L64`.
- Guest auth is a real DB insert per guest login (`createGuestUser`), and `proxy.ts` silently creates one for any unauthenticated request. `lib/db/queries.ts#L59-L71`, `proxy.ts#L24-L30`.
- The `Document` DB column is named `"text"` while the TS property is `kind`; hand-written SQL must use `"text"`. `lib/db/schema.ts#L79`, `lib/db/migrations/0000_initial.sql#L42`.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `AUTH_SECRET` | `.env.example#L2`; `proxy.ts#L18`; `app/(auth)/api/auth/guest/route.ts#L16` | ya | NextAuth JWT secret |
| `AI_GATEWAY_API_KEY` | `.env.example#L6` | ya (non-Vercel) | `gateway.languageModel` auth (`lib/ai/providers.ts#L25`) |
| `BLOB_READ_WRITE_TOKEN` | `.env.example#L9` | untuk upload | `put()` from `@vercel/blob` (`app/(chat)/api/files/upload/route.ts#L52`) |
| `POSTGRES_URL` | `.env.example#L12`; `lib/db/queries.ts#L36`; `lib/db/migrate.ts#L11` | ya | postgres-js connection |
| `REDIS_URL` | `.env.example#L15`; `lib/ratelimit.ts#L12`; `route.ts#L407` | tidak | absent → no IP limit, no resumable stream |
| `NODE_ENV` | `lib/constants.ts#L3` | implisit | enables telemetry + IP limit |
| `IS_DEMO` | `lib/ai/models.ts#L109`; `next.config.ts#L4` | tidak | `/demo` basePath + gateway model catalog |
| `NEXT_PUBLIC_BASE_PATH` | `next.config.ts#L24`; `use-active-chat.tsx#L148` | tidak | prefix for fetch URLs |
| `PLAYWRIGHT`, `PLAYWRIGHT_TEST_BASE_URL`, `CI_PLAYWRIGHT` | `lib/constants.ts#L5-L9` | tidak | selects mock models |
| `VERCEL`/`x-vercel-id` header | `route.ts#L427` (header read, not env) | tidak | logging only |

External services: PostgreSQL (required), Redis (optional), Vercel AI Gateway (required by `gateway.languageModel`), Vercel BotID (required by `checkBotId`), Vercel Blob (image upload), Open-Meteo (`https://api.open-meteo.com`, `https://geocoding-api.open-meteo.com` — `lib/ai/tools/get-weather.ts#L8-L9`, `#L58-L60`). No port/hardware requirement in code. `maxDuration = 60` for the chat function (`route.ts#L50`).

VERDICT: **ADOPT WITH ADAPTATION** — Apache-2.0 and the cleanest Drizzle + AI SDK v7 streaming reference, but the provider layer, botid, blob and geolocation are Vercel-only and there is no Dockerfile/standalone build.
Most useful single file: `adopt/vercel-ai-chatbot/app/(chat)/api/chat/route.ts`.

---
## bentwnghk-speakAI

**License:** `adopt/bentwnghk-speakAI/LICENSE` — Apache-2.0 (`Apache License Version 2.0, January 2004`, LICENSE#L1-L3)

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| framework | `next`: `^15.0.0` (caret, not exact) | `package.json#L42` |
| react | `react` / `react-dom`: `^19.0.0` | `package.json#L46-L47` |
| AI SDK | `ai`: `^4.0.0`; `@ai-sdk/openai`: `^1.0.0` | `package.json#L32`, `#L16` |
| DB | `drizzle-orm`: `^0.39.0`; `drizzle-kit`: `^0.30.0`; `postgres`: `^3.4.0` | `package.json#L36`, `#L62`, `#L45` |
| auth | `next-auth`: `^5.0.0-beta.25`; `@auth/drizzle-adapter`: `^1.0.0`; Google only | `package.json#L17`, `#L43`; `src/lib/auth.ts#L28` |
| PWA | `serwist`: `^9.0.0`; `@serwist/next`: `^9.0.0` | `package.json#L31`, `#L48` |
| styling | `tailwindcss`: `^4.0.0` (CSS-first); `motion`: `^12.38.0` | `package.json#L65`, `#L40` |
| speech | `microsoft-cognitiveservices-speech-sdk`: `^1.49.0` | `package.json#L39` |
| payments | `stripe`: `^22.1.0` | `package.json#L50` |
| validation | `zod`: `^3.24.0` | `package.json#L52` |
| scripts | `dev`=`next dev`; `build`=`next build`; `start`=`next start`; `db:migrate`=`drizzle-kit migrate` | `package.json#L6-L13` |
| Docker base | `node:22-slim`, 3 stages (`base`→`deps`→`builder`→`runner`), non-root `nextjs` via `gosu` | `Dockerfile#L1-L35` |
| standalone | `output: "standalone"` | `next.config.ts#L5` |
| tests | `TIDAK DITEMUKAN DI KODE` — no test dir/script in `package.json#L5-L14` | — |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `package.json`, `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` | 69/35/66/5 | build/run/entrypoint |
| `next.config.ts`, `drizzle.config.ts`, `tsconfig.json`, `.env.example`, `.dockerignore` | 13/10/23/73/5 | config |
| `src/lib/db/{schema,index,credits}.ts` | 169/8/207 | 11 tables + ledger |
| `src/lib/{auth,admin,stripe,constants,utils}.ts` | 62/12/46/50/6 | auth/payments |
| `src/lib/tts.ts` | 594 | Azure synthesis + karaoke |
| `src/lib/word-tts.ts` | 80 | single-word TTS |
| `src/lib/{feedback,stress,file-parser}.ts` | 249/94/126 | AI feedback, CMU stress, OCR |
| `src/lib/i18n/index.ts`, `src/types/{assessment,karaoke}.ts` | 15/132/12 | types |
| `src/sw/index.ts`, `src/app/manifest.ts` | 16/22 | PWA |
| `src/app/api/**/route.ts` (25 files) | 195/194/164/110/104/103/94/93/87/81/77/72/71/68/66/63/62/56/49/39/20/20/20/6/2 | all routes read |
| `src/app/layout.tsx`, `(auth)/layout.tsx`, `(dashboard)/layout.tsx` | 70/20/43 | providers/guards |
| `src/app/(dashboard)/{page,assessment/page,history/page,credits/page}.tsx` | 15/18/19/451 | pages |
| `src/components/assessment/assessment-form.tsx` | 885 | mic + Azure assessment |
| `src/components/{tts-form,audio-player,install-prompt}.tsx` | 352/262/50 | client request path |
| `src/hooks/{use-credits,use-settings}.tsx` | 64/153 | client state |
| `drizzle/000{0,1,2}*.sql`, `scripts/init-db.sql` | 57/45/33/134 | migrations |

**Dikecualikan (dengan alasan):** `src/components/ui/**` (shadcn primitives, "do not modify"), `src/components/landing/landing-page.tsx` (marketing page, no server calls), `src/app/(dashboard)/admin/page.tsx` (1 138-line presentational admin tables; its four `/api/admin/*` contracts were read), `src/components/assessment/{score-overview,transcript-view,word-detail,phoneme-analysis,stress-analysis,error-summary,feedback-card,reference-audio-section,assessment-history,recording-controls,play-word-button}.tsx` and `history-list.tsx` (display components; server contact limited to `/api/tts/word`, `/api/assessment/[id]/feedback`, `/api/assessment/[id]`, all read), `src/lib/i18n/locales/{en,zh-TW}.ts` (translation string tables, 464/443 lines, no logic), `src/components/{header,file-upload,karaoke-*,voice-select,speed-slider,selection-popover,history-tabs,settings-dialog}.tsx`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

**A. TTS generation (`POST /api/tts`)**
1. `auth()` → 401 if no session; validate `VOICE_MAP[voice]`; normalize headings. `src/app/api/tts/route.ts#L14-L46`, `src/lib/constants.ts#L1-L8`.
2. Pre-flight balance check against `estimateTtsCost(processedText)` (+ vision cost); 402 with `creditsNeeded`/`currentBalance`. `route.ts#L48-L61`, `src/lib/tts.ts#L85-L87`.
3. `generateTtsAudio`: `splitText` (≤4 000 chars, paragraph/sentence/word fallback), then per chunk `pickNextEndpoint()` round-robins the module-level `rrCursor` across `AZURE_SPEECH_KEY_1..20`. `src/lib/tts.ts#L157-L223`, `#L36-L74`, `#L409-L420`.
4. Each chunk: SSML `<prosody rate="±N%">`, `speakSsmlAsync`, output `Audio24Khz96KBitRateMonoMp3`; `wordBoundary` events collected with `audioOffset/10_000_000`. `src/lib/tts.ts#L256-L329`.
5. Buffers concatenated, written to `data/audio/<nanoid>.mp3`; per-chunk offsets accumulated; `buildSegmentsFromAzureBoundaries` maps sentences/words, with char-proportional `mapWordsToTimings` and proportional fallback. `src/lib/tts.ts#L422-L462`, `#L331-L393`, `#L509-L594`.
6. `deductCredits` (atomic `balance - amount` + ledger row), then insert `generation` (voice enum, `segments` JSON text, `ttsCost`, `expiresAt` from `AUDIO_RETENTION_DAYS`). `route.ts#L69-L111`, `src/lib/db/credits.ts#L39-L89`.
7. Response is JSON with `audioUrl: /api/audio/<id>`; audio is served later with HTTP `Range` support. `route.ts#L113-L127`, `src/app/api/audio/[id]/route.ts#L48-L78`.

**B. Pronunciation assessment (browser → Azure → DB)**
1. `MediaRecorder` starts (mp4 if supported, else webm/opus) and a WebAudio RMS meter runs. `src/components/assessment/assessment-form.tsx#L161-L176`, `#L110-L133`.
2. Client fetches a short-lived Azure token from `GET /api/speech/token` (server posts to `https://<region>.api.cognitive.microsoft.com/sts/v1.0/issueToken`), then builds `SpeechConfig.fromAuthorizationToken`. `assessment-form.tsx#L184-L195`, `src/app/api/speech/token/route.ts#L40-L60`.
3. `PronunciationAssessmentConfig(referenceText, HundredMark, Phoneme, enableMiscue)` + `phonemeAlphabet="IPA"`, `nbestPhonemeCount=5`, `enableProsodyAssessment=true`; auto = `recognizeOnceAsync`, manual = continuous recognition with client-side `Insertion` miscue correction. `assessment-form.tsx#L200-L222`, `#L237-L379`, `#L465-L500`.
4. Result + audio blob POSTed as `FormData` (`data` JSON + `audio`) to `/api/assessment`; server zod-validates, computes cost (`durationMs * ASSESSMENT_PRICE_USD_PER_HOUR * 7.8`), runs `analyzeStress`, deducts, writes `data/recording/*`, inserts `assessments`. `assessment-form.tsx#L562-L609`, `src/app/api/assessment/route.ts#L13-L21`, `#L28-L125`.
5. AI coaching is a second call: `POST /api/assessment/[id]/feedback` returns cached JSON if present, else `generateObject` with a zod `{strengths,weaknesses,tips}` schema, deducts the token-estimated cost and appends it to `assessments.cost`. `src/app/api/assessment/[id]/feedback/route.ts#L35-L109`, `src/lib/feedback.ts#L27-L32`, `#L207-L248`.
6. Stress placement: expected stress from `cmu-pronouncing-dictionary`, actual = longest Azure syllable, `correct` unless the gap ≥ 0.12. `src/lib/stress.ts#L26-L94`.

```mermaid
flowchart TD
  A[Client MediaRecorder + WebAudio meter] --> B[GET /api/speech/token]
  B --> C[Azure STS issueToken]
  C --> D[Browser Speech SDK PronunciationAssessment]
  D --> E[POST /api/assessment FormData]
  E --> F[zod parse + cost + analyzeStress]
  F --> G[deductCredits]
  G --> H[(assessments + data/recording)]
  H --> I[POST /api/assessment/id/feedback]
  I --> J[generateObject @ai-sdk/openai]
  J --> K[update assessments.feedback + cost]
  L[POST /api/tts] --> M[splitText]
  M --> N[Azure round-robin synthesize]
  N --> O[concat mp3 + wordBoundary segments]
  O --> P[deductCredits + insert generation]
```

**C. PWA / Docker**
`next.config.ts` wraps the config with `withSerwist({ swSrc: "src/sw/index.ts", swDest: "public/sw.js", disable: dev })`; the worker precaches `self.__SW_MANIFEST` and calls `skipWaiting`/`clientsClaim`. `next.config.ts#L9-L13`, `src/sw/index.ts#L10-L16`. Manifest is a typed `MetadataRoute.Manifest` (`display: "standalone"`, `start_url: "/"`). `src/app/manifest.ts#L3-L21`. Docker runner copies `.next/standalone`, `.next/static`, `public`, then `entrypoint` chowns `data`, drops to uid 1001 and runs `node server.js`. `Dockerfile#L14-L35`, `docker-entrypoint.sh#L1-L5`. Compose runs app + `postgres:16-alpine` with a healthcheck. `docker-compose.yml#L1-L62`.

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `Dockerfile#L1-L35` + `docker-entrypoint.sh#L1-L5` + `next.config.ts#L4-L13` + `src/app/manifest.ts#L3-L21` + `src/sw/index.ts#L1-L16` — a working Next standalone + Serwist PWA container, non-root, volume-owned `/app/data`. Assumes npm + `package-lock.json` and `output: "standalone"`.
- `src/lib/db/schema.ts#L13-L169` — 11 tables incl. Auth.js adapter tables, `generations`, `credits`, `credit_transactions`, `purchases`, `user_settings`, `sign_in_logs`, `assessments` (JSONB words/phonemes/feedback/stress, `expiresAt`).
- `src/lib/db/credits.ts#L39-L89` + `#L129-L176` — atomic `balance - amount` / `+ amount` with an append-only ledger and an idempotent Stripe purchase upsert (`stripeSessionId` unique).
- `src/app/api/audio/[id]/route.ts#L48-L78` — correct 206 `Content-Range` implementation for `<audio>` seeking.
- `src/app/api/assessment/route.ts#L41-L125` — multipart "JSON + audio blob" save pattern with refund-on-DB-failure. `#L126-L129` refunds inside the catch.
- `src/app/api/cleanup/route.ts#L9-L65` — bearer-secret cron endpoint deleting expired rows + files (uses `CLEANUP_SECRET`).
- `src/lib/tts.ts#L157-L223` — robust long-text chunker (paragraph → sentence → word) that preserves a single ordered boundary stream.

**Perlu Adaptasi**
- Replace Azure Speech with the target engine: `generateTtsAudio`/`synthesizeAzureChunk` (`src/lib/tts.ts#L263-L329`), `synthesizeWord` (`src/lib/word-tts.ts#L46-L79`), the client-side `PronunciationAssessmentConfig` block (`assessment-form.tsx#L200-L216`) and the token route are all Azure-specific. There is no Gemini call in this repo.
- `ai@^4` API surface: only `generateText` (OCR) and `generateObject` (feedback) are used — `src/lib/file-parser.ts#L66`, `src/lib/feedback.ts#L230`. There is **no** `streamText`/`toDataStreamResponse`/`useChat` anywhere in `src` (search over `src` returns only those two hits).
- DB access: `src/lib/db/index.ts#L5-L8` creates the pool at module load with `process.env.DATABASE_URL!`; no `max`, no SSL config, no close-on-shutdown. Add pooling/SSL for managed PG.
- Migration at startup must be added: `package.json#L11` (`drizzle-kit migrate`) exists but is never invoked by `Dockerfile`/`docker-entrypoint.sh`. `drizzle.config.ts#L3-L9` also reads `DATABASE_URL` at CLI time.
- `docker-compose.yml#L8-L41` hardcodes app credentials and `AUTH_SECRET: change-me-to-a-random-string`; replace with secrets/`.env`.
- `next-auth` Google-only with JWT sessions and a custom `createUser` email lookup (`src/lib/auth.ts#L10-L62`); Telegram/PIN auth from the target architecture is absent.
- Currency math hardcodes `USD_TO_HKD = 7.8` in three places (`src/lib/tts.ts#L86`, `src/lib/feedback.ts#L16`, `src/lib/file-parser.ts#L10`, plus `src/app/api/assessment/route.ts#L16`).

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH: research "docker-entrypoint.sh — ... migrasi DB otomatis saat startup" (docs/open-source-adoption-research.md#L27) and cross-check "gosu + migrasi saat start" (docs/adopt-cross-check.md#L26)` → the entrypoint is 5 lines: `mkdir`, `chown`, `exec gosu nextjs node server.js`; it never calls drizzle. `docker-entrypoint.sh#L1-L5`.
- `MISMATCH: research "Serwist PWA + migrasi otomatis" implication of a turnkey `docker compose up`` → `docker-compose.yml` mounts no `scripts/init-db.sql` (only `audio_data` and `pg_data`), so a fresh `db` volume starts with zero tables. `docker-compose.yml#L40-L66`; no `init-db` reference exists outside `README.md`/`AGENTS.md`.
- `TIDAK DITEMUKAN DI KODE`: `streamText`, `toDataStreamResponse`, `useChat`, any podcast/audio-episode feature (search for `podcast` over the repo returns nothing). The only audio product is TTS + pronunciation assessment.
- Destructive SQL: `scripts/init-db.sql#L1-L9` starts with `DROP TABLE ... CASCADE` / `DROP TYPE`, so it cannot be used as a safe bootstrap.
- `AI SDK v4` claims: the brief's expected v4 signature `streamText(...).toDataStreamResponse()` does not exist here; feedback uses `generateObject` with `providerOptions.openai.reasoningEffort` (`src/lib/feedback.ts#L241-L243`) and OCR uses `generateText` with `providerOptions.openai.maxCompletionTokens` (`src/lib/file-parser.ts#L91-L95`).
- `src/lib/stripe.ts#L8` pins `apiVersion: "2026-04-22.dahlia"`; the Stripe SDK will type-error/lock you to that API version.
- `src/app/api/assessment/route.ts#L28-L39` accepts `words: z.array(z.any())` and derives scores client-side; the server trusts client scores and only recomputes cost. Any client can post a 100/100 assessment.
- `src/app/api/cleanup/route.ts#L29` unlinks `gen.audioPath` without `process.cwd()` join, unlike every other route (`src/lib/tts.ts#L432` stores `data/audio/...`). Works only while cwd is `/app`.
- `src/app/api/assessment/[id]/route.ts#L72-L82` deletes `assessments` first, then deletes the `generations` row by `audioPath`; no transaction, so a failure between them orphans one side.
- `src/app/api/tts/word/route.ts#L29-L46` deducts **before** synthesis and never refunds on synthesis failure.
- Audio is stored on the container filesystem (`data/audio`, `data/recording`); scaling past one container requires shared storage (`Dockerfile#L28`, `docker-compose.yml#L40-L41`).
- Word-boundary timing assumes Azure; `segments` is persisted as **text** JSON (`src/lib/db/schema.ts#L84`) and parsed with `JSON.parse` in three routes.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `DATABASE_URL` | `.env.example#L2`; `src/lib/db/index.ts#L5`; `drizzle.config.ts#L8` | ya | postgres-js |
| `AUTH_SECRET` | `.env.example#L5`; used by NextAuth | ya | JWT signing |
| `AUTH_URL` | `.env.example#L6`; `src/app/api/stripe/checkout/route.ts#L23` | ya | also used to build Stripe return URLs |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | `.env.example#L9-L10`; `src/lib/auth.ts#L28` | ya | only auth provider |
| `AZURE_SPEECH_KEY_1..20` / `AZURE_SPEECH_REGION_1..20` | `.env.example#L13-L22`; `src/lib/tts.ts#L36-L54`; `src/lib/word-tts.ts#L10-L23`; `src/app/api/speech/token/route.ts#L9-L22` | ya | round-robin pool, `_1` minimum |
| `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION` | `src/lib/tts.ts#L47-L51` | fallback | only when no numbered vars |
| `AZURE_SPEECH_VOICE_*` | `src/lib/tts.ts#L243-L244` | tidak | per-voice override |
| `AZURE_SPEECH_PRICE_USD_PER_1M_CHARS` | `.env.example#L26`; `src/lib/tts.ts#L77-L83` | tidak | default 16 |
| `VISION_API_KEY` / `VISION_BASE_URL` / `VISION_MODEL` | `.env.example#L33-L35`; `src/lib/file-parser.ts#L45-L56` | untuk upload gambar | falls back to `TTS_*` |
| `TTS_API_KEY` / `TTS_BASE_URL` | `.env.example#L29-L30`; `src/lib/file-parser.ts#L45-L47` | fallback | OpenAI-compatible |
| `FEEDBACK_API_KEY` / `_BASE_URL` / `_MODEL` / `_TEMPERATURE` / `_REASONING_EFFORT` / prices | `.env.example#L40-L49`; `src/lib/feedback.ts#L6-L16`, `#L211-L244` | tidak | falls back to `VISION_*` then `TTS_*` |
| `VISION_PRICE_INPUT_PER_1M_TOKENS` / `_OUTPUT_` | `.env.example#L37-L38`; `src/lib/file-parser.ts#L4-L9` | tidak | cost display |
| `STRIPE_SECRET_KEY` | `.env.example#L52`; `src/lib/stripe.ts#L7` | untuk pembayaran | |
| `STRIPE_WEBHOOK_SECRET` | `.env.example#L53`; `src/app/api/stripe/webhook/route.ts#L8` | untuk webhook | |
| `WELCOME_CREDITS` | `src/lib/db/credits.ts#L5` | tidak | default 3 |
| `STRIPE_PLAN_A_CREDITS/_PRICE_HKD`, `STRIPE_PLAN_B_*` | `.env.example#L59-L62`; `src/lib/stripe.ts#L22-L38` | tidak | defaults 15/15, 50/45 |
| `AUDIO_RETENTION_DAYS` | `.env.example#L65`; `src/app/api/tts/route.ts#L9-L12` | tidak | default 365 |
| `RECORDING_RETENTION_DAYS` | `.env.example#L67`; `src/app/api/assessment/route.ts#L23-L26` | tidak | falls back to audio |
| `ASSESSMENT_PRICE_USD_PER_HOUR` | `.env.example#L70`; `src/app/api/assessment/route.ts#L13-L15` | tidak | default 1.00 |
| `ADMIN_EMAIL` | `.env.example#L73`; `src/lib/admin.ts#L1-L7` | tidak | comma-separated |
| `CLEANUP_SECRET` | `src/app/api/cleanup/route.ts#L10-L16` | tidak | unset ⇒ endpoint is public |
| `NODE_ENV` | `next.config.ts#L12` | implisit | disables Serwist in dev |

External services: PostgreSQL 16 (`docker-compose.yml#L47`), Azure Cognitive Services Speech (TTS + assessment + STS token), any OpenAI-compatible endpoint (vision OCR and feedback), Stripe Checkout + webhook, Google OAuth. Ports: app 3000, db 5432 (`docker-compose.yml#L6-L7`, `#L56-L57`). No hardware requirement in code (microphone is browser-side, `assessment-form.tsx#L161`).

VERDICT: **ADOPT WITH ADAPTATION** — the Docker/standalone + Serwist PWA + Drizzle/credits scaffolding is real and reusable, but every audio path is Azure-specific, DB migration is not wired into startup, and there is no AI streaming code to copy.
Most useful single file: `adopt/bentwnghk-speakAI/Dockerfile` (with `next.config.ts` for the Serwist half).

---
## Batch 0 — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| `vercel-ai-chatbot` | ADOPT WITH ADAPTATION | Apache-2.0 | Vercel-only AI Gateway/BotID/Blob/geolocation; no Dockerfile or `output: "standalone"`; resume GET stubbed to 204 | `app/(chat)/api/chat/route.ts` |
| `bentwnghk-speakAI` | ADOPT WITH ADAPTATION | Apache-2.0 | All audio paths are Azure Speech SDK; DB migration not run at container start; no AI streaming code | `Dockerfile` + `next.config.ts` (Serwist) |
