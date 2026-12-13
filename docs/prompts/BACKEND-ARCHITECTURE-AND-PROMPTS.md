# Backend & AI Agent Architecture + Phased Execution Prompts

Dokumen ini adalah blueprint arsitektur + indeks **19 task vertikal (`B1` → `B4`)** untuk mengganti [mock/server.mjs](../../mock/server.mjs) dengan backend Next.js nyata (`app/api/*` + `lib/server/*`) tanpa mengubah satu pun komponen UI di 16 layar (`NEXT_PUBLIC_API_MODE=live`). Task-nya hidup di [`docs/prompts/backend/INDEX.md`](backend/INDEX.md) (§4 di bawah = tabel indeks).

---

## 1. Keputusan Arsitektur (Final)

| Komponen | Keputusan | Detail Teknis |
|---|---|---|
| **Scope Tenant** | **Single-family demo** | Satu agen & satu ruang LightRAG untuk demo (`familyKey` tetap disimpan di metadata Postgres & tag dokumen LightRAG agar mudah di-upgrade ke multi-tenant pasca-hackathon). |
| **Operational DB** | **PostgreSQL + Drizzle ORM** | `drizzle-orm@^0.45.4` + `postgres@^4.3.0` + `drizzle-kit@^0.31.11`. Menyimpan `trips`, `members`, `sessions`, `items`, `action_dedupes`, `trip_stops`, `memories` (cache/fallback lokal), `vision_scans`, `trip_debriefs`, `escalation_logs`, `push_subscriptions`. |
| **Shared & Episodic RAG** | **LightRAG (Live di Tailnet)** | `LIGHTRAG_BASE_URL` + header `X-API-Key: LIGHTRAG_API_KEY` (bukan `/login` JWT — lihat audit reuse). Mengelola `TRIP_ACTIVE` dan `FAMILY_EPISODE` + graceful fallback ke tabel Postgres `memories` jika timeout (`LIGHTRAG_TIMEOUT_MS`). Client tidak pernah throw (`null` saat offline). |
| **LLM / VLM Brain** | **Vercel AI SDK v7 + `ai-fallback` v3** | `AI_PROVIDER=openrouter` (default testing: `OPENROUTER_API_KEY` → fallback Gemini) ↔ `AI_PROVIDER=gemini` (submission: `GOOGLE_GENERATIVE_AI_API_KEY` → fallback OpenRouter). |
| **Observability** | **Arize Phoenix (Live di Tailnet)** | `instrumentation.ts` memanggil `register()` dari `@arizeai/phoenix-otel` (`PHOENIX_COLLECTOR_ENDPOINT` + `PHOENIX_API_KEY`) lalu `registerTelemetry(new OpenTelemetry({ agentSpanName: "functionId" }))` dari `@ai-sdk/otel`; span LLM/tool otomatis, per call cukup `telemetry: { functionId }`. **Tidak ada** file `integrations/phoenix.ts` (helper `traceAgent`/`traceTool` tidak ada di paket; lihat audit reuse). |
| **Realtime Sync** | **SSE + Postgres/In-Memory Ring Buffer** | `GET /api/trips/:tripId/events` mendukung `Authorization: Bearer` atau `?token=`, `retry: 3000`, `Last-Event-ID` replay (200 event terakhir per trip), heartbeat `: ping` tiap 20s, dan 10 nama event identik dengan [docs/MOCK-API.md](../MOCK-API.md). |
| **Proactive Monitor & Hardware** | **Cron Loop + Telegram (`grammy`) + Web Push** | Idempotency lock `UNIQUE(trip_id, alert_key)` di `escalation_logs`. Graceful: kirim Telegram → Mi Band & Web Push bila env terisi; selalu emit SSE `alert.triggered` untuk In-App Level 1–3. |
| **Weather & Geocode** | **MET Norway (`api.met.no`, CC BY 4.0)** | Gratis penuh termasuk komersial, 0 API key. Pakai header wajib `WEATHER_USER_AGENT` + cache respons mengikuti header `Expires` (fallback TTL 15 menit) + geocoding dari preset `lib/places.ts` & fallback Nominatim OSM (cached). |

---

## 2. Peta Modul (`lib/server/*` & `app/api/*`)

