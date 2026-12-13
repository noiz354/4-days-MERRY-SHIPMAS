# B1-01 — Fondasi Server + DB + Demo Slice

Bergantung pada: **—** (task pertama). Fase: B1. Dokumen induk: §1, §2, Prompt B1 §Step 1–2.

## Mengapa task ini

Semua route B1 butuh satu auth resolver (`mock/server.mjs:94–121`, literal `demo-ayah-token`
di :289) dan satu skema DB. Slice demo adalah jalur satu-satunya yang bisa membuktikan mode
`live` ujung-ke-ujung tanpa route tulis: `EntryScreen` → 1-click demo → `/trip`.

## Berkas

Buat: `drizzle.config.ts`, `lib/server/env.ts`, `lib/server/http.ts`, `lib/server/errors.ts`,
`lib/server/api-route.ts`, `lib/server/auth.ts`, `lib/server/sse-hub.ts`,
`lib/server/db/client.ts`, `lib/server/db/schema.ts`, `lib/server/db/seed.ts`,
`lib/server/services/trips.ts` (bagian read: bundle `getTrip` + progress + flag `joined`),
`app/api/health/route.ts`, `app/api/demo/trip/route.ts`, `app/api/session/route.ts`,
`app/api/trips/[tripId]/route.ts`.

Modifikasi: `scripts/check-forbidden-patterns.mjs` (izinkan `fetch(` hanya di
`lib/server/http.ts` selain `lib/api.ts`), `package.json` (script `db:push`/`db:generate`/`db:seed`).

## Keputusan reuse yang wajib (audit)

- `apiRoute` = urutan tetap `auth → params → body(≤2 MB) → zod → ownership → assertAdult →
  handler → error-map`. Pola `adopt/vespaiach-tracklite` (tanpa LICENSE → pola saja, jangan copy baris).
- DTO dari `table.$inferSelect`/`$inferInsert`; **tanpa lapisan mapper**.
- `db/client.ts` COPY-ADAPT dari `adopt/devyanshyadav-librenote-ai/src/db/index.ts`
  (postgres.js singleton + guard `globalThis` dev; buang `prepare:false`).
  **Pool wajib** `max: 10` (env `DATABASE_POOL_MAX`, rumus `2 × vCPU`) + `queue_timeout: 10` +
  `idle_timeout: 30` — bundle trip memakai 4 query paralel, jadi `max: 5` jenuh pada dua pemuatan
  konkuren dan hang diam-diam. `prepare` biarkan default `true` untuk koneksi langsung.
- Auth = **satu JOIN** (`sessions ⋈ members ⋈ trips WHERE token = $1`), bukan 3 lookup sekuensial
  seperti `mock/server.mjs:100-106`; proyeksikan hanya kolom yang dibutuhkan.
- `sse-hub.ts` ditaruh di sini (ring 200/trip + `emit`) supaya emitter B1-02 tidak memanggil modul kosong.
- `runtime`/`dynamic` **tidak dinyatakan ulang** (default Next 16 sudah nodejs & handler tidak di-cache);
  pakai `force-static`/`revalidate` hanya untuk GET yang benar-benar bisa di-cache framework. Nol barrel `index.ts`.
- `apiRoute` memeriksa **ownership sebelum membaca body** (urutan: auth → params → ownership →
  body terhitung ≤2 MB → zod → assertAdult), supaya non-owner tidak memaksamu mem-buffer 2 MB dulu.
- `db:generate` + `db:migrate` sejak hari pertama; `db:push` hanya DB lokal sekali pakai.

## Kontrak

- `GET /api/health` → `200 {ok,ts}` · `GET /api/demo/trip` → `200 {tripId,token,member}` (Ayah)
- `GET /api/session` → `200 {tripId,member,phase}` atau `204` · `GET /api/trips/:tripId` →
  `200 {trip,me,members+joined,items,stops,progress}`
- Error: `401 NO_TOKEN/INVALID_TOKEN`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `405 METHOD_NOT_ALLOWED`.
- Seed idempoten: kode `482910`, `familyKey demo-family`, fase `ARRIVAL_OFFLOADING`, 3 member,
  8 item, 2 stop, 3 memori. Flag `joined` diturunkan dari baris `sessions`, bukan boolean tersimpan.

## Bukti frontend (WAJIB)

`npm run build` + `npx next start -p 3917` dengan `NEXT_PUBLIC_API_MODE=live`,
`NEXT_PUBLIC_API_BASE=""`, mock `:4001` **mati** (`ss -ltn | grep :4001` kosong).
Chrome DevTools MCP: emulate 360×740 → `/` tanpa sesi tetap di entry (session 204) →
klik demo → `GET /api/demo/trip` 200 → `/trip` tampil `Keluarga Pratama`, fase
`ARRIVAL_OFFLOADING`, progress `2/8 = 25%`. Nol request ke `:4001`. Screenshot > 5 KB di
`docs/qa-screenshots/backend/B1-01/`.

Gate: `npm run check` + `npm run build` hijau; `db:seed` idempoten (jalan 2× aman) terhadap skema hasil `db:migrate`.

## Risiko

- `NEXT_PUBLIC_*` di-bake saat build — ganti env tanpa rebuild = tetap bicara ke mock.
  Restart server setelah build; cocokkan `.next/BUILD_ID`.
- `demo/trip` = "ensure seed + kembalikan token Ayah", bukan reseed yang menghapus data user.
