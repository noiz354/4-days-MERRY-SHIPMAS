# Audit Reuse, Porting & Code-Reduction — Backend + AI Layer (Pre-B1..B4)

Tanggal: 13 Des 2026 · read-only audit (tidak ada file aplikasi yang diubah).
Sumber: `docs/prompts/BACKEND-ARCHITECTURE-AND-PROMPTS.md`, `docs/MOCK-API.md`,
`package.json`, `mock/server.mjs`, `scripts/check-*.mjs`, `.dependency-cruiser.cjs`,
`lib/api.ts`, `lib/types.ts`, `lib/use-trip-events.ts`, `adopt/*`, `node_modules/*`.

Versi terpasang yang dipakai sebagai bukti (dibaca dari `node_modules/*/package.json`):
`ai 7.1.5` · `@ai-sdk/otel 1.0.196` · `@ai-sdk/google 4.0.139` · `@ai-sdk/provider 4.0.40` ·
`@arizeai/openinference-vercel 3.3.8` · `@arizeai/phoenix-otel 3.1.1` ·
`@arizeai/openinference-core 2.9.3` · `ai-fallback 3.0.0` ·
`@openrouter/ai-sdk-provider 3.1.0` · `web-push 4.0.0` · `grammy 1.48.0` ·
`drizzle-orm 0.45.4` · `postgres 4.3.0` · `zod 4.6.7` · `next 16.5.1`.

---

## 1. Ringkasan Eksekutif & Estimasi Pengurangan Kode

Tiga temuan yang mengubah rencana B1–B4:

1. **Telemetry AI SDK 7 sudah native.** `ai@7.1.5` punya `registerTelemetry(...)` +
   opsi per-call `telemetry` (bukan `experimental_telemetry`), dan `@ai-sdk/otel`
   menyediakan `class OpenTelemetry implements Telemetry` yang otomatis membuat span
   LLM **dan** tool. `@arizeai/openinference-vercel@3.3.8` **tidak** mengekspor
   `traceAgent/traceTool/traceRetriever` — ia hanya span processor + `enrichSpan`.
   Artinya rencana `lib/server/integrations/phoenix.ts` (wrapper manual) **harus dihapus**,
   bukan ditulis. Sisa satu-satunya span manual: retrieval LightRAG (`withSpan` 1 baris).
2. **`ai-fallback@3.0.0` cocok persis** karena `ai@7` memakai `LanguageModelV4`
   (bukan V2/V3 seperti asumsi prompt). `adopt/devyanshyadav-librenote-ai` sudah
   memakai kombinasi `ai ^7.0.187` + `ai-fallback ^3.0.0` + `Output.object` —
   itu sumber COPY-ADAPT terbaik untuk runner agent.
3. **Boilerplate route + SSE bisa dipotong besar** dengan meniru
   `adopt/vespaiach-tracklite` (peta `DomainErrorKind → status`, tanpa lisensi →
   pola saja) dan `adopt/buildsense-ai-sumi` (route SSE `Last-Event-ID` + cleanup abort).

### Estimasi baris (EST — dihitung dari struktur modul §2, bukan hasil ukur)

| Fase | Isi | Sebelum | Sesudah | Δ |
|---|---|---|---|---|
| **B1** | 18 route + `env/http/errors/auth/sse-hub` + `db/*` + 4 service | ~2.200 | ~1.320 | **−880 (−40%)** |
| **B2** | `instrumentation.ts`, model, lightrag, telegram, web-push, health `?deep` | ~435 | ~250 | **−185 (−43%)** |
| **B3** | 8 route + 7 modul agent + 11 tools | ~1.220 | ~700 | **−520 (−43%)** |
| **B4** | `agent/monitor.ts` + `alerts/trigger` | ~240 | ~130 | **−110 (−46%)** |
| **Total** | ~54 file | **~4.095** | **~2.400** | **≈ −1.700 (−41%)** |

Pengurangan terbesar: (a) `apiRoute` wrapper ≈ −450..580 baris di 29 handler,
(b) satu runner agent + `Output.object` ≈ −280 baris, (c) phoenix wrapper yang
tidak perlu ≈ −70 baris, (d) aturan cache MET Norway hasil port ≈ −75 baris,
(e) SSE route/hub hasil port ≈ −50 baris. Tidak ada guardrail yang dilanggar:
nol barrel, satu pintu `fetch(`, route ≤120, service ≤220, paritas `docs/MOCK-API.md`.

---

## 2. Temuan per Area (1–7)

### Area 1 — Route Handler boilerplate (27 file / 29 handler)

Bukti yang dibaca:

- `adopt/vespaiach-tracklite/src/app/api/_route.ts` (102 baris, **tanpa LICENSE**):
  `statusOfKind: Record<DomainErrorKind, number>` (401/403/404/409/410/422/429/503),
  guard CSRF `origin`/`sec-fetch-site`, logger `method/path/status/durationMs`,
  dan overload `apiRoute(schema, handler)` yang mem-parse body sekali.
- `adopt/kevinrivm-vocero-crm/src/app/api/events/route.ts` (75 baris, MIT):
  route tipis; Zod tidak di route (validasi di service) — pola ini **tidak** cocok
  untuk kita karena kontrak `VALIDATION` harus 400 sebelum service.
- `mock/server.mjs:94-110` — resolver auth tunggal; `demo-ayah-token` literal;
  `ROLE_LOCKED` dicek per-handler (12 tempat) → sumber duplikasi yang bisa dihapus.

