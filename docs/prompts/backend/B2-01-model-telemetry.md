# B2-01 — Model Factory + Phoenix Telemetry

Bergantung pada: **B1** (`lib/server/env.ts`, `errors.ts`, `http.ts`). Fase: B2.

## Mengapa task ini

Satu-satunya slice yang dilalui semua hal di B3 (trace). Bukti terpasang:
`ai@7.1.5` ekspor `registerTelemetry(...integrations: Telemetry[])`
(`node_modules/ai/dist/index-rvUAbHsi.d.ts:11883`) + per-call `telemetry?: TelemetryOptions`
(:6295, `functionId` di :1345); `@ai-sdk/otel@1.0.196` `class OpenTelemetry implements Telemetry`
(`dist/index.d.ts:940`) dengan opsi `agentSpanName: "functionId"`; `@arizeai/phoenix-otel@3.1.1`
`register(params)` (:270) yang menormalisasi URL ke `…/v1/traces` dan memasang processor sendiri.

## Berkas

Buat: `instrumentation.ts` (root): **jangan load SDK sama sekali bila `PHOENIX_COLLECTOR_ENDPOINT`
kosong** (gate env sebelum dynamic import — menghemat puluhan MB RSS & detik boot di VPS demo);
sisanya guard `NEXT_RUNTIME === "nodejs"` → `register({projectName, url, apiKey, batch:true})` **dulu**, lalu
`registerTelemetry(new OpenTelemetry({ agentSpanName: "functionId" }))`, guard `globalThis` anti-HMR.
Pertahankan `batch:true` di semua jalur non-probe (ekspor async ≈ 0 latensi request; `batch:false`
menambahkan RTT exporter ke setiap call — hanya untuk probe B2-01 ini).
`lib/server/agent/model.ts`: `getTextModel()`/`getVisionModel()` urutan menurut `AI_PROVIDER`,
buang provider berkunci kosong, `createFallback({models, onError})`, tanpa key →
`AppError(503,"AI_NOT_CONFIGURED")` (~40 baris; COPY-ADAPT dari
`adopt/devyanshyadav-librenote-ai/src/lib/ai/chat-model.ts`).

Modifikasi: `app/api/health/route.ts` tambah `?deep=1` → `{ok, ts, services:{db, lightrag, phoenix, aiProvider}}`
(kontrak dasar `{ok,ts}` di `docs/MOCK-API.md:33` tidak berubah).
Buat: `tests/backend-b2-01.test.mjs` (urutan provider + missing-key error).

**DROP `lib/server/integrations/phoenix.ts`** — tidak ada ekspor `traceAgent/traceTool/traceRetriever`
di `@arizeai/openinference-vercel@3.3.8` (hanya processor + `enrichSpanWithOpenInference`).
Jangan tulis wrapper; span LLM/tool otomatis. Span retrieval LightRAG (opsional) pakai
`withSpan(..., {kind:"RETRIEVER"})` dari openinference-core.

## Bukti frontend (WAJIB)

Permukaan: **Console Phoenix** + tautan Phoenix yang sudah ada di demo drawer
(`components/trip/DemoControlsOverlay.tsx:38,122-131`).
Chrome DevTools MCP: buka `NEXT_PUBLIC_PHOENIX_URL`, pastikan proyek `family-travel-copilot` termuat.
Jalankan probe structured dari test:
`generateText({model: getTextModel(), output: Output.object({schema}), telemetry:{functionId:"probe"}})`
→ reload Phoenix UI, assert pohon trace berakar `invoke_agent probe` dengan anak span LLM.
Screenshot. `curl /api/health?deep=1` → `aiProvider` menyebut primary aktif, `phoenix`
configured/unconfigured **tanpa membocorkan `PHOENIX_API_KEY`**. Regresi: `/trip` demo drawer tetap render.

## Risiko

- `NoObjectGeneratedError` terjadi **setelah** model menjawab → `ai-fallback` tidak failover untuk
  structured output buruk. Probe wajib memakai `Output.object`, bukan teks polos.
- `batch:true` menunda ekspor — probe yang dicek terlalu cepat tampil kosong (dev pakai `batch:false` atau flush dulu).
- Registrasi ganda saat dev HMR bila guard `globalThis` dilewati → span dobel.