> **Guardrail Repo (Wajib Patuh):**
> - **Nol file barrel `index.ts`** (`npm run barrels:check` akan menolak `index.ts` di `app/`, `components/`, `lib/`). Gunakan nama modul eksplisit (`client.ts`, `schema.ts`, `model.ts`).
> - **Batas `fetch(` tunggal:** `scripts/check-forbidden-patterns.mjs` melarang `fetch(` di luar `lib/api.ts`. Pada Fase **B1**, buat **satu pintu HTTP server-only** di `lib/server/http.ts` dan tambahkan pengecualian tunggal `file !== "lib/server/http.ts"` di `scripts/check-forbidden-patterns.mjs`. Seluruh adapter eksternal (LightRAG, Open-Meteo, Telegram) wajib memanggil lewat `lib/server/http.ts`.
> - **Aturan `deps:check`:** `lib/server/*` tidak boleh mengimpor dari `app/`, `components/`, atau `adopt/`, dan bebas circular dependency.
> - **Satu proses Node (keras):** ring buffer SSE dan loop monitor bersifat process-local — menjalankan >1 worker/proses akan memecah replay `Last-Event-ID` dan menggandakan loop. Deploy selalu satu proses `node server.js` (standalone) di belakang reverse proxy.
> - **Modularity:** setiap Route Handler (`app/api/**/route.ts`) ≤ 120 baris (validasi + panggil service `lib/server/*` + format response/error); setiap file service `lib/server/*` ≤ 220 baris.

```text
instrumentation.ts                          # Next.js OTel hook -> Arize Phoenix + OpenInference
drizzle.config.ts                           # Drizzle Kit config -> DATABASE_URL

lib/server/
├── env.ts                                  # Validasi Zod untuk seluruh env vars (.env)
├── http.ts                                 # Satu-satunya wrapper `fetch()` server-side (timeout + JSON/form); ekspor serverFetch: typeof fetch untuk grammy
├── errors.ts                               # AppError + mapper ke HTTP status & {error:{code,message}}
├── api-route.ts                            # Wrapper auth->params->body->zod->ownership->assertAdult->handler->error-map (dipakai semua route JSON)
├── auth.ts                                 # Bearer / ?token= resolver, assertAdult(), generateToken()
├── sse-hub.ts                              # Per-trip SSE emitter + ring buffer 200 event + Last-Event-ID
├── db/
│   ├── client.ts                           # Singleton postgres.js + drizzle instance
│   ├── schema.ts                           # 11 tabel Drizzle (trips, members, sessions, items, ...)
│   └── seed.ts                             # Idempotent seed untuk Jury Demo Trip (kode "482910", Lembang)
├── services/
│   ├── trips.ts                            # Create trip, lookup by code, join, phase transition, progress
│   ├── items.ts                            # CRUD item, POST /actions dengan dedupe clientActionId
│   ├── stops.ts                            # CRUD stops + durasi
│   ├── memories.ts                         # Memory list/search (similarity q) + create (+ mirror LightRAG di B3)
│   └── weather.ts                          # MET Norway (api.met.no, Expires cache) + preset/Nominatim geocode + fallback
├── integrations/
│   ├── lightrag.ts                         # LightRAG client X-API-Key, insert & query (tidak pernah throw -> null)
│   ├── telegram.ts                         # grammy Api stateless {fetch: serverFetch} -> Mi Band (graceful no-op jika env kosong)
│   └── web-push.ts                         # web-push VAPID sender + classifyPushStatus (graceful no-op jika env kosong)
└── agent/
    ├── model.ts                            # Provider factory: OpenRouter <-> Gemini via `ai-fallback` v3
    ├── run-agent.ts                        # Satu runner: generateText + Output.object + telemetry {functionId} + actions dari toolResults
    ├── tools.ts                            # 11 Zod tools (kontrak SPEC.md §5); span tool otomatis, tanpa traceTool()
    ├── voice.ts                            # VoiceSetup (POST /api/voice) + VoiceTrip (POST /api/trips/:id/voice) — dua export, satu file
    ├── planner.ts                          # Instant 80% Draft & Brain-Dump extractor
    ├── flashback.ts                        # Cross-Trip Flashback query ke LightRAG (threshold 0.72)
    ├── vision.ts                           # Multimodal VLM box_2d (0-1000) + HITL Guardrail
    ├── debrief.ts                          # Garmin Debrief + AI retrospective -> auto-ingest LightRAG
    └── monitor.ts                          # Proactive Escalation Monitor (cron + escalation_logs lock)

app/api/
├── health/route.ts                         # GET /api/health (+ status DB/LightRAG/Phoenix opsional)
├── demo/trip/route.ts                      # GET /api/demo/trip (ensure seed + return Ayah token)
├── session/route.ts                        # GET /api/session (200 atau 204)
├── weather/route.ts                        # GET /api/weather?origin=&destination=
├── flashback/route.ts                      # GET /api/flashback?familyName=&destination=
├── voice/route.ts                          # POST /api/voice
├── push/subscribe/route.ts                 # POST /api/push/subscribe
├── families/[familyKey]/flashback/route.ts # GET /api/families/:familyKey/flashback
└── trips/
    ├── route.ts                            # POST /api/trips
    ├── join/route.ts                       # POST /api/trips/join
    ├── by-code/[code]/route.ts             # GET /api/trips/by-code/:code
    └── [tripId]/
        ├── route.ts                        # GET /api/trips/:tripId
        ├── phase/route.ts                  # PATCH /api/trips/:tripId/phase
        ├── connect/route.ts                # PATCH /api/trips/:tripId/connect
        ├── actions/route.ts                # POST /api/trips/:tripId/actions
        ├── events/route.ts                 # GET /api/trips/:tripId/events (SSE)
        ├── items/route.ts                  # POST /api/trips/:tripId/items
        ├── items/[itemId]/route.ts         # PATCH & DELETE /api/trips/:tripId/items/:itemId
        ├── stops/route.ts                  # POST /api/trips/:tripId/stops
        ├── stops/[stopId]/route.ts         # PATCH /api/trips/:tripId/stops/:stopId
        ├── memories/route.ts               # GET & POST /api/trips/:tripId/memories
        ├── alerts/trigger/route.ts         # POST /api/trips/:tripId/alerts/trigger
        ├── plan/generate/route.ts          # POST /api/trips/:tripId/plan/generate
        ├── plan/brain-dump/route.ts        # POST /api/trips/:tripId/plan/brain-dump
        ├── voice/route.ts                  # POST /api/trips/:tripId/voice
        ├── vision/route.ts                 # POST /api/trips/:tripId/vision
        └── debrief/route.ts                # GET /api/trips/:tripId/debrief
```