Rancangan: satu `apiRoute` yang memegang **urutan tetap**
`auth → params → body(2 MB) → zod → ownership → assertAdult → handler → error map`.
Setiap route tinggal mendeklarasikan schema + satu fungsi. Penghematan realistis
15–20 baris/handler (dari 45–60 → 18–25), total **≈ −450..580 baris**, dan yang
lebih penting: hanya ada **satu** tempat yang bisa salah soal `ROLE_LOCKED`
vs `FORBIDDEN` (403) dan `NO_TOKEN` vs `INVALID_TOKEN` (401).

Catatan guardrail: `export const runtime/dynamic` tetap harus literal di file route
(Next mewajibkan segment config statis) — wrapper tidak boleh menyembunyikannya.
Route SSE tidak dibungkus (mengembalikan `Response` stream; wrapper wajib
pass-through bila handler mengembalikan `Response`).

### Area 2 — Database & schema duplication

- `adopt/devyanshyadav-librenote-ai/src/db/index.ts` (25 baris, MIT): singleton
  `postgres(env.DATABASE_URL)` + `drizzle(conn,{schema})` + `globalThis` guard dev.
  **COPY-ADAPT langsung**; buang `prepare:false` (itu khusus Supabase pooler) dan
  `max:5` boleh dipertahankan.
- `adopt/Vladkarok-email-to-telegram/src/db/client.ts` + `boundedTransaction.ts`
  (MIT): memakai `drizzle-orm/node-postgres` (`pg`), bukan `postgres.js` → **jangan
  dicopy**; hanya ide `set_config('statement_timeout',…,true)` yang berguna bila
  monitor cron bertabrakan dengan request.
- Dedupe `clientActionId` dan lock `escalation_logs` **tidak butuh abstraksi**:
  `db.insert(t).values(…).onConflictDoNothing({target: […] }).returning()` sudah
  ada di drizzle 0.45.4 (`insert.d.ts:130-138`) dan mengembalikan `[]` saat konflik
  → 6–8 baris per kasus, tanpa helper.
- Duplikasi DTO bisa dihapus dengan `table.$inferSelect` / `$inferInsert`
  (`drizzle-orm/table.d.ts:23-26`). Wire type di `lib/types.ts` sudah ada
  (`Item`, `Member`, `Trip`, `Stop`, `Memory`), jadi service boleh mengembalikan
  row hasil `select()` dan route mengembalikan row itu apa adanya — **tanpa lapisan
  mapper**. Syarat: objek kolom Drizzle memakai nama camelCase (`displayName`) dan
  kolom internal (token, `createdAt` internal) tidak di-`select(*)`.

### Area 3 — SSE stream & heartbeat

- `adopt/kevinrivm-vocero-crm/src/app/api/events/route.ts` (75, MIT): idiom cleanup
  terbaik — `send()` yang menangkap throw `controller.enqueue`, `cleanup()` idempoten
  (clear interval, unsubscribe, close), dipanggil dari `req.signal` `abort` **dan**
  `cancel()`.
- `adopt/buildsense-ai-sumi/app/api/ui/events/route.ts` (152, MIT): sudah memuat
  `Last-Event-ID` replay, frame `id:`, heartbeat 20 s, `sentIds` budget 200,
  `retry`, dan `X-Accel-Buffering: no` — **paling dekat** dengan kontrak kita.
- Selisih yang harus dibuang: poll 1 s ke durable log (`listUiEvents`) dan
  `subscribeUiEvents`. Kita memakai ring buffer 200 in-memory per trip
  (`mock/server.mjs:8,37-40`), jadi poll/durable **tidak perlu**.
- Potongan final: `sse-hub.ts` ≈45 baris (Map trip→`Set<controller>` + ring 200 +
  `emit(tripId,event,data)`), `events/route.ts` ≈45–55 baris (auth `?token=`,
  replay `Last-Event-ID`, heartbeat 20 s, cleanup). Total ≈100 baris vs rencana
  ~140; yang dihapus adalah kode paling rawan leak (interval tak dibersihkan).

### Area 4 — AI SDK v7 + failover + Phoenix (bukti lengkap di §4)

Jawaban tegas:

**(a) Span otomatis? YA — untuk LLM, step, dan tool.** `ai@7.1.5` mengekspor
`registerTelemetry(...integrations: Telemetry[])`; `Telemetry` punya `onStart`,
`onStepStart`, `onLanguageModelCallStart/End`, `executeTool`, `onEnd`.
`@ai-sdk/otel@1.0.196` mengimplementasikannya (`class OpenTelemetry implements Telemetry`)
dan memakai tracer global bila `tracer` tidak diberikan
(`dist/index.js:1057: this.tracer = options.tracer ?? trace.getTracer("gen_ai")`).
`@arizeai/phoenix-otel@3.1.1` `register()` memasang provider global + span processor
`LazyOpenInferenceSpanProcessor` (default) yang memuat processor OpenInference dari
`@arizeai/openinference-vercel`. Jadi rantainya **3 baris**:
`register({projectName,url,apiKey,batch:true})` → `registerTelemetry(new OpenTelemetry())`
→ per call `telemetry: { functionId: "voice-trip" }`.

