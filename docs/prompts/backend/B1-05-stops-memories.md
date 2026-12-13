# B1-05 — Stops CRUD + Memories

Bergantung pada: **B1-01** (bukti SSE opsional butuh B1-03). Fase: B1.

## Mengapa task ini

Konten trip sekunder dengan pola auth yang tidak boleh tertukar: stops ADULT-only (`ROLE_LOCKED`,
mock :673,:697) sedangkan memories terbuka semua member. Konsumennya terpisah rapi: stops di
`/map`→`/trip`, memories di overlay vision dan (nanti) debrief.

## Berkas

Buat: `lib/server/services/stops.ts`, `lib/server/services/memories.ts` (service sendiri untuk
logika similarity `q` — keputusan audit, bukan daun Prompt B1), `app/api/trips/[tripId]/stops/route.ts`,
`app/api/trips/[tripId]/stops/[stopId]/route.ts`, `app/api/trips/[tripId]/memories/route.ts` (GET+POST satu file).

## Kontrak

- `POST stops` → `201 {stop}`; `400 VALIDATION` (name wajib), `403 ROLE_LOCKED`.
- `PATCH stops/:id` → `200 {stop}`; `404 STOP_NOT_FOUND` (`ACTIVE` isi `startedAt`, `COMPLETED` isi `completedAt`).
- `GET memories?q=` → `200 {memories:[{id,content,scope,similarity,createdAt}]}` urut similarity menurun.
- `POST memories` → `201 {memory}`; `400 VALIDATION` (scope hanya `TRIP_ACTIVE|FAMILY_EPISODE`), `401/403/404`.
- Similarity = port deterministik `similarityFor` mock (:172–180), bukan embedding.

## Bukti frontend (WAJIB)

Chrome DevTools MCP: `/map` tambah stop "Rest Area KM 57" → `201` dan tampil; `/trip` tandai SPBU
selesai → `COMPLETED` + `completedAt` terisi setelah reload. Memories: `curl GET ?q=obat` → kartu
tas obat teratas; overlay vision membaca memori bila WebXR tersedia.

## Risiko

- `POST memories` di mock **tidak** meng-emit SSE — overlay vision hanya membaca saat mount.
  Jangan klaim "live" dari slice ini; emit `memory.created` datang dari voice B3.
- Overlay vision tidak fetch di desktop (hanya setelah WebXR; `WebArSpatialOverlay.tsx:68–71`) —
  bukti jaringan tidak akan muncul di emulator desktop. Layar debrief adalah B3, bukan bukti di sini.