---

## 3. Urutan Eksekusi 4 Fase

| Fase | Fokus | Dependensi Eksternal yang Dibutuhkan Saat Uji |
|---|---|---|
| **B1** | PostgreSQL + Drizzle schema/seed, auth, SSE hub, MET Norway weather, & seluruh endpoint CRUD non-AI | `DATABASE_URL` |
| **B2** | Arize Phoenix OTLP (`instrumentation.ts`, `registerTelemetry` + `telemetry:{functionId}`), LightRAG client (`X-API-Key`), Provider Factory (`OpenRouter` ↔ `Gemini`), Telegram & Web Push adapters | `OPENROUTER_API_KEY` (atau `GOOGLE_GENERATIVE_AI_API_KEY`), `LIGHTRAG_*`, `PHOENIX_*` |
| **B3** | Autonomous AI Agent (11 tools + Voice Setup, Walkie-Talkie Multi-Tool, Flashback, Planner/Brain-Dump, Vision Sweep HITL, Garmin Debrief → LightRAG) | B1 + B2 |
| **B4** | Proactive Escalation Monitor (`escalation_logs` lock + Telegram/Mi Band + Web Push), `POST /alerts/trigger`, & Live E2E Cutover (`NEXT_PUBLIC_API_MODE=live`) | B1–B3 (+ `TELEGRAM_*` / `VAPID_*` opsional) |

---

## 4. Indeks Task (19 task vertikal)

Prompt kerja sekarang hidup sebagai **19 berkas task** di `docs/prompts/backend/`
(satu berkas = satu sesi agent, berakhir dengan layar frontend yang berfungsi di mode `live`).
Urutan & dependensi: [`docs/prompts/backend/INDEX.md`](backend/INDEX.md).

| Fase | Task |
|---|---|
| **B1** (6) | [B1-01 Fondasi+DB+demo](backend/B1-01-fondasi-db-demo.md) · [B1-02 Siklus hidup trip](backend/B1-02-trip-lifecycle-write.md) · [B1-03 SSE](backend/B1-03-sse-events.md) · [B1-04 Items+actions](backend/B1-04-items-actions.md) · [B1-05 Stops+memories](backend/B1-05-stops-memories.md) · [B1-06 Weather](backend/B1-06-weather.md) |
| **B2** (4) | [B2-01 Model+telemetry](backend/B2-01-model-telemetry.md) · [B2-02 LightRAG](backend/B2-02-lightrag.md) · [B2-03 Web Push](backend/B2-03-web-push.md) · [B2-04 Telegram](backend/B2-04-telegram.md) |
| **B3** (7) | [B3-01 Runner+voice stub](backend/B3-01-runner-voice-stub.md) · [B3-02 Tools](backend/B3-02-tools.md) · [B3-03 Voice setup](backend/B3-03-voice-setup.md) · [B3-04 Voice trip](backend/B3-04-voice-trip.md) · [B3-05 Planner](backend/B3-05-planner.md) · [B3-06 Vision](backend/B3-06-vision.md) · [B3-07 Debrief+flashback](backend/B3-07-debrief-flashback.md) |
| **B4** (2) | [B4-01 Monitor](backend/B4-01-monitor.md) · [B4-02 Live cutover](backend/B4-02-live-cutover.md) |

> Empat prompt besar versi lama (B1–B4 × 4 step) digantikan pemecahan ini per keputusan audit
> [`docs/research/2026-12-13-backend-ai-reuse-and-code-reduction.md`](../research/2026-12-13-backend-ai-reuse-and-code-reduction.md):
> `apiRoute` bersama, DROP `integrations/phoenix.ts`, `telemetry: { functionId }` (bukan
> `experimental_telemetry`), LightRAG `X-API-Key` (bukan `/login` JWT), satu `run-agent.ts`.
> Teks lama tetap dapat dipulihkan dari riwayat git bila perlu dibandingkan.