Yang **tidak** otomatis dan tetap perlu 1 baris kita: retrieval LightRAG (bukan call
AI SDK) → `withSpan(fn, { kind: "RETRIEVER", name: "lightrag.query" })` dari
`@arizeai/openinference-core`. `traceTool`/`traceAgent` **tidak perlu ada**.
Nama span root bisa diatur lewat `OpenTelemetry({ agentSpanName: "functionId" })`
sehingga Phoenix menampilkan `invoke_agent voice-trip`.

**(b) 6 modul agent bisa berbagi 1 runner? YA.** `generateText` menerima `output`,
`stopWhen`, `maxRetries`, `tools`, `telemetry` sekaligus (lihat §4). Satu
`runAgent({functionId, schema, system, prompt, tools, maxSteps, images})` mengembalikan
`{ output, actions, usage }`; `actions[]` diambil dari `result.toolResults`
(`{ toolName, output }`) — bukan dari bookkeeping manual. `voice-setup`, `planner`,
`flashback`, `vision`, `debrief`, `voice-trip` menjadi modul 35–50 baris berisi
prompt + schema saja. Estimasi −280 baris.

**(c) `ai-fallback@3` kompatibel? YA, dan lebih murah daripada wrapper sendiri.**
`createFallback` menerima `LanguageModelV4`, `FallbackModel implements LanguageModelV4`
dengan `specificationVersion:"v4"`; peer `@ai-sdk/provider >=4.0.0` (terpasang 4.0.40);
`@ai-sdk/google` 4.0.139 mengembalikan `LanguageModelV4`; OpenRouter
`OpenRouterChatLanguageModel implements LanguageModelV4`. Default
`modelResetInterval = 3 menit`, `retryAfterOutput = true`. Menulis wrapper 20 baris
akan mengulang `doGenerate`+`doStream` dan kehilangan reset/onError → **pakai library**.

Risiko nyata (bukan teori): `NoObjectGeneratedError` terjadi **setelah** model
menjawab, jadi failover tidak otomatis pindah model; runner harus menangkapnya dan
mengembalikan `502 AI_BAD_OUTPUT` (atau mencoba 1× model berikutnya secara eksplisit).

### Area 5 — LightRAG client

- `adopt/actovia-ai-actovia/src/main/lib/knowledge-base/lightrag-client.ts`
  (146, MIT): satu `call<T>(path, init)` dengan `okStatuses`, `res.json().catch(()=>({}))`
  (toleran API yang berubah bulanan), lalu `health/insertText/deleteDoc/trackStatus/retrieve`.
  `retrieve` sudah memakai `only_need_context:true` + `include_references:true`
  dalam **satu** call → tidak perlu fallback `/query/data`.
- `adopt/lalitsuryan-lightragmcp/index.js` (MIT): daftar endpoint nyata
  `POST /documents/text`, `/documents/texts`, `/query`, `/query/stream`, `/query/data`.
- `adopt/chacharin-mcp-lightrag/app/lightrag.py` (MIT): memakai **API key**, bukan JWT;
  trik murah untuk cek key saat `/health` publik:
  `GET /documents/pipeline_status` → 401/403 = key ditolak, 200 = diterima.
- **Koreksi arsitektur**: tidak ada satu pun repo adopsi yang memakai `POST /login` JWT.
  Rencana B2 harus mengganti `LIGHTRAG_USERNAME/PASSWORD` + token cache + re-login 401
  dengan `LIGHTRAG_API_KEY` (header `X-API-Key`). Itu menghapus ≈35 baris state
  (cache token, retry 401) dan sekaligus menjawab `CVE-2026-85734` (tanpa rate limit
  di `/login`) & `CVE-2026-61736` (CORS wildcard + credentials): pakai key, pin
  server `v1.5.5+`, jangan ekspos ke publik. `/login` hanya sebagai fallback opsional
  di belakang env, bukan jalur default.

### Area 6 — Adapter eksternal

- **MET Norway** — `adopt/whispaste-whispaste/lib/core/overview/weather.dart:371-440`
  (MIT) adalah algoritma murni: `weatherServerTtl(expires,date,now)` =
  `Expires − Date` (diukur terhadap jam server, bukan jam lokal), lalu
  `weatherNextAfterAnswer` (min 60 mnt, maks 6 jam), `weatherNextAfterThrottle`
  (pakai `Retry-After`, min 60 mnt), `weatherNextAfterFailure` (30 mnt).
  `adopt/AlexanderHoogsteyn-ClariGrid/clarigrid/providers/metno.py` (Apache-2.0)
  menambahkan dua aturan ToS: koordinat **maks 4 desimal** dan `User-Agent`
  identitas aplikasi (`_SESSION.headers["User-Agent"] = "clarigrid/0.11.0 (…)"`).
  Target TS: 4 fungsi murni + 3 konstanta + parser compact ≈ 70 baris (vs ~160 bila
  ditulis bebas).
- **Web Push 4.0** — `adopt/maca134-asku/api/push.ts` (26, MIT) menunjukkan bentuk
  minimal: `webpush.sendNotification(sub, payload, {vapidDetails, TTL, urgency})`
  lalu `catch (e) { if (e instanceof webpush.WebPushError) return e.statusCode }`.
  `adopt/saya-ch-dsh-mobile/src/mobile-push/sender.ts:121-131` (Apache-2.0) memberi
  fungsi murni `safeStatus`: 2xx accepted · 404/410 gone · 401/403 suspended ·
  429 retry (`Retry-After`) · 5xx retry · sisanya permanent. PORT-ALGO 10 baris;
  aksi DB: `gone` → hapus subscription, `suspended` → tandai nonaktif, `retry` →
  biarkan antrean monitor.
