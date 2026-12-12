# nakasyou-ai-fallback

**Niche:** Library kecil untuk AI SDK v5 (`@ai-sdk/provider` v2): membungkus beberapa model jadi satu objek `LanguageModelV2`/`EmbeddingModelV2`/... yang otomatis mencoba model berikutnya saat model pertama gagal. Targetnya developer yang ingin failover antar provider (OpenAI → Gemini) tanpa mengubah kode `generateText`. Ini library, bukan app: seluruh permukaan publiknya ~6 fungsi `combine*`.

**Stack:** TypeScript, Deno (import `./utils.ts` dengan ekstensi `.ts`, gaya JSR), `@ai-sdk/provider` v2, test `utils.test.ts` (Deno test).

**Entry point:** `mod.ts:31` → `combineLanguageModels(models)` mengembalikan objek `{ modelId: 'combined', provider: 'combined', doGenerate, doStream }` yang mendelegasikan ke `modelManager`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `modelManager` | `utils.ts:29-61` | iterator model berurutan + skor, inti strategi fallback |
| `ModelState` | `utils.ts:21-24` | `{ model, score }`, state ranking |
| `Model` | `utils.ts:10-15` | union 5 tipe model AI SDK (language/embedding/transcription/image/speech) |
| `combineLanguageModels` | `mod.ts:31-73` | wrap `doGenerate`/`doStream` + agregasi `supportedUrls` |
| `combineEmbeddingModels` | `mod.ts:80-95` | agregasi `supportsParallelCalls`, `maxEmbeddingsPerCall` |
| `combineTranscriptionModels`/`combineImageModels`/`combineSpeechModels` | `mod.ts` (blok berikutnya) | varian per tipe model, pola sama |

**Alur kerja singkat:**
1. User memanggil `combineLanguageModels([openai(...), google(...)])` (`mod.ts:31-33`).
2. Dibuat `manager = modelManager(models)` (`mod.ts:34`), tiap model mulai `score: 1` (`utils.ts:30-33`).
3. AI SDK memanggil `doGenerate`/`doStream`; manager mencoba model satu per satu (`utils.ts:38-51`).
4. Sukses → `score *= 0.7` lalu return; gagal → `score *= 1.5`, simpan `lastErr`, lanjut (`utils.ts:42-46`).
5. `finally`: semua skor `*= 0.9` lalu di-sort ascending (`utils.ts:54-60`) — model paling sehat dicoba lebih dulu di panggilan berikutnya.
6. `doGenerate` mengubah `finishReason === 'error'` jadi throw untuk memicu fallback (`mod.ts:51-53`); `doStream` mem-`tee()` stream dan membaca chunk pertama untuk mendeteksi `type === 'error'` (`mod.ts:57-70`).

**Yang menarik / gotcha:**
- `throw null` dipakai sebagai sinyal "coba model berikutnya" (`mod.ts:52`, `mod.ts:66`) — bukan `Error`, jadi stack trace hilang; kalau semua model gagal, `throw lastErr` bisa melempar `null` (`utils.ts:53`).
- Hanya `APICallError` 400 yang langsung dilempar tanpa fallback (`utils.ts:47-49`) — asumsi 400 = request salah (bukan masalah provider).
- Skor bersifat proses-lokal dan tidak pernah di-reset ke 1, hanya dikali 0.7/1.5/0.9 (`utils.ts:42-46`, `:56`) — drift jangka panjang tidak dijaga.
- `doStream` mengonsumsi satu chunk dari `streamB` hanya untuk cek error lalu membuangnya (`mod.ts:64-67`); chunk itu tidak dikembalikan, aman karena `tee()`.
- Test hanya untuk `utils.ts` (`utils.test.ts`); 5 fungsi `combine*` di `mod.ts` tanpa test (blast radius hanya menyebut `Model` → `utils.test.ts`).

**Relevansi untuk Family Travel Co-Pilot:** Tiru langsung idenya (skor 0.7/1.5 untuk urutan provider LLM + teeing stream untuk deteksi error); jangan tiru `throw null`. Bandingkan dengan `remorses-ai-fallback` yang memilih pendekatan berbeda.
