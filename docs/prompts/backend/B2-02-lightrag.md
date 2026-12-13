# B2-02 — LightRAG Client (`X-API-Key`)

Bergantung pada: **B1** (`http.ts`, tabel `memories`). Opsional: B2-01 (span RETRIEVER). Fase: B2.

## Mengapa task ini

Adapter HTTP mandiri dengan WebUI-nya sendiri sebagai permukaan bukti, dan mode gagalnya
(fallback ke memori Postgres) bisa diuji terisolasi. Tidak satu pun repo adopsi memakai
`POST /login` JWT; pola key-based (~85 baris, satu `call<T>`) menghapus cache token + re-login
401 (~35 baris) dan menghindari CVE `POST /login` tanpa rate limit.

## Berkas

**Timeout per permukaan, bukan satu angka:** interaktif (tool PTT `ask_memory`/`recall_past_trips`)
**3000 ms**, route flashback 4000 ms, prefetch planner 5000 ms, health check 2000 ms
(jangan pakai `LIGHTRAG_TIMEOUT_MS=8000` generik — di turn suara 8 dtk sinkron = 40% anggaran
`totalMs` voice-trip, dan health-check yang memblok 8 dtk adalah bug tersendiri).
**Circuit breaker wajib** (~15 baris): setelah **2 timeout/error berurutan**, buka breaker **30 dtk** →
balas `null` seketika (jalur Postgres) tanpa panggilan jaringan; half-open probe setelah cooldown.
Tanpa breaker, RAG mati memajak 3–8 dtk di **setiap** turn selama-lamanya.
Parameter query voice dipersempit: `max_total_tokens: 2500`, `topK: 4`, `chunkTopK: 3`, mode `local`
(`hybrid` default `.env.example` hanya untuk flashback/planner).

Buat: `lib/server/integrations/lightrag.ts` — satu `call<T>` via `serverJson`, header
`X-API-Key`, timeout per permukaan di atas via `AbortSignal`, **tidak pernah throw**:
`insertMemoryDoc({text, fileSource, scope, tags}) → {trackId}|null`,
`queryLightRag({query, mode, topK}) → {context, references}|null` (satu call `/query`
dengan `only_need_context+include_references`; jangan fallback ke `/query/data`),
`checkLightRagHealth() → {reachable, keyAccepted}`.
COPY-ADAPT bentuk dari `adopt/actovia-ai-actovia/src/main/lib/knowledge-base/lightrag-client.ts` (MIT);
daftar endpoint dari `adopt/lalitsuryan-lightragmcp/index.js` (MIT).
Opsional 1 baris: `withSpan(fn, {kind:"RETRIEVER", name:"lightrag.query"})`.

Modifikasi: `app/api/health/route.ts` — `services.lightrag` dari `checkLightRagHealth()`.
Buat: `tests/backend-b2-02.test.mjs` (mock HTTP: timeout→`null`, key salah→`null`+`keyAccepted:false`, bentuk happy-path).
Modifikasi `.env.example`: hapus `LIGHTRAG_USERNAME`/`LIGHTRAG_PASSWORD`, tambah `LIGHTRAG_API_KEY=`.

Trik cek key: `/health` publik di LightRAG default — pakai `GET /documents/pipeline_status`
(401/403 = key ditolak, 200 = diterima, pola `adopt/chacharin-mcp-lightrag`, MIT).

## Bukti frontend (WAJIB)

Chrome DevTools MCP + LightRAG WebUI: jalankan probe `insertMemoryDoc` dokumen `FAMILY_EPISODE`
yang diketahui → screenshot WebUI menampilkan dokumen (poll pipeline status dulu; insert bersifat async).
`queryLightRag` mengembalikan konteks dokumen itu. Matikan `LIGHTRAG_BASE_URL` → client balas
`null` di bawah timeout, route/test tidak throw. `curl /api/health?deep=1` →
`lightrag:{reachable:true,keyAccepted:true}`; key palsu → `keyAccepted:false`.
`/setup/4` tetap render tanpa error — **bukan** bukti flashback (halaman itu placeholder hari ini; flashback adalah B3-07).

## Risiko

- Server wajib LightRAG **v1.5.5+** dengan API-key auth aktif; instance tanpa key membalas 200 ke semua,
  sinyal `keyAccepted` berbohong diam-diam.
- Bentuk respons `/query` bisa bergeser antar versi — parse toleran (`res.json().catch(()=>({}))`),
  tak terparse = `null`, bukan 500.