- **Telegram (`grammy`)** — `adopt/Vladkarok-email-to-telegram/src/telegram/sender.ts`
  + `nudge.ts:76-84` (MIT) memakai `api.sendMessage(chatId, text, {parse_mode})`
  dengan `Api` yang di-inject dan `err instanceof GrammyError && err.error_code === 403`
  untuk "bot diblokir". Tidak ada `bot.start()` / polling loop → cocok untuk alert
  Mi Band. `grammy@1.48.0` mendukung `new Api(token, { fetch })`
  (`out/core/client.d.ts:154: fetch?: typeof fetch`), jadi `lib/server/http.ts`
  bisa mengekspor `serverFetch: typeof fetch` dan grammy tetap patuh pada aturan
  satu pintu `fetch(`.

### Area 7 — Yang bisa dihapus/digabung dari peta modul §2

| Item di peta | Keputusan | Alasan |
|---|---|---|
| `lib/server/integrations/phoenix.ts` (traceAgent/traceTool/traceRetriever) | **DROP** | Span LLM/tool dibuat `@ai-sdk/otel`; helper manual hanya menambah 60 baris dan berisiko span ganda |
| `agent/voice-setup.ts` + `agent/voice-trip.ts` | **MERGE** → `agent/voice.ts` (2 export) | Persona/prompt & retry sama; beda hanya schema output |
| `agent/run-agent.ts` (baru) | **ADD** | Satu tempat `Output.object`, `maxRetries`, `telemetry`, error→`AppError` |
| `integrations/lightrag.ts` | **SHRINK** | API key (bukan JWT) menghapus token cache + re-login |
| `services/weather.ts` | **SHRINK** | Algortima TTL hasil port; sisanya parser compact |
| `sse-hub.ts` + `events/route.ts` | **SHRINK** | Port sumi tanpa poll/durable |
| retry helper sendiri / JSON repair (`extractJsonMiddleware` + `repairJsonTextValue` ala librenote) | **DROP** | `maxRetries` native + `Output.object`; repair hanya jika uji PoC membuktikan perlu |
| mapper DTO (`toItemDto` dll.) | **DROP** | `$inferSelect` + `lib/types.ts` sudah identik |
| `lib/server/services/stops.ts` | **KEEP** | Batas 220 baris; merge dengan trips akan melewati batas |
| `lib/server/env.ts` | **KEEP** (~40) | Fail-fast Zod; setara 25 baris if-chain, tapi Zod memberi pesan field |

---

## 3. Matriks Adopsi & Pengurangan Kode

