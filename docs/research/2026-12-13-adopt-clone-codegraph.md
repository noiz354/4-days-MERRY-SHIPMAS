# Adopt Clone + CodeGraph Verification — kandidat dari due-diligence Gemini

Tanggal: 13 Des 2026 · CodeGraph 1.6.2 · `git clone --depth 1` ke `adopt/` (folder gitignored,
tidak ikut commit). Setiap repo di-`codegraph init`, lalu diperiksa `package.json` + file sumbernya.

## Ringkasan

| Repo (di `adopt/`) | Ukuran | CodeGraph | Stack terbukti dari `package.json`/kode | Pola yang bisa diadopsi | Rekomendasi |
|---|---|---|---|---|---|
| `devyanshyadav-librenote-ai` | 16 MB | 335 files / 12.344 edges | `next 16.5.0`, `drizzle-orm ^0.45.4`, `drizzle-kit ^0.31.11`, `postgres ^4.2.0`, `ai ^7.0.187`, `ai-fallback ^3.0.0`, `@openrouter/ai-sdk-provider ^3.1.0`, `zod ^4.6.7` | `src/db/index.ts` (postgres.js + `globalThis` singleton, `prepare:false`, `max:5`, schema wiring), `drizzle.config.ts` (env `.env.local` → `.env`), `src/lib/ai/chat-model.ts` (`createFallback({ models, onError })`), `src/db/schema.ts` (pgTable + pgvector + pgPolicy) | **ADOPT** — irisan stack tertinggi (hampir identik versinya dengan kita) |
| `Vladkarok-email-to-telegram` | 26 MB | 386 files / 19.349 edges | `drizzle-orm ^0.45.2`, `drizzle-kit ^0.31.10`, `grammy ^1.45.1`, `zod ^4.6.6` | `src/db/{client,migrate,repos,schema}.ts` (layering DB persis rencana `lib/server/db`), `drizzle/0000_baseline.sql` dst, `src/config.ts` (Zod schema env bertingkat), `src/activation/nudge.ts:76` (`api.sendMessage` + `GrammyError.error_code === 403` → "blocked") | **ADOPT (pola DB & error Telegram)** — runtime Fastify, bukan Next |
| `hotier-MediaGet` | 6,6 MB | 365 files / 13.192 edges | `next ^16.4.3`, `serwist ^9.5.13`, `@serwist/next ^9.5.13` | `next.config.mjs`: `withSerwistInit({ disable: NODE_ENV==="development", cacheOnNavigation, reloadOnOnline })`, komentar eksplisit bahwa plugin webpack hanya jalan pada `next build --webpack`, `generateBuildId` stabil untuk rolling deploy | **ADOPT (konfigurasi Serwist Next 16)** |
| `skynergroup-skystream` | 2 MB | 109 files / 1.615 edges | `next ^16.4.3`, `serwist 10.0.0-preview.14`, `@serwist/build` (bukan `@serwist/next`) | `scripts/build-sw.mjs` + `src/sw/sw.js` (build SW sendiri, tanpa plugin Next) | **READ** — pendekatan beda (Serwist 10 preview, bukan 9) |
| `maca134-asku` | 1,5 MB | 45 files / 2.924 edges | `web-push 3.6.7` (bukan 4.x), runtime Bun | `api/push.ts`: `sendNotification` dengan `vapidDetails/TTL/urgency`, tangkap `webpush.WebPushError.statusCode` → pemangkasan langganan | **READ** — pola error→statusCode, tapi versi & runtime beda |
| `agrhub-vibe-mongo-admin` | 69 MB | 110 files / 3.484 edges | `@arizeai/phoenix-otel ^1.0.2`, `@opentelemetry/sdk-node 0.218`, OTLP HTTP/proto; tanpa `openinference-vercel` | `server/src/agent/tracing.ts`: `register`, `traceChain`, `withSpan` dari phoenix-otel + instruksi env Arize Cloud vs Phoenix lokal | **READ** — Express, bukan `instrumentation.ts` Next |
| `rkarlsba-OpenESPWatch` | 28 MB | 125 files / 6.529 edges | tanpa `package.json` (C/ESP-IDF + Android Kotlin) | `main/wx_fetch.c:384` + `android/.../Weather.kt:97,185`: URL `locationforecast/2.0/compact?lat=%.4f&lon=%.4f` + header `User-Agent` wajib; **tidak** ada cache `Expires`/`If-Modified-Since` | **READ** — konfirmasi kontrak MET Norway, bukan pola cache |
| `AtomicBot-ai/atomic-agent` | 94 MB | 6.742 files / 363.608 edges | `grammy ^1.42.0` | `src/channels/telegram/telegram-bot-factory.ts` (import `type` grammy saja), pemisahan channel, kebijakan reconnect/polling (401/404/409 fatal, backoff) | **READ** — arsitektur channel; pola reconnect berguna untuk monitor B4 |

## Koreksi terhadap laporan Gemini (diverifikasi lokal)

| Klaim laporan | Temuan aktual |
|---|---|
| `librenote-ai` memakai `postgres ^3.4.9` | `postgres ^4.2.0` — masih di bawah `^4.3.0` kita, tapi driver & pola sama |
| `skystream` memakai "Serwist 9" | `serwist 10.0.0-preview.14` + `@serwist/build`, tanpa `@serwist/next` |
| `asku` memakai `web-push 4.x` | `web-push 3.6.7`, runtime Bun |
| `vibe-mongo-admin` hanya menyebut phoenix-otel di README | `server/package.json` benar-benar memakai `@arizeai/phoenix-otel ^1.0.2` |
| `MediaGet` Serwist 9 | terkonfirmasi `serwist ^9.5.13` + `@serwist/next ^9.5.13` |

## Komponen yang tetap tanpa referensi aplikasi

- **SSE Next.js** (`Last-Event-ID`, ring buffer): tidak ada kandidat; implementasi kita sendiri (`lib/use-trip-events.ts` + rencana `lib/server/sse-hub.ts`) jadi acuan.
- **`@arizeai/openinference-vercel` + `instrumentation.ts`**: tidak ada aplikasi yang memakainya publik.
- **LightRAG JWT dari TypeScript**: tidak ada klien TS yang terverifikasi.
- **`web-push` 4.x di Route Handler Next**: tidak ada.
- **Cache `Expires` MET Norway**: tidak ada repo yang menunjukkannya di kode sumber.

## Cara memakai ulang

```bash
# Repo ada di adopt/ (gitignored), index codegraph-nya sudah siap:
codegraph explore "createFallback model provider" -p adopt/devyanshyadav-librenote-ai --max-files 2
codegraph explore "sendMessage GrammyError"     -p adopt/Vladkarok-email-to-telegram --max-files 2
codegraph explore "withSerwistInit swDest"      -p adopt/hotier-MediaGet --max-files 2
```

Prioritas baca untuk B1/B2: `librenote-ai/src/db/index.ts` + `drizzle.config.ts` (klien DB),
`email-to-telegram/src/db/*` (layering + migrasi), `email-to-telegram/src/config.ts` (Zod env),
`MediaGet/next.config.mjs` (Serwist), `vibe-mongo-admin/server/src/agent/tracing.ts` (span helper).
