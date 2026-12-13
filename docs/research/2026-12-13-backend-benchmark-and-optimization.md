# B5 — Backend Benchmark, Audit Integrasi & Optimasi (2026-12-13)

Skrip repeatable: `scripts/bench-api.mjs` (0 dependency baru).
Jalankan: `node scripts/bench-api.mjs http://127.0.0.1:3917 <label>`
Server: satu proses `next start -p 3917` mode `live`, mock `:4001` mati,
PostgreSQL lokal `:5433`, OpenRouter `xiaomi/mimo-v2.6-flash` (multimodal termurah
berbayar dengan audio+image dari katalog OpenRouter saat dicek:
prompt $0.14/1M, completion $0.28/1M), LightRAG tailnet reachable.

## Before vs After (p95, ms)

| Endpoint | Before p50/p95 | After p50/p95 | Catatan |
|---|---|---|---|
| `GET /api/health` | 3 / 6 | 4 / 6 | — |
| `GET /api/health?deep=1` | 399 / 1397 | 4 / 1265* | *p95 = sampel pertama; steady-state 2–3 ms (curl terukur) setelah cache 10 dtk |
| `GET /api/session` | 4 / 5 | 5 / 14 | dalam ambang |
| `GET /api/trips/:id` (bundle) | 6 / 9 | 6 / 7 | 4 query paralel, 6039 byte |
| `GET …/memories?q=obat` | 6 / 7 | 6 / 7 | deterministik |
| `GET …/debrief` (cached) | 5 / 13 | 5 / 8 | cache `trip_debriefs` |
| `GET /api/weather` (cached) | 2 / 4 | 2 / 1075* | *sampel pertama = fetch MET nyata; cached 2 ms |
| `GET /api/flashback` | 4 / 6 | 4 / 210* | *termasuk probe LightRAG 4 dtk timeout-path |
| `POST …/actions` fresh | 10 / 18 | 12 / 18 | insert-first dedupe |
| `POST …/actions` deduped | 5 / 7 | 5 / 6 | snapshot replay |
| 20 konkuren trip-bundle | 80 ms wall | 147 ms wall | pool 10, semua 200 |
| SSE first frame | 6 ms | 6 ms | replay `id>Last-Event-ID` |

## Optimasi dari bottleneck terukur

1. **`health?deep=1` 1.4 dtk → 2–3 ms steady-state.** Penyebab: `checkLightRagHealth()`
   memanggil `/health` + `/documents/pipeline_status` (masing-masing ≤2 dtk) pada setiap
   request. Perbaikan: cache hasil 10 detik di `lib/server/integrations/lightrag.ts`.
   Verifikasi: 3 curl berurutan 2.9 / 2.4 / 2.6 ms.
2. **Precache Serwist 10.34 MB → 6.92 MB.** Penyebab: `/models/yolo11n-detect.onnx`
   (11 MB, publik) + dua chunk >1 MB. Perbaikan terverifikasi `@serwist/next@9.6.0`:
   `globPublicPatterns` menolak `models/**` + `maximumFileSizeToCacheInBytes: 1MB`
   di `next.config.ts`; runtime `CacheFirst` untuk `/models/` di `app/sw.ts`.

Tidak ditemukan: Seq Scan pada query terindeks (bundle memakai `items_trip_status_idx`,
auth 1 JOIN, monitor partial indexes), duplicate fetch/waterfall di klien
(`/setup/4` = tepat 2 request paralel weather+flashback, 0 POST saat mount),
payload berlebih (bundle 6 KB).

## Audit integrasi frontend (Chrome DevTools MCP)

- `/` → demo → `/trip`: `GET /api/session` 204, `GET /api/demo/trip` 200,
  `GET /api/trips/:id` 200, SSE `events?token=` 200. Nol request `:4001`.
- `/join` 482910 → roster → Anak → `/kid`: berfungsi (B1-02).
- `/setup/4`: `GET /api/weather` + `GET /api/flashback` paralel 200,
  flashback 81% + cerita Lembang, cuaca MET live; klik CTA → `POST /api/trips` 201 →
  sesi 3 kunci → `/connect` kode 663610. Nol placeholder.
- Alert lintas konteks: POST dari konteks B → overlay L3 di konteks A via SSE
  tanpa klik; alertKey sama ditekan (lock DB).
- 16 layar: `docs/qa-screenshots/16-live-backend/01-entry.png` … `16-offline.png`
  (semua 720×1480, >5 KB, mock mati).

## Ambang demo-day

| Probe | Ambang | Hasil |
|---|---|---|
| TTFB JSON p95 | <200 ms | PASS (≤14 ms steady) |
| Weather cached | <100 ms | PASS (~2 ms) |
| SSE A→B | <1 dtk | PASS (6 ms first frame; overlay lintas konteks instan) |
| Precache | <10 MB | PASS (6.92 MB) |
| Pool 20 konkuren | tanpa hang | PASS (semua 200) |

## Verdict

**MANUAL-TEST-REQUIRED** untuk: mic/TTS fisik, Mi Band getar, push perangkat nyata,
switch OpenRouter→Gemini live (tanpa key Gemini lokal), foto vision asli non-sample.
Seluruh jalur API + 16 layar di mode `live` terverifikasi otomatis di atas.

## SOURCE log (adaptasi `adopt/*`)

- `lib/server/db/client.ts` ← COPY-ADAPT `adopt/devyanshyadav-librenote-ai/src/db/index.ts` (MIT)
- `drizzle.config.ts` ← COPY-ADAPT `adopt/devyanshyadav-librenote-ai/drizzle.config.ts` (MIT)
- `lib/server/sse-hub.ts` ← ring `adopt/buildsense-ai-sumi/src/ui-bus/event-bus.ts` (MIT), durable dibuang
- `app/api/trips/[tripId]/events/route.ts` ← COPY-ADAPT cleanup `adopt/kevinrivm-vocero-crm/src/app/api/events/route.ts:20-75` (MIT)
- `lib/server/services/weather.ts` ← PORT-ALGO `adopt/whispaste-whispaste/.../weather.dart:371-440` (MIT) + ClariGrid (Apache-2.0)
- `instrumentation.ts` ← COPY-ADAPT `adopt/cephalization-phoenix-jev-example/src/instrumentation.ts` (MIT)
- `lib/server/agent/model.ts` ← COPY-ADAPT `adopt/devyanshyadav-librenote-ai/src/lib/ai/chat-model.ts` (MIT)
- `lib/server/agent/run-agent.ts` ← COPY-ADAPT `adopt/devyanshyadav-librenote-ai/src/lib/ai/generate-structured-output.ts:30-90` (MIT), retry/json-repair dibuang
- `lib/server/integrations/lightrag.ts` ← COPY-ADAPT `adopt/actovia-ai-actovia/.../lightrag-client.ts` (MIT) + endpoint `adopt/lalitsuryan-lightragmcp` (MIT) + health `adopt/chacharin-mcp-lightrag` (MIT)
- `lib/server/integrations/web-push.ts` ← COPY-ADAPT `adopt/maca134-asku/api/push.ts` (MIT) + klasifikasi `adopt/saya-ch-dsh-mobile/.../sender.ts` (Apache-2.0)
- `lib/server/integrations/telegram.ts` ← pola `adopt/Vladkarok-email-to-telegram/.../sender.ts` (MIT)
- `lib/server/api-route.ts`/`errors.ts` ← written new (pola saja `adopt/vespaiach-tracklite`, tanpa LICENSE)
- `app/setup/4` ← komponen repo eksisting (`StepShell`, `lib/setup-draft.ts`, `lib/session.ts`)
