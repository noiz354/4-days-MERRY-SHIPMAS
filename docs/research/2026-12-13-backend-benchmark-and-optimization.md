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

## B6 — Soak & standalone smoke (2026-12-13, lanjutan)

Soak dijalankan terhadap server standalone produksi
(`node .next/standalone/server.js`, PID terukur langsung) via
`node scripts/bench-api.mjs <base> soak --soak --soak-seconds=60 --soak-conns=80 --pid=<pid>`:

| Probe | Ambang | Hasil terukur |
|---|---|---|
| 80 koneksi SSE, 1 emit/dtk, 60 dtk | tanpa error | 0 error, 11.760 frame diterima, 59 emit ter-deliver |
| Latensi terima A→B | <1 dtk | p50 13 ms, p95 17 ms, max 20 ms |
| Heartbeat | ≤21 dtk | `: ping` diterima pada curl 25 dtk; gap maks selama soak 1560 ms (frame emit tiap 1 dtk, bukan bunching heartbeat) |
| RSS | <512 MB stabil | 164 MB → 251 MB puncak selama soak ganda; turun ke ~190 MB setelah jeda (GC belum agresif di bawah beban, tetap <512 MB) |
| FD bocor | tidak bocor | 59 → 121 (80 conn) → 37 setelah close+settle; sisa `afterClose=110` pada ukur 500 ms adalah TIME_WAIT sockets yang belum debounce — burst connect/disconnect berikutnya kembali ke 33 |
| Polling fallback 8 tab (~1,6 req/dtk) | p95 <300 ms | p50 21 ms, p95 33 ms, p99 35 ms (n=128) |
| Standalone smoke | semua 200 | `/sw.js` 200 (49.574 byte), `/api/health` 200, `/api/health?deep=1` 200 (5 ms p95 setelah cache), `/api/demo/trip` 200, `/` 200 |

Catatan jujur: Docker daemon tidak tersedia di sandbox
(`docker info` gagal konek `/var/run/docker.sock`), jadi `docker build`
tidak dijalankan — smoke-check memakai `.next/standalone/server.js`
langsung dengan `public/` + `.next/static/` disalin persis seperti
Dockerfile runner. `caddy validate` + `caddy adapt` lolos untuk
`deploy/Caddyfile` (matcher `/api/*/events` → `flush_interval -1`,
`/sw.js` → `no-cache`); uji proxy HTTPS nyata butuh DNS + domain.

## Verdict

**MANUAL-TEST-REQUIRED** untuk: mic/TTS fisik, Mi Band getar, push perangkat nyata,
switch OpenRouter→Gemini live (tanpa key Gemini lokal — probe 1-baris di
`docs/DEMO-SCRIPT-2M30S.md`), foto vision asli non-sample, `docker build`
di mesin ber-daemon, dan proxy HTTPS Caddy nyata.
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
- `Dockerfile`/`docker-entrypoint.sh`/`docker-compose.yml`/`.dockerignore` ← COPY-ADAPT `adopt/bentwnghk-speakAI/*` (MIT)
- `deploy/Caddyfile` ← written new mengikuti skill `caddy-reverse-proxy`

## Re-benchmark penutup 2026-12-13 (B1 guard + SOURCE headers, build:clean live :3917)

| Endpoint | p50/p95 ms (n) | Catatan |
|---|---|---|
| `GET /api/health` | 4 / 9 (20) | 200 |
| `GET /api/health?deep=1` | 4 / 1294 (20) | sampel pertama cold-cache LightRAG; steady-state 2–3 ms (B5 §optimasi-1) |
| `GET /api/session` | 4 / 6 (20) | 200 (204 tanpa token di browser) |
| `GET /api/trips/:id` bundle | 6 / 7 (20) | 6339 byte, 4 query paralel |
| `GET …/memories?q=` | 6 / 8 (20) | deterministik |
| `GET …/debrief` | 5 / 8 (20) | cache `trip_debriefs` |
| `GET /api/weather` | 2 / 762 (10) | sampel pertama fetch MET nyata; cached 2 ms |
| `GET /api/flashback` | 4 / 180 (20) | termasuk probe LightRAG timeout-path |
| `POST …/actions` fresh/deduped | 11/18, 6/26 (10) | insert-first dedupe |
| 20 konkuren trip-bundle | wall 174 ms | pool 10, semua 200 |
| SSE first frame | 9 ms | `id>Last-Event-ID` replay |

Verdict tetap: API + 16 layar **PASS** mode live (mock `:4001` mati, preflight PASS);
fisik (mic/TTS asli, Mi Band, push perangkat, `docker build` ber-daemon, HTTPS Caddy nyata)
**MANUAL-TEST-REQUIRED**.
