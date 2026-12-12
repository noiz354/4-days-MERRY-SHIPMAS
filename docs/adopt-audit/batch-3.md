# Batch 3 — Multi-Provider Fallback (code-only audit)

Repos: `OpenRouterTeam-ai-sdk-provider`, `remorses-ai-fallback`, `nakasyou-ai-fallback`.
Sumber kebenaran: kode di `adopt/<repo>/`. Tiap klaim teknis diberi `path#L..-L..`.
Klaim dari `docs/open-source-adoption-research.md` (baris 95-113) dan
`docs/adopt-cross-check.md` (baris 34-39, 80) diuji satu per satu di akhir tiap repo.

Temuan lintas-batch yang menentukan seluruh batch ini:

- Ketiga repo berada di **generasi AI SDK yang berbeda**: OpenRouter provider =
  `LanguageModelV4` (ai@7), remorses = `LanguageModelV4` (ai@7), nakasyou =
  `LanguageModelV2` (ai@5). Tidak ada satu pun yang bisa dipakai langsung oleh
  `bentwnghk-speakAI` yang masih `"ai": "^4.0.0"` + `"@ai-sdk/openai": "^1.0.0"`
  (`adopt/bentwnghk-speakAI/package.json#L16-L32`).
- `vercel-ai-chatbot` sudah `"ai": "7.0.15"` (`adopt/vercel-ai-chatbot/package.json#L40`),
  jadi target arsitektur baru memang ai@7 — cocok untuk dua repo V4, bukan untuk
  speakAI tanpa upgrade.

```mermaid
flowchart LR
  A["speakAI route (ai@4)<br/>LanguageModelV1"] -->|"TIDAK kompatibel"| B["OpenRouter provider 3.1.0<br/>LanguageModelV4"]
  A -->|"TIDAK kompatibel"| C["remorses ai-fallback 3.0.0<br/>LanguageModelV4"]
  A -->|"TIDAK kompatibel"| D["nakasyou ai-fallback 0.2.0<br/>LanguageModelV2"]
  E["App baru (ai@7)"] --> B
  E --> C
  E -->|"port algoritma"| D
```

---

## OpenRouterTeam-ai-sdk-provider

