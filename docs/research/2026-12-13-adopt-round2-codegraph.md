# Adopt Round 2 — Clone + CodeGraph Verification

Tanggal: 13 Des 2026 · CodeGraph 1.6.2 · semua repo di `adopt/` (gitignored).
Laporan sumber: `docs/research/2026-12-13-github-stack-due-diligence-round2.md`.

## Ringkasan (dengan kolom rekomendasi)

| Repo (`adopt/`) | Index | Versi AKTUAL dari `package.json` | File bukti yang saya baca | Pola untuk stack kita | Rekomendasi |
|---|---|---|---|---|---|
| `Jacksonkao97-media-log` | 103 f / 4.266 e | next **16.4.6**, serwist **9.5.15**, **@serwist/turbopack 9.5.15**, web-push 3.6.7 | `src/app/serwist/[path]/route.ts` (`createSerwistRoute({ swSrc, useNativeEsbuild:true, additionalPrecacheEntries })`), `src/sw/sw.ts` (`import { defaultCache } from "@serwist/turbopack/worker"`) | Jalur Serwist resmi untuk **Next 16 + Turbopack** tanpa webpack: route `app/serwist/[path]/route.ts` + `@serwist/turbopack/worker`. Ini kandidat pengganti `@serwist/next` (yang memaksa `next build --webpack`). | **ADOPT** — referensi terbersih Komponen 11 |
| `israelgo93-FacturIA` | 266 f / 4.330 e | next ^16.1.6, serwist ^9.5.7, @serwist/turbopack ^9.5.7, ai ^6.0.73, @ai-sdk/google ^3.0.21, zod ^4.3.6 | `next.config.mjs` (`withSerwist` dari `@serwist/turbopack`) | Varian konfigurasi `withSerwist` (bukan `createSerwistRoute`) + Zod 4 + Gemini di Next 16 | **READ** (di luar window; AI SDK 6) |
| `kevinrivm-vocero-crm` | 779 f / 36.415 e | next **^15.5.28**, drizzle-orm ^0.45.4, drizzle-kit ^0.31.11, postgres ^3.4.5, zod ^4.6.7 | `src/app/api/events/route.ts` | SSE Route Handler: `ReadableStream`, heartbeat 25 s, header `text/event-stream`/`no-cache`, **tanpa** replay `Last-Event-ID` (catch-up lewat `?since=`) | **READ** — Komponen 1 (heartbeat) + 2 (Drizzle 0.45.4) + 10 (Zod 4.6.7); Next 15, bukan 16 |
| `vespaiach/tracklite` | 423 f / 17.640 e | next **^16.3.8**, drizzle-orm ^0.45.3, drizzle-kit ^0.31.11, postgres ^3.4.9 (valibot, bukan zod) | `src/app/api/_route.ts` (wrapper `apiRoute`: peta `DomainErrorKind` → 401/403/404/409/410/422/429/503, guard CSRF `origin`/`sec-fetch-site`) | Struktur Route Handler berlapis: route tipis + `_server/parse-input` + domain error → status. Dekat dengan rencana `app/api/**` + `lib/server/errors.ts` | **ADOPT (pola error/route wrapper)** |
| `actovia-ai-actovia` | 1.575 f / 53.120 e | drizzle-orm ^0.45.4, drizzle-kit ^0.31.11, zod ^4.6.7 (Electron) | `src/main/lib/knowledge-base/lightrag-client.ts`, `docs/lightrag-setup.md` | Client LightRAG terisolasi 1 file, toleran field tak dikenal, error class sendiri; **auth = `X-API-Key`, bukan JWT `/login`** | **ADOPT (bentuk client)** + **koreksi arsitektur**: dukung `X-API-Key` DAN `/login` |
| `saya-ch-dsh-mobile` | 799 f / 66.693 e | **web-push 4.0.0**, zod 4.6.7 | `docs/WEB_PUSH(.en).md` | Kebijakan push produksi: 404/410 → retire subscription (record finger-print, "Repair"), 401/403 → suspend, 429/5xx retry terbatas | **ADOPT (kebijakan pruning)** — satu-satunya repo dengan `web-push` 4.x |
| `subho004-pwa-push-notifications-ios` | 9 f / 122 e | next 16.2.6, web-push ^3.6.7 | `app/actions.ts` | Server Action: `setVapidDetails` + loop `sendNotification`, in-memory store (prototype) | **READ** (di luar window, prototype) |
| `whispaste-whispaste` | 3.349 f / 218.889 e | Dart/Flutter | `lib/core/overview/weather.dart` (`weatherServerTtl`, `weatherNextAfterAnswer`, `weatherRetryAfter`) | Implementasi lengkap aturan MET Norway: TTL dari `Expires`−`Date` (dihitung terhadap jam server), minimum 60 mnt, maksimum 6 jam, `Retry-After` untuk 429, backoff 30 mnt saat gagal | **ADOPT (aturan cache)** — referensi terbaik Komponen 9 |
| `AlexanderHoogsteyn-ClariGrid` | 92 f / 5.634 e | Python | `clarigrid/providers/metno.py` (`_URL` compact), `clarigrid/core/http.py` (`User-Agent: clarigrid/0.11.0 (…url)`) | Pembulatan koordinat + `User-Agent` identitas aplikasi (bukan hanya string acak) | **READ** (Python) |
| `barakplasma-israel-weather-rs` | 54 f / 2.656 e | Rust | `web/src/forecast.rs:463` memakai compact; cache disk yang ada untuk sumber IMS | Cache on-disk (`fresh(ttl)`, offline mode) — berguna sebagai ide, bukan met.no `Expires` | **READ** (bukan cache met.no) |
| `lalitsuryan-lightragmcp` | 8 f / 133 e | tanpa package.json berisi deps (JS tunggal) | `index.js`: `POST /documents/text`, `/documents/texts`, `/query`, `/query/stream`, `/query/data`, `LIGHTRAG_SERVER_URL` default `:9621` | Daftar endpoint LightRAG yang benar-benar dipakai + fallback `/query` → `/query/data` | **READ** (MCP server, bukan app) |
| `chacharin-mcp-lightrag` | 14 f / 548 e | Python | — | (rujukan JWT `/login` + re-login 401; bukan kode TS) | **SKIP** (Python MCP) |
| `cephalization-phoenix-jev-example` | 6 f / 52 e | ai **7.0.105**, @arizeai/phoenix-otel **2.2.0** | `src/instrumentation.ts`: `register({ projectName, url, batch: true })` | `instrumentation.ts` minimal untuk Phoenix; komentar di `src/index.ts`: *"AI SDK evaluations do not emit telemetry automatically today. Wrap the call"* | **READ** — bukti bahwa ai@7 butuh wrapper manual, bukan `experimental_telemetry` |
| `ERP-Bem-Comum-core-api` | 2.225 f / 103.238 e | drizzle-orm **0.45.2**, drizzle-kit ^0.31.10, zod 4.6.7 | `package.json` | Drizzle 0.45.2 + Zod 4.6.7 terbaru, tapi **dialect MySQL** | **SKIP** (dialect beda) |

