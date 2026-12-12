# 0xhav0c-Feed2040

**Niche:** RSS reader self-hosted "2040" yang bukan cuma membaca feed: ia menyegarkan feed lewat cron, membersihkan URL tracking, lalu merangkum artikel dengan LLM (OpenAI/Ollama) dan mengirim *digest* ke Telegram per user. Target: pembaca yang ingin kurasi berita harian otomatis tanpa membuka aplikasi. Bentuknya aplikasi web penuh (Next.js App Router) + bot Telegram, bukan library.

**Stack:** TypeScript + Next.js App Router (`src/app/**`), Prisma ORM (74 pemanggil `prisma`), `rss-parser`, `telegraf` untuk bot, provider AI pluggable. Dependensi lain terlihat: `@/lib/utils/safe-fetch`, `url-validator`, `url-cleaner`.

**Entry point:** `src/lib/prisma.ts:34` (`prisma` singleton, dipakai 74 file) → titik masuk data; route HTTP `src/app/api/cron/refresh/route.ts:13` → trigger refresh feed; UI `src/app/(dashboard)/feeds/add/page.tsx:123` (`AddFeedPage`) → alur tambah feed.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `parseFeed` | `src/lib/rss/parser.ts:100` | Ubah RSS/Atom mentah jadi `ParsedFeed`; 11 pemanggil |
| `ParsedFeed` / `ParsedFeedItem` | `src/lib/rss/parser.ts:16` / `:25` | Kontrak data feed + item (enclosure, durasi podcast) |
| `extractImage` | `src/lib/rss/parser.ts:39` | Fallback gambar: `media:content` → enclosure → regex `<img>` di konten |
| `summarizeArticle` | `src/lib/ai/summarizer.ts:50` | Ringkas satu artikel via provider AI |
| `suggestTags` | `src/lib/ai/summarizer.ts:589` | Auto-tagging artikel |
| `createProvider` / `AIProvider` | `src/lib/ai/provider.ts:63` / `:13` | Abstraksi provider (OpenAI dsb.) |
| `getBot` | `src/lib/telegram/bot.ts:8` | Ambil `Telegraf` per user dari cache (maks 50) |
| `buildAndSendDigest` | `src/lib/telegram/digest-builder.ts:80` | Rakit + kirim digest; dipanggil webhook & cron |
| `refreshFeeds` | `scripts/cron-refresh.js:31` | Versi script CLI dari refresh |

**Alur kerja singkat:**
1. Cron/HTTP memukul `POST /api/cron/refresh` (`src/app/api/cron/refresh/route.ts:13`) → `refreshFeeds` di `src/lib/rss/refresh.ts`.
2. `parseFeed` (`parser.ts:100`) menarik feed via `safeFetchText`, memvalidasi URL (`validateFeedUrl`) dan membersihkan tracking param (`cleanTrackingParams`).
3. Item disimpan lewat `prisma` (`src/lib/prisma.ts:34`).
4. `summarizeArticle` + `suggestTags` (`summarizer.ts:50`,`:589`) memperkaya item dengan ringkasan & tag.
5. `buildAndSendDigest` (`digest-builder.ts:80`) mengirim ke Telegram lewat `getBot` (`bot.ts:8`); dipicu webhook user atau `POST /api/cron/digest`.

**Yang menarik / gotcha:**
- Bot Telegram **multi-tenant**: token bot disimpan per user sebagai setting terenkripsi (`getSecretKey`/`SETTING_KEYS`, `bot.ts:2`) dan di-cache `Map` maks 50 — pola "BYO bot" jarang.
- Keamanan SSRF dijaga berlapis: `safe-fetch` + `url-validator` sebelum `rss-parser` menyentuh URL apa pun (`parser.ts:2-3`).
- Parser mendukung podcast (enclosure + `enclosureDuration`, `parser.ts:34-36`) — bukan hanya artikel.
- Test hampir tidak ada: hampir semua simbol "no tests found within 3 caller hops"; hanya route telegram yang menyentuh test (`src/app/api/telegram/test/route.ts`).

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola digest+multi-provider AI (`provider.ts:63`) dan validator URL sebelum fetch konten pihak ketiga; abaikan layer RSS-nya.