**License:** `adopt/OpenRouterTeam-ai-sdk-provider/LICENSE#L1-L3` — Apache License 2.0
(`adopt/OpenRouterTeam-ai-sdk-provider/package.json#L5` `"license": "Apache-2.0"`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| nama paket | `@openrouter/ai-sdk-provider` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L2` |
| versi | `3.1.0` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L3` |
| tipe modul | `"type": "module"` (ESM-only) | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L4` |
| spesifikasi provider | `ProviderV4` + `specificationVersion = 'v4'` | `adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L1`, `adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L71`, `adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L450` |
| spesifikasi model | `LanguageModelV4` | `adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L3`, `adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L79` |
| peer `ai` | `^7.0.144` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L82` |
| devDep `ai` | `7.0.166` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L68` |
| peer `@ai-sdk/provider` | `^4.0.30` (optional) | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L83`, `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L88-L92` |
| devDep `@ai-sdk/provider` | `4.0.37` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L61` |
| peer `@ai-sdk/provider-utils` | `^5.0.63` (optional) | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L84` |
| devDep `@ai-sdk/provider-utils` | `5.0.76` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L62` |
| peer `zod` | `^3.25.76 \|\| ^4.1.8` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L85` |
| runtime dependency | **hanya** `undici ^7.29.1` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L57-L59` |
| engines | `node >=22.3.0` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L93-L95` |
| build | `tsup`, `format: ['esm']`, `dts: true`, `noExternal: ['@ai-sdk/provider','@ai-sdk/provider-utils']` | `adopt/OpenRouterTeam-ai-sdk-provider/tsup.config.ts#L14-L22` |
| output | hanya `dist/index.js` (ESM) — tidak ada CJS | `adopt/OpenRouterTeam-ai-sdk-provider/tsup.config.ts#L16`, `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L12-L14` |
| scripts | `build: "pnpm clean && tsup"`, `dev: "tsup --watch"`, `test: "pnpm test:node && pnpm test:edge"`, `typecheck: "tsc --noEmit"` | `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L19-L35` |
| tsconfig | `target: es2017`, `strict`, `noUncheckedIndexedAccess`, paths `@/* -> ./*` | `adopt/OpenRouterTeam-ai-sdk-provider/tsconfig.json#L4`, `#L10`, `#L11`, `#L36-L38` |

`@ai-sdk/provider` dan `@ai-sdk/provider-utils` **dibundel** ke dalam `dist`
(`adopt/OpenRouterTeam-ai-sdk-provider/tsup.config.ts#L14-L16`, `noExternal`), jadi JS-nya tidak bergantung pada salinan
peer yang dipakai aplikasi; hanya `.d.ts` yang resolve ke peer.

### 2. File Kode yang Dibaca Utuh

Path di tabel ini relatif terhadap `adopt/OpenRouterTeam-ai-sdk-provider/`.

| path | baris | catatan |
|---|---|---|
| `src/index.ts` | 3 | re-export `facade`, `provider`, `types` |
| `src/provider.ts` | 476 | factory `createOpenRouter`, instance default `openrouter` |
| `src/facade.ts` | 131 | class `OpenRouter` deprecated |
| `src/version.ts` | 4 | `__PACKAGE_VERSION__` di-inject tsup |
| `src/internal/index.ts` | 17 | entry kedua (`@openrouter/ai-sdk-provider/internal`) |
| `src/chat/index.ts` | 1516 | `OpenRouterChatLanguageModel`, `doGenerate` + `doStream` |
| `src/chat/convert-to-openrouter-chat-messages.ts` | 588 | konversi prompt V4 → body OpenRouter |
| `src/chat/schemas.ts` | 290 | zod schema response non-stream & chunk stream |
| `src/chat/get-tool-choice.ts` | 42 | `LanguageModelV4ToolChoice` → tool_choice |
| `src/chat/is-url.ts` | 15 | util |
| `src/chat/file-url-utils.ts` | 257 | data URL / media type |
| `src/completion/index.ts` | 547 | `OpenRouterCompletionLanguageModel` |
| `src/completion/convert-to-openrouter-completion-prompt.ts` | 134 | prompt → string |
| `src/completion/schemas.ts` | 68 | chunk schema |
| `src/embedding/index.ts` | 131 | `EmbeddingModelV4` |
| `src/embedding/schemas.ts` | 26 | |
| `src/image/index.ts` | 283 | `ImageModelV4` |
| `src/image/schemas.ts` | 32 | |
| `src/speech/index.ts` | 132 | `SpeechModelV4` |
| `src/transcription/index.ts` | 235 | `TranscriptionModelV4` |
| `src/transcription/schemas.ts` | 45 | |
| `src/video/index.ts` | 275 | `VideoModelV4` |
| `src/video/schemas.ts` | 36 | |
| `src/evaluation/index.ts` | 454 | `DecisionModelV4`/`EvaluationModelV4` (API `/api/alpha`) |
| `src/evaluation/types.ts` | 162 | tipe decision/evaluation |
| `src/evaluation/schemas.ts` | 155 | |
| `src/reranking/index.ts` | 158 | `RerankingModelV4` |
| `src/reranking/schemas.ts` | 25 | |
| `src/utils/*.ts` (11 file) | 12-152 | `map-finish-reason`, `resolve-reasoning`, `merge-provider-routing`, `with-stream-error-handling`, `compute-token-usage`, `deterministic-stringify`, `reasoning-details-duplicate-tracker`, `with-user-agent-suffix`, `workflow-serde`, `type-guards`, `remove-undefined` |
| `src/schemas/*.ts` (5 file) | 12-105 | `error-response`, `format`, `image`, `provider-metadata`, `reasoning-details` |
| `src/types/*.ts` (12 file) | 12-233 | settings + `openrouter-api-types` |
| `src/tool/web-search.ts` | 52 | `createProviderDefinedToolFactory` id `openrouter.web_search` |
| `tsup.config.ts`, `vitest.{node,edge,e2e,issues}.config.ts`, `tsconfig.json` | 6-35 | build & test |
| `src/provider.test.ts` | 1-60 (dibaca awal) | bukti `specificationVersion === 'v4'` di test |
| `src/index.test.ts`, `src/chat/index.test.ts`, dll | 21.235 total | **tidak dibaca 100%** — lihat Dikecualikan |

**Dikecualikan:** 38 file `*.test.ts` di `src/` (21.235 baris) dan 17 direktori
`e2e/` (test terhadap API OpenRouter asli, butuh `OPENROUTER_API_KEY`), karena
berfungsi sebagai regression suite implementasi V4, bukan bagian integration
surface. Integration surface yang dihitung: 8.124 baris non-test `src/**` (dibaca
100%) + `package.json`/`tsup.config.ts`/`tsconfig.json`/`package.json scripts`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. **Entry** `adopt/OpenRouterTeam-ai-sdk-provider/src/index.ts#L1-L3` me-re-export `facade`, `provider`, `types`.
2. **Factory** `createOpenRouter(options)` (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L277-L279`) menghitung
   `baseURL` default `https://openrouter.ai/api/v1` (`#L280-L282`), `compatibility`
   default `'compatible'` (`#L288-L289`), lalu `getHeaders()` memanggil
   `loadApiKey({ environmentVariableName: 'OPENROUTER_API_KEY' })` (`#L294-L298`)
   dan menambahkan `X-OpenRouter-Title`/`HTTP-Referer`/`X-Provider-API-Keys`
   (`#L299-L305`) serta suffix user-agent `ai-sdk/openrouter/${VERSION}` (`#L307`).
3. **Provider object** adalah fungsi yang bisa dipanggil; `provider.specificationVersion
   = 'v4'` lalu method `.chat/.completion/.embeddingModel/.imageModel/...`
   ditempel (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L450-L466`). Panggilan `provider(modelId)` merutekan
   `openai/gpt-3.5-turbo-instruct` ke completion, sisanya ke chat
   (`#L435-L442`). Menolak `new provider()` (`#L429-L433`).
4. **Chat model** `OpenRouterChatLanguageModel` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L126`)
   menyimpan `modelId`, `settings`, `config`.
5. **Request build** `getArgs()` (`#L148-L281`) memetakan opsi V4
   (`maxOutputTokens`, `temperature`, `topP`, `responseFormat`, `tools`,
   `toolChoice`, `reasoning`, `providerOptions`) ke body OpenAI-compatible, dan
   `convertToOpenRouterChatMessages(prompt)` (`#L215`) mengubah
   `LanguageModelV4Prompt` jadi `OpenRouterChatCompletionsInput`
   (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/convert-to-openrouter-chat-messages.ts#L64-L67`).
6. **Transport** `postJsonToApi` dengan `openrouterFailedResponseHandler`
   (`adopt/OpenRouterTeam-ai-sdk-provider/src/schemas/error-response.ts#L102-L105`) dan schema zod response
   (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L330-L343`). Side effect jaringan hanya di sini (dan di
   model lain: `/embeddings` `adopt/OpenRouterTeam-ai-sdk-provider/src/embedding/index.ts#L93`, `/images`
   `adopt/OpenRouterTeam-ai-sdk-provider/src/image/index.ts#L141`, `/audio/speech` `adopt/OpenRouterTeam-ai-sdk-provider/src/speech/index.ts#L101`,
   `/audio/transcriptions` `adopt/OpenRouterTeam-ai-sdk-provider/src/transcription/index.ts#L122`, `/rerank`
   `adopt/OpenRouterTeam-ai-sdk-provider/src/reranking/index.ts#L97`, `/completions` `adopt/OpenRouterTeam-ai-sdk-provider/src/completion/index.ts#L347`).
7. **Non-stream** `doGenerate` mengubah `choices[0]` → `content[]` berisi
   `reasoning`, `text`, `tool-call`, `file`, `source` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L454-L533`),
   memetakan finish reason (`#L560-L569`) dan usage (`#L392-L394`).
8. **Stream** `doStream` memakai `createEventSourceResponseHandler`
   (`#L691-L693`), membungkus stream dengan `withStreamErrorHandling`
   (`#L699-L701`, impl `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/with-stream-error-handling.ts#L1-L39`), lalu
   `TransformStream` yang meng-emit `stream-start` → `text-*`/`reasoning-*`/
   `tool-input-*`/`tool-call`/`source`/`file` → `finish` (`#L767-L1441`).
9. **Tool call streaming** memakai slot per `index` provider, ID unik dipaksa via
   `generateId()` (`#L1134-L1141`), dan tool call **difinalisasi di `flush()`**
   bukan saat JSON sudah parse (`#L1290-L1363`) — komentar eksplisit menyebut
   alasan #574 dan #420 (`#L1239-L1244`, `#L1284-L1288`).

```mermaid
sequenceDiagram
  participant App as "ai@7 generateText/streamText"
  participant P as "createOpenRouter (provider.ts)"
  participant M as "OpenRouterChatLanguageModel"
  participant C as "convertToOpenRouterChatMessages"
  participant API as "openrouter.ai/api/v1"
  App->>P: openrouter('openai/gpt-4o')
  P->>M: new (modelId, settings, config)
  App->>M: doStream(LanguageModelV4CallOptions)
  M->>C: convertToOpenRouterChatMessages(prompt)
  C-->>M: messages[]
  M->>API: POST /chat/completions (stream:true)
  API-->>M: SSE chunks
  M-->>App: stream-start / text-delta / tool-input-delta / tool-call / finish
  Note over M,API: error HTTP 200 dengan payload error tetap dilempar sebagai APICallError(statusCode 200)
```

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L277-L321` (`createOpenRouter` + `createChatModel`) — pola
  factory + `config` object yang di-inject ke model. Tidak bergantung pada
  framework; bisa dipakai di `src/lib/ai/gateway.ts` apa adanya selama `ai@7`.
- `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/map-finish-reason.ts#L31-L45` (`mapOpenRouterFinishReason`,
  `createFinishReason`) — pemetaan `finish_reason` string → `{unified, raw}` V4,
  termasuk `function_call`/`tool_calls` → `tool-calls` (`#L21-L23`).
- `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/with-stream-error-handling.ts#L1-L39` — wrapper `ReadableStream`
  yang menangkap error baca dan menutup controller tanpa unhandled rejection;
  berguna persis untuk route handler streaming.
- `adopt/OpenRouterTeam-ai-sdk-provider/src/schemas/error-response.ts#L32-L100` (`extractErrorMessage`) —
  menggali `error.metadata.raw` (string JSON / objek bersarang) karena
  `error.message` OpenRouter sering generik "Provider returned error" (`#L28-L31`).
- `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/compute-token-usage.ts#L15-L38` + `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/merge-provider-routing.ts#L33-L42`.

**Perlu Adaptasi**
- **Tidak bisa dipakai dari `ai@4`.** Kelas model meng-`implements
  LanguageModelV4` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78`) dan provider men-set
  `specificationVersion = 'v4'` (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L450`), sementara peer yang
  dideklarasikan `"ai": "^7.0.144"` (`adopt/OpenRouterTeam-ai-sdk-provider/package.json#L82`). `ai@4` mengonsumsi
  `LanguageModelV1`; tidak ada adapter V1 di repo ini →
  **TIDAK DITEMUKAN DI KODE**. Untuk speakAI (`ai ^4.0.0`,
  `adopt/bentwnghk-speakAI/package.json#L32`) pilihannya: upgrade speakAI ke
  `ai@7`, atau jangan pakai provider ini.
- Kalau hanya butuh "satu key banyak model", pemakaian minimal:
  `createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY })` lalu
  `openrouter('qwen/qwen2.5-vl-72b-instruct')`; tidak perlu menyentuh `src/**`.
- Untuk usage accounting di stream, **set `compatibility: 'strict'`**: field
  `stream_options.include_usage` hanya dikirim saat strict
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L678-L689`). Instance default `openrouter` sudah strict
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L474-L476`) tetapi `createOpenRouter()` default
  `'compatible'` (`#L288-L289`).

**Jebakan / Hidden Dependency / Mismatch**
- **ESM-only + `node >=22.3.0`** (`adopt/OpenRouterTeam-ai-sdk-provider/tsup.config.ts#L16`, `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L93-L95`).
  Docker standalone harus Node 22; CJS `require()` tidak tersedia.
- **`undici` adalah satu-satunya runtime dependency** (`adopt/OpenRouterTeam-ai-sdk-provider/package.json#L57-L59`),
  jadi bundle Next akan menarik undici walau runtime Node sudah punya `fetch`.
- **Error HTTP 200**: OpenRouter mengembalikan kegagalan provider sebagai 200
  dengan payload `error` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L345-L362`) atau error per-choice
  (`#L375-L390`). Efeknya ke fallback berbasis status code: `APICallError` itu
  ber-`statusCode: 200`, sehingga `defaultShouldRetryThisError` di remorses
  **tidak** menganggapnya retryable (lihat repo berikutnya).
- **`reasoning_details` signature stripping**: entri tanpa `signature` untuk
  format `anthropic-claude-v1`/`google-gemini-v1` dibuang sebelum dikirim balik
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/convert-to-openrouter-chat-messages.ts#L344-L371`), plus dedup
  lintas pesan (`#L373-L387`). Kalau aplikasi menyimpan history di Postgres dan
  membuang `providerOptions`, multi-turn Claude/Gemini akan error.
- **Klaim riset:** "Menyediakan akses ... 300+ model" —
  **TIDAK DITEMUKAN DI KODE** (jumlah model adalah properti layanan, bukan konstanta
  di repo; tidak ada daftar model).
- **Klaim riset:** "**100% wajib untuk jalur fallback**" →
  **MISMATCH untuk speakAI**: `ai@4` tidak bisa memuat model V4
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L79` vs `adopt/bentwnghk-speakAI/package.json#L32`).
  **VERIFIED untuk app baru** yang memakai `ai@7`
  (`adopt/vercel-ai-chatbot/package.json#L40`).
- **Klaim riset:** "Factory `createOpenRouter({ apiKey })`" → **VERIFIED**
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L277-L298`).
- **Klaim riset:** "`providerOptions.openrouter.provider` untuk menentukan urutan
  fallback internal di sisi OpenRouter" → **VERIFIED**: `doGenerate`/`doStream`
  membaca `providerOptions.openrouter.provider` dan menggabungkannya
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L301-L311`, `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/merge-provider-routing.ts#L33-L42`),
  lalu mengirimnya sebagai field `provider` (`#L323`).
