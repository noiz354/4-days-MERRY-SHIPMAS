# OpenRouterTeam-ai-sdk-provider

**Niche:** Provider resmi OpenRouter untuk **Vercel AI SDK**: satu paket TypeScript yang membuat `createOpenRouter({apiKey})` bisa dipakai seperti provider model biasa (`openrouter("openai/gpt-4o")`), padahal di belakangnya satu endpoint OpenRouter yang merutekan ke ratusan model dari banyak vendor. Masalah yang dipecahkan: aplikasi AI SDK tidak perlu menulis adapter per vendor, cukup ganti `modelId`. Ini library npm (community provider), bukan app.

**Stack:** TypeScript, di-build sebagai paket npm; bergantung pada interface `LanguageModelV2`/`ImageModelV2` AI SDK (dilihat dari tipe `doGenerate`/`doStream`). Test: unit Vitest (`src/**/*.test.ts`) + suite `e2e/` yang menembak API nyata. Konfigurasi lewat `OpenRouterChatSettings`, `OpenRouterCompletionSettings`, dll.

**Entry point:** `src/provider.ts:277` (`createOpenRouter`, 99 pemanggil) → factory provider; method `languageModel`/`completion` (`src/provider.ts:81-86`) dan model lain: `embeddingModel` (`:109`), `imageModel` (`:135`), `videoModel` (`:151`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `createOpenRouter` | `src/provider.ts:277` | Factory provider + settings (apiKey, headers, baseURL) |
| `OpenRouterProvider` | `src/provider.ts:71` | Interface provider (overload per jenis model) |
| `createChatModel` | `src/provider.ts:310` | Bangun model chat dari `modelId` |
| `createImageModel` / `createVideoModel` / `createSpeechModel` | `src/provider.ts:365` / `:389` / `:413` | Model non-teks |
| `createLanguageModel` | `src/provider.ts:425` | Model bahasa generik |
| `doGenerate` | `src/chat/index.ts:283` | Chat non-streaming → response AI SDK |
| `doStream` | `src/chat/index.ts:634` | Chat streaming; 9 pemanggil + 8 test regresi |
| `ReasoningDetailUnion` | `src/schemas/reasoning-details.ts:56` | Skema detail reasoning (text/summary/encrypted); 14 pemanggil |
| `ReasoningDetailType` | `src/schemas/reasoning-details.ts:5` | Enum jenis reasoning chunk |
| duplicate tracker | `src/utils/reasoning-details-duplicate-tracker.ts` | Cegah reasoning terkirim dobel saat streaming |
| `OpenRouterUsageAccounting` | dirujuk di `src/chat/index.ts` | Biaya/token per respons (khas OpenRouter) |

**Alur kerja singkat:**
1. App memanggil `createOpenRouter({apiKey, headers?})(modelId, settings)` (`provider.ts:277` → `createChatModel` `:310`).
2. AI SDK memanggil `doGenerate` (`chat/index.ts:283`) atau `doStream` (`:634`).
3. Pesan AI SDK dikonversi ke format OpenRouter (`src/chat/convert-to-openrouter-chat-messages.ts`) termasuk `ReasoningDetailUnion` (`reasoning-details.ts:56`).
4. Respons OpenRouter (termasuk `usage`/cost dan reasoning) dinormalisasi jadi stream/response AI SDK; duplikat reasoning difilter (`utils/reasoning-details-duplicate-tracker.ts`).
5. `createImageModel`/`createVideoModel`/`createSpeechModel` mengulang pola yang sama untuk modalitas lain.

**Yang menarik / gotcha:**
- Satu provider menutup **7 jenis model** (chat, completion, embedding, image, video, speech, reranking, evaluation) — permukaan API besar untuk paket kecil; `OpenRouterEmbeddingSettings` (`types/openrouter-embedding-settings.ts:6`) sampai 11 pemanggil.
- Banyak test adalah **regresi per issue GitHub** (`e2e/issues/issue-413-reasoning-metadata-bloat.test.ts`, `issue-412-mid-stream-termination.test.ts`, `issue-443-eager-input-streaming.test.ts`, `issue-519-streaming-summary-merge.test.ts`) — cara repo mengunci bug streaming yang sulit direproduksi, layak ditiru.
- Detail reasoning punya tiga bentuk (text/summary/encrypted) dan butuh dedup tracker khusus — indikasi stream OpenRouter mengirim metadata berulang; itu sumber "bloat" di issue-413.
- `OpenRouterUsageAccounting` membawa biaya per request, sesuatu yang provider lain biasanya tidak ekspos — cocok untuk billing internal.

**Relevansi untuk Family Travel Co-Pilot:** Adopsi langsung sebagai satu-satunya jalur ke LLM (ganti model tanpa ubah kode, biaya per request terlihat); tiru pola test regresi per issue untuk bug streaming.
