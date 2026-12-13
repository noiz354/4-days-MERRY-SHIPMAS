# B3-07 — Debrief + Flashback + Mirror LightRAG

Bergantung pada: **B3-01** (runner), **B2-02** (LightRAG), **B1** (memories/`trip_debriefs`). Fase: B3.

## Mengapa task ini

Debrief menutup loop produk: metrik deterministik + learnings AI yang di-cache, auto-ingest ke
LightRAG sebagai `FAMILY_EPISODE`, lalu dipakai trip berikutnya. `useDebriefData` sudah mengonsumsi
`getTripDebrief` + `getTrip` paralel dan `addLearning() → createTripMemory({scope:"FAMILY_EPISODE"})`.

## Berkas

Buat: `lib/server/agent/debrief.ts`, `lib/server/agent/flashback.ts` (tool `generate_trip_debrief` lahir di sini),
`app/api/trips/[tripId]/debrief/route.ts`, `app/api/flashback/route.ts`,
`app/api/families/[familyKey]/flashback/route.ts`.
Modifikasi: `app/api/trips/[tripId]/memories/route.ts` (B1) — tambah mirror LightRAG (fire-and-forget, `null` saat timeout).

Sebelumnya route flashback adalah placeholder mock-side (similarity deterministik); di sini diganti
query LightRAG nyata dengan fallback Postgres `memories` dan gate cold-start **0.72 dalam kode**.

## Kontrak

- `GET /api/trips/:tripId/debrief | Bearer | 200 {distanceKm, durationMin, stopsCount, readinessScore, savedItems[], learnings[], route:{origin,destination,stops[]}, phases[{phase,completedAt}]} | 401,403,404` (`docs/MOCK-API.md:39`).
- `GET /api/flashback?familyName=&destination= | — | 200 {matched,similarity,tripId,story} | 400 VALIDATION`; `GET /api/families/:familyKey/flashback?destination= | Bearer | 200 … | 401` (`docs/MOCK-API.md:40-41`).
- Cold start: `matched = similarity >= 0.72`; di bawahnya `{matched:false, similarity, tripId:null, story:null}`.
- Learnings dihasilkan **sekali** lalu di-cache di `trip_debriefs` (mock short-circuit stored debrief, `server.mjs:403-404`); GET berulang instan & deterministik.
- `POST …/memories` bentuk wire tidak berubah; mirror ke LightRAG adalah sisi server saja.

**Pertanyaan definisi yang wajib dijawab di slice ini:** similarity terhadap apa? Skor mock adalah base
score tersimpan yang diskalakan kecocokan destinasi; skor LightRAG bukan cosine skala yang sama. Definisikan
normalisasinya (fallback pakai `memories.similarity`; hit LightRAG berkonten = match) dan dokumentasikan —
0.72 literal pada skala LightRAG bisa membuat flashback tidak pernah (atau selalu) match.

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/debrief` (trip COMPLETED): Network `GET …/debrief 200` dengan metrik lengkap,
learnings tidak kosong, muat ulang kedua dari cache `trip_debriefs` (body identik). Tambah catatan →
`POST …/memories 201`, catatan muncul di learnings tanpa reload, dokumen tampil di LightRAG WebUI
bertanda `FAMILY_EPISODE`. "Use Learnings" → **`/setup/3?from=debrief`** (`DebriefScreen.tsx:57-62`), bukan `/setup/4`.

Flashback: **tidak ada layar konsumen** hari ini (`lib/api.ts` tidak punya method flashback, `/setup/4`
placeholder) — buktikan dengan curl kedua route (gate 0.72 teramati) dan kutip item `fromPastTrip` di
`/plan` (B3-05) sebagai bukti layar. Menambah UI flashback = task frontend terpisah, di luar fase ini.

## Risiko

- Tanpa data `FAMILY_EPISODE` ter-seed/ter-ingest, semua flashback benar-benar cold-start — tampak seperti bug di demo. Pastikan seed/debrief slice ini menghasilkan minimal satu episode Lampau.
- `durationMin` tidak punya sumber di tabel B1 (mock meng-hardcode 0) — turunkan dari timestamp fase di slice ini atau kirim 0 secara sadar.
- Ingest LightRAG harus toleran-mati: debrief yang 500 hanya karena RAG turun menggagalkan seluruh layar /debrief.
