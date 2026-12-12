# vercel-ai-chatbot

**Niche:** Template chatbot produksi dari Vercel: chat multi-model lewat AI Gateway, tool calling (weather, dokumen/artefak), artefak teks/kode/sheet yang bisa diedit di panel samping, voting, riwayat chat privat/publik, auth, dan stream yang bisa di-resume. Target: developer yang butuh starting point Next.js + AI SDK dengan fitur lengkap (bukan demo minimal). Ini repo rujukan paling dekat untuk target Next.js + AI SDK.

**Stack:** TypeScript + Next.js App Router + `ai`/`@ai-sdk/react` (`streamText`, `useChat`) + AI Gateway; Drizzle ORM + PostgreSQL; NextAuth; SWR; shadcn/radix UI + `streamdown` untuk markdown; `zod` untuk validasi.

**Entry point:** `app/(chat)/api/chat/route.ts:70` `POST` → satu-satunya jalur chat. UI client: `components/chat/shell.tsx` → `Messages` (`components/chat/messages.tsx:133`).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `POST` | `app/(chat)/api/chat/route.ts:70-297` | validasi, auth, rate limit, persist, lalu `streamText` |
| `postRequestBodySchema.parse` | `route.ts:75` | kontrak request (id, message, messages, selectedChatModel, visibility) |
| `streamText` | `route.ts:269-297` | inti streaming; tools, `providerOptions.gatewayOrder`, hook `onChunk/onAbort/onEnd` |
| `getWeather` | `lib/ai/tools/get-weather.ts:32-78` | contoh tool: `tool({description, execute, inputSchema: z.object(...)})` |
| `chatModels` / `getCapabilities` | `lib/ai/models.ts:26-80` | daftar model whitelist + probe `/v1/models/<id>/endpoints` |
| `message` (`Message_v2`) | `lib/db/schema.ts:42-51` | pesan disimpan sebagai `parts` JSON, bukan teks |
| `stream` | `lib/db/schema.ts:120-134` | tabel stream untuk resume |
| `useAutoResume` | `hooks/use-auto-resume.ts:15-49` | saat reload, `resumeStream()` + dengar `data-appendMessage` |
| `useDataStream` | `components/chat/data-stream-provider.tsx:43` | 11 caller; jembatan data part server → state UI |

**Alur kerja singkat:**
1. `POST` parse body (`route.ts:75`), jalankan `checkBotId` + `auth()` paralel (`:84-87`).
2. Whitelist model (`:97-99`), rate limit IP (`:101`), kuota pesan/jam per `userType` (`:105-112`).
3. Jika belum ada chat → `saveChat` + `generateTitleFromUserMessage`; pesan disimpan lewat `saveMessages`.
4. `streamText` (`:269`) dengan `model: getLanguageModel(chatModel)`, `instructions: systemPrompt(...)`, `tools` (termasuk `updateDocument`, `requestSuggestions`), `onChunk` menandai aktivitas model.
5. Selama model belum mengirim chunk, timer 9 dtk (`route.ts:52,236-253`) mengirim `data-waiting-status` transien ("Waiting…"/"Thinking…").
6. Client memakai `useChat`; pada reload `useAutoResume` memanggil `resumeStream` agar jawaban setengah jalan tidak hilang.

**Yang menarik / gotcha:**
- **Pesan disimpan sebagai `parts` JSON** (`schema.ts:49`), bukan kolom teks — memudahkan render tool/multimodal tapi menyulitkan query teks/analitik.
- Ada jalur **tool-approval**: `const isToolApprovalFlow = Boolean(messages)` (`route.ts:114`) — request bisa membawa seluruh array `messages` untuk menyetujui tool, bukan `message` tunggal.
- Tool didefinisikan deklaratif `tool()` + Zod `inputSchema` (`get-weather.ts:70-77`); `geocodeCity` punya fallback error sebagai **data**, bukan throw (`:41-56`).
- `HEALTH_CHECK_DELAY_MS = 9000` (`route.ts:52`) adalah heuristik UX: jika provider lambat, user melihat status "thinking" — bukan indikator nyata dari upstream.
- Model dipilih dari **AI Gateway**, `getCapabilities` fetch endpoint tiap model dengan `revalidate: 86_400` (`models.ts:72-74`) — availability bisa basi 1 hari.

**Relevansi untuk Family Travel Co-Pilot:** Adopsi hampir utuh: `streamText` + tool Zod + `useChat`/`resumeStream` + parts JSON. Ganti gateway model dengan provider sendiri; tiru pola waiting-status untuk UX latensi. Abaikan artefak dokumen bila tidak butuh editor.
