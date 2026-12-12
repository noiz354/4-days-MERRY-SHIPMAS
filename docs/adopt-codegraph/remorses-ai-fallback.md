# remorses-ai-fallback

**Niche:** Satu kelas `FallbackModel` yang membungkus daftar model AI SDK menjadi satu `LanguageModelV4`, dengan failover *sticky*: begitu model ke-N gagal, instance berpindah ke model ke-(N+1) dan tetap di sana sampai `modelResetInterval` habis. Targetnya pemakai `generateText`/`streamText` yang mau "pakai Anthropic, kalau limit pindah OpenAI" tanpa menyentuh call site. Library kecil: 1 file inti + 1 mock model.

**Stack:** TypeScript, `@ai-sdk/provider` **v4**, vitest + zod; test memakai `@ai-sdk/openai`, `@ai-sdk/groq`, `@ai-sdk/anthropic`.

**Entry point:** `src/index.ts:22-24` → `createFallback({ models, ... })` hanya membuat `new FallbackModel(settings)`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `Settings` | `src/index.ts:9-15` | `models`, `retryAfterOutput`, `modelResetInterval`, `shouldRetryThisError`, `onError` |
| `FallbackModelSettings` | `src/index.ts:17-20` | `{ model, providerOptions }` — provider options per model |
| `retryableStatusCodes` | `src/index.ts:26-35` | 401/403/408/409/413/429/498/500 (komentar per kode) |
| `retryableErrors` | `src/index.ts:37-59` | 22 substring pesan error ("overloaded", "rate limit", "429", …) |
| `defaultShouldRetryThisError` | `src/index.ts:61-80` | keputusan boleh-failover: cek `statusCode` lalu `message`, fallback `JSON.stringify(error)` |
| `FallbackModel` | `src/index.ts:112-218` | implements `LanguageModelV4`, delegasi `modelId`/`provider`/`supportedUrls` ke `currentModel` (`:115-146`) |
| `currentModelIndex` | `src/index.ts:126` | pointer model aktif, state milik instance |
| `modelResetInterval` | `src/index.ts:132` | default 3 menit, dipakai `checkAndResetModel` (`:154`) |
| `retry` | `src/index.ts:170` | loop failover, 2 caller internal |
| `optionsForCurrentModel` | `src/index.ts:200` | merge `providerOptions` call + per-model (`mergeProviderOptions` `:92-104`) |
| `doGenerate` | `src/index.ts:218` | titik masuk generate, dibungkus `retry` |
| `MockLanguageModelV4` | `src/mock-model.ts:7` | model palsu untuk test |

**Alur kerja singkat:**
1. `createFallback` → `FallbackModel` menyimpan daftar model (`src/index.ts:22-24`, `:130-138`), error kalau daftar kosong.
2. `generateText` memanggil `doGenerate` (`:218`) → `retry` (`:170`).
3. Error diperiksa `shouldRetryThisError`; default: `statusCode` ada di `retryableStatusCodes` atau `> 500`, atau pesan mengandung salah satu `retryableErrors` (`:61-80`).
4. Jika boleh retry, `currentModelIndex` maju → model berikutnya; kalau tidak, error dilempar.
5. `checkAndResetModel` (`:154`) mengembalikan pointer ke model 0 setelah `modelResetInterval` (3 menit) — "coba provider utama lagi".

**Yang menarik / gotcha:**
- Model pilihan **lengket** (state di instance), bukan dipilih ulang per request seperti pendekatan skor di `nakasyou-ai-fallback`; artinya satu instance global = semua request berbagi nasib model yang sama.
- `retryableErrors` berisi substring longgar: `'unexpected'`, `'timeout'`, `'wrong-key'`, dan `'too many requests'` ditulis dua kali (`src/index.ts:41-43`). Error non-transien yang kebetulan memuat kata itu akan memicu failover diam-diam.
- `statusCode > 500` (`:66`) plus `500` di daftar → 500 dan 501+ semuanya retryable.
- `retryAfterOutput` default `true` (`:133`): flag disediakan untuk mengizinkan/mencegah failover setelah output mulai keluar — perlu dibaca manual sebelum dipakai untuk streaming user-facing.
- Test `src/index.test.ts` memanggil API nyata (`createOpenAI`/`createAnthropic` dengan key env, `:15-21`) di samping `MockLanguageModelV4`; test tanpa key akan gagal.
- `retryableStatusCodes`, `retryableErrors`, `getModel`, `getModelProviderOptions` tidak punya test langsung (blast radius: "no tests found within 3 caller hops").

**Relevansi untuk Family Travel Co-Pilot:** Pendekatan `nakasyou` (skor 0.7/1.5, urutan adaptif, per-call) lebih cocok untuk multi-tenant; pendekatan `remorses` cocok kalau mau *sticky* per instance + reset berbasis waktu. Ambil `defaultShouldRetryThisError` hanya setelah mempersempit daftar substring-nya.