Strategi: **COPY-ADAPT** = salin lalu sesuaikan tipe/konvensi; **PORT-ALGO** = ambil
algoritma murni, tulis ulang idiom TS kita; **NATIVE-SDK** = jangan tulis, pakai API
library; **MERGE**/**DROP** = perubahan struktur.

| Target Modul Kita | Sumber (path + line / package) | Strategi | Lisensi | Kode Custom yang Dihilangkan | Catatan Guardrail |
|---|---|---|---|---|---|
| `lib/server/api-route.ts` (baru, ~70) | `adopt/vespaiach-tracklite/src/app/api/_route.ts:1-102` (peta `statusOfKind`, overload schema+handler, logger) | PORT-ALGO | **Tanpa LICENSE** → pola saja, jangan copy baris | auth+parse+zod+role+error try/catch di 29 handler (−450..580) | Route ≤120 tetap; `runtime/dynamic` literal di file route; pass-through bila handler balikan `Response` |
| `lib/server/errors.ts` (~30) | `_route.ts:9-18` (peta kind→status) + `mock/server.mjs` tabel kode error | PORT-ALGO | tanpa LICENSE | if/else status di tiap handler | Pesan default Bahasa Indonesia dipertahankan agar paritas `MOCK-API.md` |
| `lib/server/auth.ts` (~55) | `mock/server.mjs:94-110,289` + `docs/MOCK-API.md` | PORT-ALGO | milik repo | cek Bearer/`?token=`/`demo-ayah-token` berulang | `FORBIDDEN` (bukan trip) ≠ `ROLE_LOCKED` (bukan ADULT); `actions` terbuka untuk KID |
| `lib/server/http.ts` (~45) | native `fetch` + `AbortSignal.timeout` | NATIVE-SDK | — | adapter fetch per integrasi (4×) | Satu-satunya `fetch(` server; ubah `check-forbidden-patterns.mjs` hanya untuk file ini; ekspor `serverFetch: typeof fetch` untuk grammy |
| `lib/server/sse-hub.ts` (~45) | `mock/server.mjs:8,37-40` (ring 200) + `adopt/buildsense-ai-sumi/src/ui-bus/event-bus.ts` (subscribe) | PORT-ALGO | MIT (sumi) | Map controller+ring+emit yang ditulis manual | Tanpa poll/durable; id global monoton per trip |
| `app/api/trips/[tripId]/events/route.ts` (~50) | `adopt/buildsense-ai-sumi/app/api/ui/events/route.ts:1-152` (frame `id:`, replay `Last-Event-ID`, heartbeat 20 s) + `adopt/kevinrivm-vocero-crm/src/app/api/events/route.ts:20-75` (cleanup abort/cancel) | PORT-ALGO | MIT / MIT | poll loop, sentIds budget, `ready` frame, durable replay | Route ≤120; header `X-Accel-Buffering:no`, `retry: 3000`; token via `?token=` (EventSource tidak bisa kirim header) |
| `lib/server/db/client.ts` (~20) | `adopt/devyanshyadav-librenote-ai/src/db/index.ts:1-25` | COPY-ADAPT | MIT | boilerplate pool+guard HMR | Hapus `prepare:false` (khusus Supabase); `drizzle-orm/postgres-js` sesuai `postgres@4.3.0` |
| `drizzle.config.ts` (~12) | `adopt/devyanshyadav-librenote-ai/drizzle.config.ts` (baca `.env.local` → `.env`) | COPY-ADAPT | MIT | konfigurasi kit manual | Jangan print `DATABASE_URL` |
| `lib/server/db/schema.ts` | `table.$inferSelect` / `$inferInsert` (`drizzle-orm/table.d.ts:23-26`) | NATIVE-SDK | — | tipe DTO manual di `services/*` (−60..70) | Kolom internal jangan ikut `select()`; camelCase = wire field |
| dedupe `actions` & `escalation_logs` | `insert().onConflictDoNothing({target}).returning()` (`drizzle-orm/pg-core/query-builders/insert.d.ts:130-138`) | NATIVE-SDK | — | helper dedupe/transaksi sendiri | Return `[]` = konflik → `deduped:true` tanpa emit SSE kedua |
| `lib/server/services/weather.ts` (~85) | `adopt/whispaste-whispaste/lib/core/overview/weather.dart:371-440` + `adopt/AlexanderHoogsteyn-ClariGrid/clarigrid/providers/metno.py:1-60` + `core/http.py:29` | PORT-ALGO | MIT / Apache-2.0 | cache/TTL/backoff sendiri (−75) | 4 desimal + `WEATHER_USER_AGENT` wajib (ToS); fallback deterministik saat network error |
| `lib/server/integrations/lightrag.ts` (~85) | `adopt/actovia-ai-actovia/src/main/lib/knowledge-base/lightrag-client.ts:1-146` + endpoint `adopt/lalitsuryan-lightragmcp/index.js:429-501` + cek key `adopt/chacharin-mcp-lightrag/app/lightrag.py:186-205` | COPY-ADAPT | MIT / MIT / MIT | token cache + re-login 401 + fallback `/query/data` (−45) | `X-API-Key`; lewat `http.ts`; timeout `LIGHTRAG_TIMEOUT_MS` → `null` (bukan throw); server `v1.5.5+` |
| `lib/server/integrations/phoenix.ts` | — | **DROP** | — | 60 baris wrapper `traceAgent/traceTool/traceRetriever` | Diganti `registerTelemetry(new OpenTelemetry())` + `telemetry:{functionId}` per call |
| `instrumentation.ts` (~15) | `adopt/cephalization-phoenix-jev-example/src/instrumentation.ts` (bentuk `register({projectName,url,batch})`) + `@arizeai/phoenix-otel` + `@ai-sdk/otel` | COPY-ADAPT | MIT (contoh) | setup OTel manual, exporter, processor | Urutan: `register()` **dulu**, lalu `registerTelemetry`; guard `NEXT_RUNTIME==="nodejs"`; `globalThis` guard HMR |
| `lib/server/agent/model.ts` (~40) | `adopt/devyanshyadav-librenote-ai/src/lib/ai/chat-model.ts:1-35` | COPY-ADAPT | MIT | urutan provider/fallback manual | `createFallback({models:[…], onError})`; buang jika key kosong; `503 AI_NOT_CONFIGURED` |
| `lib/server/agent/run-agent.ts` (~85) | `adopt/devyanshyadav-librenote-ai/src/lib/ai/generate-structured-output.ts:30-90` | COPY-ADAPT | MIT | JSON parsing/validasi/retry/telemetry per modul (−280) | Buang `retryAsync`+`json-repair`; pakai `maxRetries`; `Output.object({schema})`; `result.output` bisa `null` → `502` |
| `lib/server/agent/tools.ts` (~180) | `ai` `tool()` + `zod` native; bentuk dari `docs/SPEC.md` §5 | NATIVE-SDK | — | wrapper `traceTool` + schema manual | Tool execute memanggil service + `sse-hub.emit`; ADULT check di dalam tool (KID tidak boleh) |
| `lib/server/agent/voice.ts` (~2×45) | gabungan `voice-setup` + `voice-trip` di peta §2 | MERGE | — | duplikasi persona/prompt/error handling | `stopWhen: stepCountIs(5)`; `actions[]` dari `result.toolResults` |
| `lib/server/agent/{planner,flashback,vision,debrief}.ts` (~40-60 each) | `run-agent.ts` + schema di `docs/SPEC.md` | refactor internal | — | boilerplate generate/parse per modul | HITL & threshold 0.72/0.80 tetap **kode kita**, jangan diserahkan ke LLM |
| `lib/server/integrations/telegram.ts` (~40) | `adopt/Vladkarok-email-to-telegram/src/telegram/sender.ts:113-136` + `nudge.ts:76-84` | COPY-ADAPT | MIT | error mapping + retry + client sendiri | `new Api(token, { fetch: serverFetch })`; stateless tanpa polling; `GrammyError.error_code` 403/429/400 |
| `lib/server/integrations/web-push.ts` (~50) | `adopt/maca134-asku/api/push.ts:12-27` + `adopt/saya-ch-dsh-mobile/src/mobile-push/sender.ts:121-131` | COPY-ADAPT + PORT-ALGO | MIT / Apache-2.0 | klasifikasi status + `WebPushError` handling (−30) | `web-push@4.0.0`; 404/410 hapus row; 401/403 tandai; 5xx/429 retry terbatas; graceful no-op tanpa VAPID |
| `lib/server/services/{trips,items,stops,memories}.ts` | `mock/server.mjs` perilaku + `lib/types.ts` | PORT-ALGO | milik repo | mapper DTO | ≤220 baris/file; phase transition satu arah, `409 INVALID_TRANSITION` |

Catatan lisensi terverifikasi dari file `LICENSE` di `adopt/`:
MIT — vocero-crm, sumi, actovia, whispaste, email-to-telegram, asku, librenote-ai,
media-log, lightragmcp, chacharin. Apache-2.0 — dsh-mobile, ClariGrid.
**Tanpa LICENSE — tracklite** (all rights reserved): pola `statusOfKind`/overload boleh
ditiru sebagai ide, baris kodenya tidak boleh disalin.

---

## 4. Verifikasi API Aktual (`ai@7.1.5` + OTel + `ai-fallback@3`)

Semua path di bawah relatif ke `node_modules/`.

| Simbol | Bukti (file:line) | Isi |
|---|---|---|
| `registerTelemetry` | `ai/dist/index-rvUAbHsi.d.ts:11883` | `declare function registerTelemetry(...integrations: Telemetry[]): void` |
| `interface Telemetry` | `…:5495` | `onStart`, `onStepStart`, `onLanguageModelCallStart/End`, `onToolExecutionStart/End`, `executeTool`, `onEnd`, `experimental_durable` |
| `TelemetryOptions` | `…:1345-1400` | `isEnabled?` ("Enabled by default when a telemetry integration is registered"), `functionId?`, `recordInputs/Outputs?`, `integrations?` |
| `experimental_telemetry` | `…:6301` + komentar `5728` | `@deprecated Use \`telemetry\` instead`; "Prefer using `registerTelemetry()` from 'ai'" |
| `generateText` | `…:6274` | `generateText<…>(options: GenerateTextOptions<…>): Promise<GenerateTextResult<…>>` |
| `GenerateTextResult.output` | `…:6019` | `readonly output: InferCompleteOutput<OUTPUT>`; `@throws NoOutputGeneratedError` |
| `output` param | `…:6276` (destructure internal) + `…:4726-4727` | `generateText({ output: Output.object({schema}) })` |
| `stepCountIs` | `ai/dist/index.d.ts` export list | `isStepCount as stepCountIs` |
| `OpenTelemetry` | `@ai-sdk/otel/dist/index.d.ts:940` | `export declare class OpenTelemetry implements Telemetry`; ctor `{tracer?, agentSpanName?, enrichSpan?, …}` |
| tracer default | `@ai-sdk/otel/dist/index.js:1057` | `this.tracer = options.tracer ?? trace.getTracer("gen_ai")` → provider global |
| `register` | `@arizeai/phoenix-otel/dist/src/register.d.ts:270` | `register(params: RegisterParams): SdkTracerProvider`; param `{projectName,url,apiKey,headers,batch,global}` |
| processor default | `@arizeai/phoenix-otel/dist/src/register.js:459` | `new LazyOpenInferenceSpanProcessor(…)` |
| export openinference-vercel | `@arizeai/openinference-vercel/dist/esm/index.d.ts` | hanya `OpenInferenceSpanProcessor`, `enrichSpanWithOpenInference`, `isOpenInferenceSpan`, `SpanFilter` → **tidak ada** `traceAgent/traceTool/traceRetriever` |
| re-parenting | `…/OpenInferenceSpanProcessor.d.ts:44-60` | memfilter span non-AI (mis. HTTP Next.js) dan me-root ulang `ai.generateText` |
| `withSpan` | `@arizeai/openinference-core/dist/esm/helpers/withSpan.d.ts` | `withSpan<Fn>(fn, {kind:"RETRIEVER", name, attributes})` |
| `createFallback` | `ai-fallback/dist/index.d.ts:1-30` | `createFallback({models: Array<LanguageModelV4｜FallbackModelSettings>, retryAfterOutput?, modelResetInterval?, shouldRetryThisError?, onError?}): FallbackModel` |
| `FallbackModel` | sama | `implements LanguageModelV4`, `specificationVersion:"v4"`; peer `@ai-sdk/provider >=4.0.0` |
| provider spec | `@ai-sdk/google/dist/index.d.ts:2285`; `@openrouter/ai-sdk-provider/dist/index.d.ts:670` | keduanya `LanguageModelV4`; `@ai-sdk/provider` terpasang 4.0.40 |
| `web-push` error | `web-push` 4.0.0 dipakai asku: `error instanceof webpush.WebPushError → error.statusCode` | status push service tersedia tanpa parsing |
| `grammy` fetch | `grammy/out/core/client.d.ts:154` | `fetch?: typeof fetch` (bisa diisi `serverFetch`) |
| `grammy` error | `grammy/out/core/error.d.ts:13-21` | `class GrammyError { error_code: number }` |

Kesimpulan operasional:

1. `lib/server/integrations/phoenix.ts` **tidak ditulis**. Cukup:
   `instrumentation.ts` → `register({...})` + `registerTelemetry(new OpenTelemetry({ agentSpanName: "functionId" }))`.
2. Setiap panggilan agen: `telemetry: { functionId: "voice-trip" }` (1 baris).
3. LightRAG retrieval: `withSpan` (1 baris) bila ingin span RETRIEVER; tanpa itu
   trace tetap utuh, hanya kehilangan node retrieval.
4. `ai@7` memakai **LanguageModelV4**; jangan menulis tipe/komentar "V2/V3".
5. Jangan pakai `streamText`: kontrak `docs/MOCK-API.md` untuk semua endpoint AI
   adalah JSON non-stream (`{transcript,draft,reply,lang}`, `{items}`, `{scanId,…}`).
   `streamText` hanya menambah kode tanpa pembeli.

---

## 5. Rancangan Primitif Hemat-Kode (signature, bukan implementasi)

```ts
// lib/server/errors.ts
export type ErrorCode =
  | "NO_TOKEN" | "INVALID_TOKEN" | "FORBIDDEN" | "ROLE_LOCKED"
  | "TRIP_NOT_FOUND" | "ITEM_NOT_FOUND" | "STOP_NOT_FOUND"
  | "CODE_NOT_FOUND" | "MEMBER_NOT_FOUND" | "INVALID_TRANSITION"
  | "VALIDATION" | "PAYLOAD_TOO_LARGE" | "INTERNAL";
export class AppError extends Error {
  constructor(readonly code: ErrorCode, message: string) { super(message); }
}
export function errorResponse(error: unknown): Response; // code → status, {error:{code,message}}
```

```ts
// lib/server/http.ts — satu-satunya tempat `fetch(` di server
export const serverFetch: typeof fetch;          // untuk grammy: new Api(token,{fetch:serverFetch})
export function serverJson<T>(url: string, init?: {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: unknown;                                 // object → JSON, string → apa adanya
  timeoutMs?: number;                             // default 8_000
}): Promise<{ status: number; data: T }>;         // tidak throw untuk 4xx/5xx
```

```ts
// lib/server/api-route.ts
type RouteContext<P, B> = {
  request: Request;
  params: P;                     // Next 16: params adalah Promise
  session: Session | null;       // null hanya bila auth:"none"|"optional"
  body: B;                       // hasil schema.parse
  query: URLSearchParams;
};
export function apiRoute<P extends Record<string, string> = {}, B = undefined>(spec: {
  auth?: "required" | "optional" | "none";        // default "required"
  body?: z.ZodType<B>;                            // undefined = tanpa body
  adult?: boolean;                                // true → assertAdult (403 ROLE_LOCKED)
  handler: (ctx: RouteContext<P, B>) => Promise<Response | unknown>;
}): (request: Request, ctx: { params: Promise<P> }) => Promise<Response>;
```

```ts
// lib/server/agent/run-agent.ts
export type AgentRun<O> = {
  functionId: `voice-setup` | `voice-trip` | `planner` | `flashback` | `vision` | `debrief`;
  schema: z.ZodType<O>;
  system: string;
  prompt: string;
  tools?: ToolSet;
  maxSteps?: number;                               // default 5 → stepCountIs
  images?: { mediaType: string; data: Uint8Array }[];
};
export type AgentResult<O> = {
  output: O;
  actions: { type: string; itemId?: string; memoryId?: string }[]; // dari result.toolResults
  usage: LanguageModelUsage;
};
export function runAgent<O>(run: AgentRun<O>): Promise<AgentResult<O>>;
// dalam: generateText({ model: getTextModel(), output: Output.object({schema}),
//   telemetry:{functionId}, stopWhen:stepCountIs(maxSteps), maxRetries:2, tools,
//   system, prompt|messages }) ; output==null → AppError("INTERNAL"/502)
```

```ts
// lib/server/integrations/lightrag.ts
export type LightRagContext = { context: string; references: { id: string; source: string }[] };
export function insertMemoryDoc(doc: {
  text: string; fileSource: string; scope: "TRIP_ACTIVE" | "FAMILY_EPISODE"; tags: string[];
}): Promise<{ trackId: string } | null>;                  // null = LightRAG offline/timeout
export function queryLightRag(q: { query: string; mode?: string; topK?: number }): Promise<LightRagContext | null>;
export function checkLightRagHealth(): Promise<{ reachable: boolean; keyAccepted: boolean | null }>;
```

```ts
// lib/server/services/weather.ts
export const WEATHER_MIN_MS = 60 * 60_000;
export const WEATHER_MAX_MS = 6 * 60 * 60_000;
export const WEATHER_RETRY_MS = 30 * 60_000;
export function weatherTtl(expires: string | null, date: string | null, now: number): number | null;
export function nextAfterAnswer(now: number, ttlMs: number | null): number;
export function nextAfterThrottle(now: number, retryAfterMs: number | null): number;
export function nextAfterFailure(now: number): number;
export function roundCoord(n: number): number;            // 4 desimal
```

```ts
// lib/server/integrations/web-push.ts
export type PushOutcome = "accepted" | "gone" | "suspended" | "retry" | "permanent";
export function classifyPushStatus(statusCode: number, retryAfterMs?: number): PushOutcome;
export function sendAlertPush(payload: { title: string; body: string; tripId: string }): Promise<PushOutcome[]>;
```

```ts
// lib/server/integrations/telegram.ts
export function sendTelegram(text: string): Promise<{ sent: boolean; reason?: "NOT_CONFIGURED" | "BLOCKED" | "RATE_LIMITED" | "ERROR" }>;
```

```ts
// lib/server/sse-hub.ts
export function emit(tripId: string, event: TripEventName, data: unknown): void; // id+ring, kirim ke controllers
export function replay(tripId: string, lastEventId: string | null): string;      // frame siap tulis
export function attach(tripId: string, controller: ReadableStreamDefaultController<Uint8Array>): () => void;
export function frameCount(tripId: string): number;                              // untuk test replay
```

---

## 6. Daftar Perubahan Konkret untuk `docs/prompts/BACKEND-ARCHITECTURE-AND-PROMPTS.md`

1. **§1 tabel Observability** — ganti
   `experimental_telemetry: { isEnabled: true, functionId, metadata }` menjadi
   `telemetry: { functionId }` + `registerTelemetry(new OpenTelemetry())` di
   `instrumentation.ts`; sebut bahwa span LLM/tool otomatis dan
   `integrations/phoenix.ts` tidak ada.
2. **§2 peta modul** — hapus baris `integrations/phoenix.ts`; tambah
   `lib/server/api-route.ts` dan `lib/server/agent/run-agent.ts`; ubah
   `voice-setup.ts`+`voice-trip.ts` menjadi `agent/voice.ts`.
3. **§1 LightRAG** — ganti "auth: `POST /login` … JWT Bearer + auto-relogin"
   menjadi "auth: `X-API-Key` (`LIGHTRAG_API_KEY`); `/login` JWT hanya fallback
   opsional; server wajib `v1.5.5+` (CVE-2026-85734/-61736), jaringan privat".
   Sesuaikan `.env.example`: hapus `LIGHTRAG_USERNAME/PASSWORD`, tambah `LIGHTRAG_API_KEY`.
4. **Prompt B1 — Reuse-First Gate** — ganti `adopt/buildsense-ai-sumi` saja menjadi:
   sumi (route SSE + replay), vocero-crm (cleanup abort/cancel), librenote (db
   singleton), tracklite (peta error→status; **pola saja, tanpa LICENSE**).
   Wajibkan: tidak ada route yang menulis `try/catch`/parse body sendiri.
5. **Prompt B1 Step 1** — tambah syarat `lib/server/http.ts` mengekspor
   `serverFetch: typeof fetch`, dan `check-forbidden-patterns.mjs` dikecualikan
   untuk file itu saja.
6. **Prompt B2** — hapus seluruh instruksi `traceAgent/traceTool/traceRetriever`,
   `OpenInferenceSimpleSpanProcessor` manual, dan `/login` form-urlencoded.
   Tambahkan urutan `register()` → `registerTelemetry()` dan guard HMR.
   Web Push: wajibkan `classifyPushStatus` (404/410 gone, 401/403 suspended,
   429/5xx retry) dan `web-push@4.0.0`. Telegram: `new Api(token,{fetch:serverFetch})`.
   Weather: konstanta 60 mnt/6 jam/30 mnt + `Expires − Date` + 4 desimal + UA.
7. **Prompt B3** — wajibkan `runAgent()` tunggal (nama + signature di §5),
   `Output.object` (bukan "minta JSON lalu parse"), `actions[]` dari
   `result.toolResults`, `stopWhen: stepCountIs(5)`, dan larangan `streamText`.
   Tegaskan HITL vision (0.80/0.50, clamp 0..1000) dan threshold flashback 0.72
   tetap kode kita.
8. **Prompt B4** — monitor memakai `escalation_logs` unique +
   `onConflictDoNothing().returning()`; idempotensi tidak lewat abstraksi baru;
   `emit` SSE tetap terjadi walau Telegram/Push tidak terkonfigurasi.
9. **Tambah §2a "Do-Not-Write List"** — barrel `index.ts`; lapisan DTO/mapper;
   retry helper sendiri; JSON-repair; wrapper Phoenix; adapter fetch per integrasi;
   poll loop SSE; `streamText`; cache token LightRAG; tipe/komentar "LanguageModelV2/V3".
10. **Update estimasi Step 4** — laporan akhir wajib memuat tabel
    `file | lines | responsibility` yang membuktikan total B1–B4 turun ke ≈2.400
    baris, bukan sekadar "semua file dibuat".

---

## 7. Risiko & Batasan Audit

- Semua angka pengurangan baris adalah **estimasi struktural**, bukan hasil hitung
  implementasi; verifikasi nyata baru bisa dilakukan di akhir tiap fase.
- Structured output OpenRouter tidak dijamin untuk semua model: `NoObjectGeneratedError`
  muncul setelah model menjawab sehingga `ai-fallback` tidak otomatis berpindah
  model. Mitigasi: `GEMINI_MODEL` sebagai fallback pertama pada mode `openrouter`,
  dan uji 1 panggilan nyata di awal B3.
- `tracklite` tanpa LICENSE → jangan salin baris kode; hanya pola.
- Belum diverifikasi di runtime (hanya `.d.ts`/source): (a) span tool benar-benar
  terkirim ke Phoenix lewat processor Lazy, (b) audio native Gemini untuk
  `voice-setup`, (c) `withSpan` RETRIEVER muncul sebagai anak span yang benar.
  Ketiganya butuh 1 probe di B2/B3 — jangan diklaim PASS sebelum ada trace nyata.