- **Klaim riset:** "tool streaming yang identik dengan antarmuka `@ai-sdk/google`"
  → **VERIFIED secara struktur**: bagian stream yang di-emit adalah tipe V4
  standar `tool-input-start`/`tool-input-delta`/`tool-input-end`/`tool-call`
  (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L1163-L1173`, `#L1332-L1351`), bukan format khusus provider.
- **Klaim cross-check:** lisensi Apache-2.0 → **VERIFIED** (`adopt/OpenRouterTeam-ai-sdk-provider/LICENSE#L1-L3`,
  `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L5`). "AS-IS (opsional) `npm i @openrouter/ai-sdk-provider`" →
  **MISMATCH sebagian**: butuh `ai ^7.0.144` + Node ≥22.3, bukan drop-in ke
  proyek ai@4.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `OPENROUTER_API_KEY` | `adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L294-L298` (via `loadApiKey({ environmentVariableName: 'OPENROUTER_API_KEY' })`) | ya, kecuali `options.apiKey` diisi | dibaca oleh `loadApiKey` milik `@ai-sdk/provider-utils` (di luar repo) |
| `OPENROUTER_API_KEY` | `adopt/OpenRouterTeam-ai-sdk-provider/src/facade.ts#L74-L78` | ya untuk class `OpenRouter` deprecated | nama env sama, dibaca ulang per request |

Tidak ada `process.env` lain di `src/**`; satu-satunya hit lain ada di skrip
CI `adopt/OpenRouterTeam-ai-sdk-provider/scripts/check-consumer-types.mjs#L268` dan `#L444` (`KEEP_CONSUMER_DIR`).

Eksternal: HTTPS ke `https://openrouter.ai/api/v1` (`adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts#L280-L282`)
dan `https://openrouter.ai/api/alpha` untuk `decisionModel`
(`#L284-L286`, `#L352-L356`). Tidak ada DB, Redis, atau port lokal.

VERDICT: **ADOPT WITH ADAPTATION** — provider resmi, Apache-2.0, 1 dependency
runtime, tetapi mengunci proyek ke `ai@7` + Node ≥22.3 (ESM-only), jadi speakAI
(`ai@4`) harus upgrade dulu. File paling berguna: `src/utils/map-finish-reason.ts`.

---

## remorses-ai-fallback

**License:** `adopt/remorses-ai-fallback/LICENSE#L1-L3` — MIT (`adopt/remorses-ai-fallback/package.json#L22`
`"license": "MIT"`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| nama paket | `ai-fallback` | `adopt/remorses-ai-fallback/package.json#L2` |
| versi | `3.0.0` | `adopt/remorses-ai-fallback/package.json#L3` |
| deskripsi | "Automatically switch AI SDK model provider when one of the providers has downtime" | `adopt/remorses-ai-fallback/package.json#L4` |
| tipe modul | `"type": "module"`, `main: dist/index.js` | `adopt/remorses-ai-fallback/package.json#L5-L7` |
| spesifikasi model | `LanguageModelV4` + `specificationVersion = 'v4'` | `adopt/remorses-ai-fallback/src/index.ts#L1-L7`, `adopt/remorses-ai-fallback/src/index.ts#L112-L113` |
| peer deps | `@ai-sdk/provider >=4.0.0`, `@ai-sdk/provider-utils >=5.0.0` | `adopt/remorses-ai-fallback/package.json#L26-L29` |
| devDeps kunci | `@ai-sdk/provider 4.0.0`, `@ai-sdk/provider-utils 5.0.1`, `ai 7.0.4`, `zod ^4.1.8` | `adopt/remorses-ai-fallback/package.json#L30-L41` |
| runtime deps | **tidak ada** (`dependencies` absen dari package.json) | `adopt/remorses-ai-fallback/package.json#L24-L42` |
| engines | `node >=22` | `adopt/remorses-ai-fallback/package.json#L23-L25` |
| build | `tsc` (bukan bundler), `outDir: dist`, `rootDir: src` | `adopt/remorses-ai-fallback/package.json#L10`, `adopt/remorses-ai-fallback/tsconfig.json#L19-L20` |
| scripts | `build: "tsc"`, `prepublishOnly: "pnpm build"`, `test: "doppler run -- vitest"`, `watch: "tsc -w"` | `adopt/remorses-ai-fallback/package.json#L9-L14` |
| files published | `dist`, `src`, `esm` | `adopt/remorses-ai-fallback/package.json#L15-L19` |
| total kode | 951 baris (`src/index.ts` 332, `src/mock-model.ts` 75, `src/index.test.ts` 544) | `wc -l` |

### 2. File Kode yang Dibaca Utuh

Path di tabel ini relatif terhadap `adopt/remorses-ai-fallback/`.

| path | baris | catatan |
|---|---|---|
| `src/index.ts` | 332 | seluruh algoritma fallback (satu file) |
| `src/mock-model.ts` | 75 | `MockLanguageModelV4` untuk test |
| `src/index.test.ts` | 544 | 12 test (`^test(`), termasuk 4 test stream fallback |
| `package.json` | 43 | |
| `tsconfig.json` | 22 | |
| `.changeset/config.json` | 11 | rilis |
| `LICENSE` | 21 | MIT |

Tidak ada file lain di repo (selain `README.md`, `CHANGELOG.md`,
`pnpm-lock.yaml` yang bukan sumber perilaku). **100% kode dibaca.**

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. `createFallback(settings)` hanya `new FallbackModel(settings)`
   (`adopt/remorses-ai-fallback/src/index.ts#L22-L24`). **Tidak ada `withFallback`** di repo →
   TIDAK DITEMUKAN DI KODE.
2. `Settings` = `{ models, retryAfterOutput?, modelResetInterval?,
   shouldRetryThisError?, onError? }` (`adopt/remorses-ai-fallback/src/index.ts#L9-L15`); tiap elemen
   `models` boleh `LanguageModelV4` langsung atau
   `{ model, providerOptions }` (`#L17-L20`).
3. Konstruktor: `modelResetInterval` default `3 * 60 * 1000` = **180.000 ms**, dan
   `retryAfterOutput` default `true` (`adopt/remorses-ai-fallback/src/index.ts#L130-L138`). Model kosong
   langsung `throw new Error('No models available in settings')` (`#L135-L137`).
4. `checkAndResetModel()` dipanggil di awal `doGenerate`/`doStream`: kalau sudah
   lewat interval dan index ≠ 0, kembali ke model 0 (`#L154-L163`, `#L219`,
   `#L226`).
5. `retry(fn)` (`#L170-L198`): `do { return await fn() } catch { ... }`.
   Error diperiksa `shouldRetryThisError ?? defaultShouldRetryThisError`
   (`#L180-L185`); bila tidak retryable → `throw`. Bila retryable →
   `await onError(error, this.modelId)` (`#L187-L189`) → `switchToNextModel()`
   (`#L165-L168`, round-robin modulo panjang array) → kalau index kembali ke
   `initialModel` → `throw lastError` (`#L192-L195`).
6. `doGenerate` hanya membungkus `retry()` di sekitar
   `currentModel.doGenerate(optionsForCurrentModel(options))`
   (`#L218-L223`); `providerOptions` per-model di-merge dengan providerOptions
   call (`#L92-L110`, `#L200-L216`).
7. `doStream` (`#L225-L331`): setelah `retry()` mendapat `result`, stream dibungkus
   `ReadableStream` baru. Loop `reader.read()`:
   - jika chunk **belum ada output** dan `'error' in value` dan error retryable →
     `throw error` (`#L253-L263`);
   - chunk lain di-`enqueue` dan `hasStreamedAny = true` untuk semua tipe selain
     `stream-start` (`#L266-L270`);
   - di `catch`: `onError`, lalu **jika `!hasStreamedAny || retryAfterOutput`** →
     `switchToNextModel()`, guard `currentModelIndex === 0` → `controller.error`,
     kalau tidak **panggil `self.doStream(options)` dari awal** dan salin seluruh
     stream model berikutnya ke controller yang sama (`#L281-L311`).

```mermaid
flowchart TD
  A["doStream(options)"] --> B["checkAndResetModel()"]
  B --> C["retry: currentModel.doStream()"]
  C -->|"ok"| D["baca chunk"]
  D -->|"chunk error & belum ada output & retryable"| E["throw"]
  D -->|"selesai"| F["controller.close()"]
  E --> G["catch: onError + switchToNextModel"]
  G -->|"index !== 0"| H["doStream(options) rekursif, salin stream model baru"]
  G -->|"index === 0"| I["controller.error(error)"]
  H --> D
```

**Kelas error yang ditangani** (`defaultShouldRetryThisError`,
`adopt/remorses-ai-fallback/src/index.ts#L61-L80`):
- `statusCode` numerik di `[401, 403, 408, 409, 413, 429, 498, 500]` atau
  `statusCode > 500` (`#L26-L35`, `#L62-L69`);
- fallback substring pada `error.message` terhadap 21 string:
  `overloaded`, `service unavailable`, `bad gateway`, `too many requests`,
  `internal server error`, `gateway timeout`, `rate_limit`, `rate limit`,
  `wrong-key`, `unexpected`, `capacity`, `timeout`, `server_error`, `429`, `500`,
  `502`, `503`, `504` (`#L37-L59`, `#L71-L74`);
- kalau tidak ada `message`, `JSON.stringify(error)` dicocokkan ke daftar yang sama
  (`#L75-L78`).

Yang **tidak** dipakai: tidak ada `instanceof APICallError`, tidak ada
pemeriksaan `finishReason`, tidak ada pemeriksaan kode error AI SDK
(`NoContentGeneratedError`, `InvalidResponseDataError`, dst).

**Tool-call preservation:** tidak ada kode yang menyentuh `tool-call`,
`tool-input-*`, atau `content` — seluruh `LanguageModelV4StreamPart`/hasil
`doGenerate` diteruskan apa adanya (`#L266`, `#L324-L329`). Tool call aman
selama model fallback mengirim format yang sama.

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `createFallback` + `Settings` (`adopt/remorses-ai-fallback/src/index.ts#L9-L24`) — jalan apa adanya di
  `ai@7` (peer `@ai-sdk/provider >=4.0.0`, `#L26-L29`).
- `defaultShouldRetryThisError` (`#L61-L80`) — daftar status code + substring,
  bisa dipakai ulang sebagai `shouldRetryThisError` kustom.
- `mergeProviderOptions` (`#L92-L110`) — merge dangkal per-provider, berguna kalau
  primary Gemini butuh `thinkingConfig` berbeda dari fallback.

**Perlu Adaptasi**
- Tidak ada adaptasi versi: repo ini **sudah** V4 (`adopt/remorses-ai-fallback/src/index.ts#L112-L113`),
  jadi `ai@7` + `@ai-sdk/provider@4.x` langsung cocok. Yang perlu disesuaikan hanya
  cara memanggil di route handler:
  `const gateway = createFallback({ models: [google('gemini-2.5-flash'),
  openrouter('qwen/qwen2.5-vl-72b-instruct')], modelResetInterval: 60_000,
  onError: log })` lalu `streamText({ model: gateway, ... })`.
- **State disimpan di instance**: `currentModelIndex` dan `lastModelReset` adalah
  field instance (`#L126-L128`). Kalau `createFallback()` diletakkan di module
  scope route handler, satu proses Docker berbagi index antar semua request —
  request A yang kena 429 memindahkan model untuk request B yang sedang jalan.
  Untuk satu proses, buat instance per request (murah, tidak ada I/O di
  konstruktor `#L130-L138`).
- `retryAfterOutput: true` (default) berarti teks yang sudah terkirim ke klien
  **diikuti** teks model kedua mulai dari awal; `textStream` akan berisi
  `"partial" + "jawaban model 2"` tanpa penanda. Test membuktikan fallback
  berjalan setelah output (`adopt/remorses-ai-fallback/src/index.test.ts#L138-L188`) tetapi hanya meng-assert
  `expect(text).toBeTruthy()` (`#L186`), bukan tidak ada duplikasi. Untuk chat UI,
  set `retryAfterOutput: false` supaya error dilempar setelah token pertama.

**Jebakan / Hidden Dependency / Mismatch**
- **`retryAfterOutput` default `true`** (`#L129-L133`) → duplikasi teks
  (lihat di atas). Ini perilaku paling berbahaya untuk UI streaming.
- **Guard wrap-around memakai `=== 0`, bukan `initialModel`** di jalur stream
  (`#L284-L288`, ada komentar `// TODO should be initialModel instead?`).
  Kalau fallback dimulai dari index 1, ia akan memutar seluruh array sampai index
  0, bukan sampai model awal.
- **Error 200 OpenRouter tidak di-fallback**: `APICallError` dengan
  `statusCode: 200` (dibuat di `adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L351-L361`)
  tidak ada di `retryableStatusCodes` dan pesannya sering tidak memuat substring
  di `retryableErrors` → rantai "OpenRouter sebagai fallback" bisa berhenti di
  OpenRouter tanpa mencoba model berikutnya.
- **401/403 dianggap retryable** (`#L26-L27`) — API key salah akan memindahkan
  model secara diam-diam, menutupi miskonfigurasi.
- **Tidak ada dukungan embedding/image/speech/transcription**: hanya
  `LanguageModelV4` (`#L112`), jadi SPOF embedding `pgvector` **tidak** tertutup
  oleh repo ini.
- **`vertex`/`google` tidak di-hardcode**: tidak ada URL, tidak ada key, tidak ada
  provider spesifik di `src/**` — semua lewat model yang di-inject.
- **Klaim riset:** "`modelResetInterval` (otomatis mencoba kembali Gemini Primary
  setelah cooldown **60 detik**)" → **MISMATCH pada default**: default 180.000 ms
  (`adopt/remorses-ai-fallback/src/index.ts#L132`). Angka 60 detik hanya benar jika aplikasi mengirim
  `modelResetInterval: 60000` seperti di contoh blueprint.
- **Klaim riset:** pola `createFallback({ models: [...], onError,
  modelResetInterval: 60000 })` → **VERIFIED** sebagai signature
  (`adopt/remorses-ai-fallback/src/index.ts#L9-L24`).
- **Klaim riset / cross-check:** "`ai-fallback` v3 untuk AI SDK v7" → **VERIFIED**
  (`adopt/remorses-ai-fallback/package.json#L3`, `#L38`, `adopt/remorses-ai-fallback/src/index.ts#L1-L7`).
- **Klaim riset:** "Lisensi MIT" (untuk remorses tidak eksplisit di riset, tapi
  cross-check menyebut MIT) → **VERIFIED** (`adopt/remorses-ai-fallback/LICENSE#L1-L3`, `adopt/remorses-ai-fallback/package.json#L22`).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | `src/index.ts` dan `src/mock-model.ts` **tidak membaca env sama sekali** |

Satu-satunya `process.env` ada di test: `OPENAI_KEY` (`adopt/remorses-ai-fallback/src/index.test.ts#L16`) dan
`ANTHROPIC_API_KEY` (`#L20`). Tidak ada jaringan/DB/port di kode library; semua
I/O terjadi di dalam model yang di-inject.

VERDICT: **ADOPT WITH ADAPTATION** — satu file 332 baris, MIT, tanpa dependency
runtime dan sudah V4/ai@7, tetapi default `retryAfterOutput: true` menduplikasi
teks yang sudah terkirim dan state index-nya dibagi antar request bila instance
ditaruh di module scope. File paling berguna: `src/index.ts`.

---

## nakasyou-ai-fallback

**License:** `adopt/nakasyou-ai-fallback/LICENSE#L1-L3` — MIT
("Copyright (c) 2025 Shotaro Nakamura").

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| nama paket | `@ns/ai-fallback` (JSR, bukan npm) | `adopt/nakasyou-ai-fallback/deno.json#L2` |
| versi | `0.2.0` | `adopt/nakasyou-ai-fallback/deno.json#L3` |
| entry | `"exports": "./mod.ts"` | `adopt/nakasyou-ai-fallback/deno.json#L4` |
| runtime | Deno (`deno.json` + `deno.lock`), bukan Node/npm | `adopt/nakasyou-ai-fallback/deno.json#L1-L14`, `adopt/nakasyou-ai-fallback/.github/workflows/check.yml#L14-L22` |
| spesifikasi model | `LanguageModelV2` / `EmbeddingModelV2` / `ImageModelV2` / `SpeechModelV2` / `TranscriptionModelV2`, `specificationVersion: 'v2'` | `adopt/nakasyou-ai-fallback/mod.ts#L17-L23`, `adopt/nakasyou-ai-fallback/mod.ts#L46` |
| dependency `@ai-sdk/provider` | `npm:@ai-sdk/provider@^2.0.0` | `adopt/nakasyou-ai-fallback/deno.json#L10` |
| dependency test | `jsr:@std/assert@^1.0.12`, `jsr:@std/testing@^1.0.11` | `adopt/nakasyou-ai-fallback/deno.json#L11-L12` |
| formatter | `"semiColons": false`, `"singleQuote": true` | `adopt/nakasyou-ai-fallback/deno.json#L5-L8` |
| scripts | tidak ada `package.json`; CI menjalankan `deno lint`, `deno fmt --check`, `deno test -A` | `adopt/nakasyou-ai-fallback/.github/workflows/check.yml#L14-L21` |
| total kode | 307 baris (`mod.ts` 173, `utils.ts` 62, `utils.test.ts` 72) | `wc -l` |

### 2. File Kode yang Dibaca Utuh

Path di tabel ini relatif terhadap `adopt/nakasyou-ai-fallback/`.

| path | baris | catatan |
|---|---|---|
| `mod.ts` | 173 | lima factory `combine*Models` |
| `utils.ts` | 62 | `modelManager` (algoritma skor) |
| `utils.test.ts` | 72 | 4 test perilaku `modelManager` |
| `deno.json` | 14 | |
| `deno.lock` | 112 | pinning dependency |
| `LICENSE` | 21 | MIT |
| `.github/workflows/check.yml` | 30 | lint/fmt/test |
| `.github/workflows/publish.yml` | 19 | publish JSR |

**100% kode dibaca** (tidak ada file `.ts` lain di repo).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. Lima export: `combineLanguageModels` (`adopt/nakasyou-ai-fallback/mod.ts#L31`),
   `combineEmbeddingModels` (`#L80`), `combineTranscriptionModels` (`#L112`),
   `combineImageModels` (`#L131`), `combineSpeechModels` (`#L161`).
   Masing-masing memanggil `modelManager(models)` (`#L34`, `#L83`, `#L115`,
   `#L133`, `#L163`) dan mengembalikan objek literal ber-`modelId: 'combined'`,
   `provider: 'combined'`, `specificationVersion: 'v2'` (`#L43-L47`).
2. `modelManager` (`adopt/nakasyou-ai-fallback/utils.ts#L29-L61`) membuat `states` = `{ model, score: 1 }`
   per model (`#L30-L33`), lalu mengembalikan fungsi async yang:
   - mengiterasi `states` berurutan (`#L38`);
   - sukses → `state.score *= 0.7`, return hasil (`#L41-L43`),
   - gagal → `state.score *= 1.5`, simpan `lastErr`;
     **kecuali** `err instanceof APICallError && err.statusCode === 400` → langsung
     `throw` tanpa mencoba model berikutnya (`#L47-L49`);
   - semua gagal → `throw lastErr` (`#L53`);
   - `finally`: semua `score *= 0.9` lalu `states.sort((a,b) => a.score - b.score)`
     (`#L55-L59`) → model yang sering gagal pindah ke belakang untuk request
     berikutnya.
3. `combineLanguageModels.doGenerate` (`adopt/nakasyou-ai-fallback/mod.ts#L48-L56`): memanggil
   `model.doGenerate(init)`; kalau `generated.finishReason === 'error'` → `throw
   null` untuk memicu model berikutnya.
4. `combineLanguageModels.doStream` (`#L57-L71`): `response.stream.tee()`, lalu
   **membaca satu chunk pertama** dari cabang B; kalau `first.value?.type ===
   'error'` → `throw null`. Cabang A dikembalikan sebagai `response.stream`.

```mermaid
flowchart TD
  A["combineLanguageModels([m1,m2,m3])"] --> B["modelManager: states score=1"]
  B --> C["callback(state.model) berurutan"]
  C -->|"sukses"| D["score *= 0.7, return"]
  C -->|"gagal"| E{"APICallError 400?"}
  E -->|"ya"| F["throw (tanpa fallback)"]
  E -->|"tidak"| G["score *= 1.5, lanjut model berikut"]
  G --> C
  C -->|"semua gagal"| H["throw lastErr"]
  D --> I["finally: score *= 0.9 + sort ascending"]
```

**Kelas error yang ditangani:** hanya `APICallError` dengan `statusCode === 400`
sebagai *pengecualian* (tidak di-fallback). Semua error lain — termasuk 401, 404,
500, error jaringan, dan `Error` biasa — di-fallback tanpa pemeriksaan tipe
(`adopt/nakasyou-ai-fallback/utils.ts#L44-L50`). Tidak ada daftar status retryable.

**Streaming:** hanya chunk **pertama** yang diperiksa (`adopt/nakasyou-ai-fallback/mod.ts#L63-L67`). Error
yang datang setelah chunk pertama tidak memicu fallback sama sekali.

**Tool-call preservation:** tidak ada kode yang menyentuh isi stream; objek
`response` diteruskan (`adopt/nakasyou-ai-fallback/mod.ts#L69`), jadi tool-call utuh **jika** tidak ada error.

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- Tidak ada yang bisa di-copy sebagai dependency: seluruh repo adalah
  `LanguageModelV2` + `specificationVersion: 'v2'` (`adopt/nakasyou-ai-fallback/mod.ts#L17-L23`, `#L46`),
  sementara `ai@7` menuntut V4 (bandingkan `adopt/remorses-ai-fallback/src/index.ts#L112-L113`
  dan `adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L79`).
- Yang layak diambil hanya **idenya**, 30 baris: `modelManager` (`adopt/nakasyou-ai-fallback/utils.ts#L29-L61`)
  — skor naik/turun + sort, sehingga model yang sehat dipakai lebih dulu pada
  request berikutnya.

**Perlu Adaptasi (port manual ke V4)**
1. Ganti tipe `LanguageModelV2` → `LanguageModelV4` dan `specificationVersion`
   `'v2'` → `'v4'` (`adopt/nakasyou-ai-fallback/mod.ts#L17-L23`, `#L46`).
2. `finishReason` di V4 adalah objek `{ unified, raw }` (lihat
   `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/map-finish-reason.ts#L31-L38`),
   jadi `generated.finishReason === 'error'` (`adopt/nakasyou-ai-fallback/mod.ts#L51`) harus jadi
   `generated.finishReason.unified === 'error'`.
3. `ImageModelV4.maxImagesPerCall` berupa angka
   (`adopt/OpenRouterTeam-ai-sdk-provider/src/image/index.ts#L46`), bukan fungsi
   async seperti `adopt/nakasyou-ai-fallback/mod.ts#L139-L149`.
4. `supportedUrls` V4 boleh `Record<string, RegExp[]> | PromiseLike<...>`
   (`adopt/remorses-ai-fallback/src/index.ts#L115-L119`), jadi pola promise di
   `adopt/nakasyou-ai-fallback/mod.ts#L35-L42` masih valid.
5. Ganti `throw null` (`adopt/nakasyou-ai-fallback/mod.ts#L52`, `#L66`) dengan error asli — saat ini semua
   model gagal berarti pemanggil menerima `null` yang dilempar, bukan
   `APICallError`, sehingga logging/telemetry kehilangan penyebab (test bahkan
   meng-assert perilaku ini: `adopt/nakasyou-ai-fallback/utils.test.ts#L70` `Promise.reject(null)`).

**Jebakan / Hidden Dependency / Mismatch**
- **Deno/JSR**: `deno.json` + `import` `npm:@ai-sdk/provider@^2.0.0`
  (`adopt/nakasyou-ai-fallback/deno.json#L2-L10`) — tidak bisa `npm i` di Next.js; harus disalin.
- **Hanya chunk pertama diperiksa** (`adopt/nakasyou-ai-fallback/mod.ts#L63-L67`) — kegagalan mid-stream
  tidak di-fallback, berbeda dari remorses yang memeriksa setiap chunk sampai
  output pertama dan bisa me-restart setelah output.
- **`tee()` tanpa cancel**: cabang B dibaca satu chunk lalu reader tidak pernah
  di-`cancel()`/`releaseLock()` (`adopt/nakasyou-ai-fallback/mod.ts#L60-L67`) → cabang B menahan buffer
  seluruh stream untuk sisa hidup response.
- **`throw null`** menghapus tipe error (`adopt/nakasyou-ai-fallback/mod.ts#L52`, `#L66`) — kontrak
  `onError`/observability rusak.
- **Skor global per instance**: `states` dibuat sekali di `modelManager`
  (`adopt/nakasyou-ai-fallback/utils.ts#L30-L33`), jadi health-scoring bertahan lintas request — bagus untuk
  satu proses, tetapi di Next.js dev/hot-reload atau multi-replica tiap instance
  punya urutannya sendiri.
- **Klaim riset:** "`combineEmbeddings` & `combineTranscriptions`" →
  **MISMATCH nama**: export sebenarnya `combineEmbeddingModels`
  (`adopt/nakasyou-ai-fallback/mod.ts#L80`) dan `combineTranscriptionModels` (`adopt/nakasyou-ai-fallback/mod.ts#L112`). Fungsinya ada,
  namanya berbeda.
- **Klaim riset / cross-check:** "Lisensi: MIT, via JSR `@ns/ai-fallback`" →
  **VERIFIED** (`adopt/nakasyou-ai-fallback/LICENSE#L1-L3`, `adopt/nakasyou-ai-fallback/deno.json#L2`).
- **Klaim riset:** "menyediakan pola fallback lengkap lintas tipe model:
  Language, Embedding, dan Transcription" → **VERIFIED** (plus Image dan Speech:
  `adopt/nakasyou-ai-fallback/mod.ts#L131`, `#L161`), tetapi semuanya **V2**, bukan V4.