## Koreksi terhadap laporan putaran 2

| Klaim laporan | Temuan aktual |
|---|---|
| `media-log` memakai Serwist 9 "biasa" | `serwist 9.5.15` + **`@serwist/turbopack 9.5.15`**, dan SW mengimpor `@serwist/turbopack/worker` — jalur Turbopack, bukan plugin webpack |
| `vocero-crm` mendukung `Last-Event-ID` | Tidak; komentarnya eksplisit "server tidak menjamin replay", klien catch-up via `?since=` |
| `actovia` memakai `POST /login` JWT | Memakai header **`X-API-Key`**; `/login` JWT tidak dipakai |
| `dsh-mobile` versi `web-push` tidak terlihat | `web-push 4.0.0` — satu-satunya repo 4.x terverifikasi |
| `israel-weather-rs` = cache met.no | Cache on-disk-nya untuk sumber IMS; met.no hanya dipakai di `web/src/forecast.rs` |
| `phoenix-jev-example` bukti `experimental_telemetry` | Tidak memakai itu sama sekali; ia membungkus call manual karena "AI SDK evaluations do not emit telemetry automatically today" |

## Keputusan untuk B1–B4

| Fase | Adopsi dari | Catatan |
|---|---|---|
| B1 (DB) | `librenote-ai/src/db/index.ts` (postgres.js singleton), `email-to-telegram/src/db/*` (layering + migrasi), `tracklite/src/app/api/_route.ts` (peta error→status) | Schema/tabel tetap milik kita |
| B1 (SSE) | `vocero-crm/src/app/api/events/route.ts` (heartbeat + header), pola replay tetap dari `lib/use-trip-events.ts` kita | Jangan klaim replay dari vocero |
| B2 (LightRAG) | `actovia/lightrag-client.ts` (bentuk client, `X-API-Key`) + daftar endpoint `lightragmcp/index.js` | Dukung `X-API-Key` **dan** `/login` JWT; kunci `v1.5.5+` (CVE-2026-85734 / -61736) |
| B2 (Phoenix) | `phoenix-jev-example/src/instrumentation.ts` | ai@7: pakai `telemetry`/`@ai-sdk/otel` atau wrapper manual, **bukan** `experimental_telemetry` |
| B2 (push) | `dsh-mobile` (404/410 retire, 401/403 suspend, retry bounded), `asku/api/push.ts` (`WebPushError.statusCode`) | Pakai `web-push 4.0.0` sesuai stack |
| B2 (Telegram) | `email-to-telegram` (`api.sendMessage` + `GrammyError.error_code`) | — |
| B3 | Tidak ada referensi aplikasi `ai@7` + tools; pakai dokumen SDK + `librenote-ai` (failover) | Verifikasi span di PoC sebelum mengunci |
| B4 (monitor) | `dsh-mobile` kebijakan retry, `atomic-agent` reconnect Telegram | — |
| PWA | `media-log` (`@serwist/turbopack`) atau tetap `@serwist/next` + `--webpack` seperti `MediaGet` | Perubahan `next.config.ts` = keputusan terpisah |

## Cara pakai

```bash
codegraph explore "createSerwistRoute additionalPrecacheEntries" -p adopt/Jacksonkao97-media-log --max-files 2
codegraph explore "ReadableStream heartbeat controller"           -p adopt/kevinrivm-vocero-crm --max-files 2
codegraph explore "LightRagClient call health query"              -p adopt/actovia-ai-actovia --max-files 2
codegraph explore "weatherServerTtl weatherNextAfterAnswer"       -p adopt/whispaste-whispaste --max-files 2
codegraph explore "apiRoute DomainErrorKind statusOfKind"         -p adopt/vespaiach-tracklite --max-files 2
```