- **Klaim cross-check:** "SKIP — Deno/JSR, duplikat #9" → **VERIFIED** sebagai
  penilaian: 307 baris, V2, dan algoritmanya lebih lemah dari remorses (hanya
  chunk pertama, error dibuang).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | tidak ada `Deno.env` / `process.env` / `import.meta.env` di `mod.ts` atau `utils.ts` |

Eksternal: Deno ≥2 (CI memakai `deno-version: v2.x`,
`adopt/nakasyou-ai-fallback/.github/workflows/check.yml#L17-L19`) dan registry JSR. Tidak ada port, DB, atau
layanan jaringan di kode.

VERDICT: **REFERENCE ONLY** — 307 baris MIT yang bersih, tetapi seluruhnya
`LanguageModelV2` sehingga tidak bisa dipasang di `ai@7`; hanya `modelManager`
(30 baris) yang layak di-port, dan itu pun sudah tercakup remorses. File paling
berguna: `utils.ts`.

---

## Perbandingan Langsung (Batch 3)

| aspek | OpenRouterTeam-ai-sdk-provider | remorses-ai-fallback | nakasyou-ai-fallback |
|---|---|---|---|
| mekanisme | provider resmi: factory → model `LanguageModelV4` → `/chat/completions` | wrapper `FallbackModel implements LanguageModelV4`, round-robin saat error | wrapper `combine*Models`, `modelManager` skor 0.7/1.5 + sort |
| unit fallback | **tidak ada** fallback milik sendiri; hanya routing internal OpenRouter (`provider.order`) `adopt/OpenRouterTeam-ai-sdk-provider/src/utils/merge-provider-routing.ts#L33-L42` | seluruh model dalam `models[]`, index bergeser +1 per error (`adopt/remorses-ai-fallback/src/index.ts#L165-L168`) | seluruh model, urutan ditentukan skor (`adopt/nakasyou-ai-fallback/utils.ts#L55-L59`) |
| kelas error | tidak menangani: melempar `APICallError`/`NoContentGeneratedError`/`InvalidResponseDataError` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L351-L390`, `#L786-L799`) | `statusCode` 401/403/408/409/413/429/498/500/>500 + 21 substring pesan (`adopt/remorses-ai-fallback/src/index.ts#L26-L79`) | hanya `APICallError` 400 sebagai pengecualian (tidak fallback); sisanya fallback (`adopt/nakasyou-ai-fallback/utils.ts#L47-L49`) |
| retry setelah output terkirim | n/a | **ya** bila `retryAfterOutput` (default `true`) → teks ganda (`adopt/remorses-ai-fallback/src/index.ts#L129-L133`, `#L281-L311`) | **tidak** — hanya chunk pertama diperiksa (`adopt/nakasyou-ai-fallback/mod.ts#L63-L67`) |
| streaming | penuh: `stream-start`→`text/reasoning/tool-input/tool-call/source/file`→`finish` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L767-L1441`) | membungkus stream, cek `{type:'error'}`, bisa restart (`adopt/remorses-ai-fallback/src/index.ts#L225-L331`) | `tee()` + baca 1 chunk (`adopt/nakasyou-ai-fallback/mod.ts#L57-L71`) |
| tool-call preservation | eksplisit, difinalisasi di `flush()`, ID unik dipaksa (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L1290-L1363`) | pass-through utuh (`adopt/remorses-ai-fallback/src/index.ts#L266`, `#L324-L329`) | pass-through utuh (`adopt/nakasyou-ai-fallback/mod.ts#L69`) |
| reset ke primary | n/a | `modelResetInterval`, default **180.000 ms** (`adopt/remorses-ai-fallback/src/index.ts#L132`, `#L154-L163`) | tidak ada konsep reset; urutan hanya dari skor |
| dependency runtime | 1 (`undici ^7.29.1`, `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L57-L59`) | 0 (peer `@ai-sdk/provider`, `@ai-sdk/provider-utils`, `adopt/remorses-ai-fallback/package.json#L26-L29`) | 0 runtime npm; `@ai-sdk/provider ^2.0.0` via Deno (`adopt/nakasyou-ai-fallback/deno.json#L10`) |
| lisensi | Apache-2.0 (`adopt/OpenRouterTeam-ai-sdk-provider/LICENSE#L1-L3`) | MIT (`adopt/remorses-ai-fallback/LICENSE#L1-L3`) | MIT (`adopt/nakasyou-ai-fallback/LICENSE#L1-L3`) |
| LOC kode (non-test) | 8.124 | 407 (`index.ts` 332 + `mock-model.ts` 75) | 235 (`mod.ts` 173 + `utils.ts` 62) |
| versi AI SDK | `LanguageModelV4`, peer `ai ^7.0.144` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L78-L79`, `adopt/OpenRouterTeam-ai-sdk-provider/package.json#L82`) | `LanguageModelV4`, dev `ai 7.0.4` (`adopt/remorses-ai-fallback/src/index.ts#L112-L113`, `adopt/remorses-ai-fallback/package.json#L38`) | `LanguageModelV2` (`adopt/nakasyou-ai-fallback/mod.ts#L17-L23`, `#L46`) |
| bisa dipakai dari `ai@4` (speakAI) | **tidak** | **tidak** | **tidak** |

### Adaptasi persis untuk `ai@7` + Next.js App Router route handler

| repo | langkah | hasil |
|---|---|---|
| OpenRouter | `pnpm add @openrouter/ai-sdk-provider` + `ai@^7.0.144` + Node 22.3; `const openrouter = createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY, compatibility: 'strict' })` di `src/lib/ai/gateway.ts`; panggil `streamText({ model: openrouter('qwen/qwen2.5-vl-72b-instruct') })` lalu `result.toUIMessageStreamResponse()` | jalan tanpa patch; jangan taruh `compatibility` default (`'compatible'`) kalau butuh `stream_options.include_usage` (`adopt/OpenRouterTeam-ai-sdk-provider/src/chat/index.ts#L678-L689`) |
| remorses | `pnpm add ai-fallback` (peer `@ai-sdk/provider >=4.0.0`); buat `createFallback` **per request** di dalam handler, set `retryAfterOutput: false`; `onError` → `console.error`/Phoenix span | jalan tanpa patch; satu-satunya risiko sisa adalah `currentModelIndex` bersama bila instance di module scope |
| nakasyou | tidak bisa dipasang: port `modelManager` ke `LanguageModelV4` (ganti tipe + `specificationVersion: 'v4'` + `finishReason.unified`), atau pakai remorses | perlu tulis ulang ~30-60 baris |

### Rekomendasi urutan implementasi

1. `remorses-ai-fallback` sebagai lapisan Anti-SPOF (satu file, tanpa dep,
   `ai@7`), dengan `retryAfterOutput: false` dan instance per request.
2. `OpenRouter` sebagai model fallback di dalam daftar itu, bukan sebagai
   pengganti library fallback — ia tidak melakukan fallback sendiri.
3. `nakasyou` dilewati; hanya idenya (health score) yang relevan dan sudah ada
   padanan yang lebih aman di remorses (`modelResetInterval`).

## Batch 3 — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| OpenRouterTeam-ai-sdk-provider | ADOPT WITH ADAPTATION | Apache-2.0 | `LanguageModelV4` + `ai ^7.0.144` + Node ≥22.3 ESM-only → speakAI (`ai@4`) harus upgrade | `src/utils/map-finish-reason.ts` |
| remorses-ai-fallback | ADOPT WITH ADAPTATION | MIT | `retryAfterOutput` default `true` → duplikasi teks setelah fallback; index state dibagi antar request | `src/index.ts` |
| nakasyou-ai-fallback | REFERENCE ONLY | MIT | seluruhnya `LanguageModelV2`, tidak bisa dipasang di `ai@7` | `utils.ts` |
