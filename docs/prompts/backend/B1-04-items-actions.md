# B1-04 — Items CRUD + Actions (Dedupe)

Bergantung pada: **B1-01, B1-02** (bukti SSE-nya butuh B1-03). Fase: B1.

## Mengapa task ini

Semantik status satu tempat (`DONE→PACKED`, `LATER→PENDING` + `remindCount+1`, mock :575–577) dan
risiko data tertinggi: antrean offline (`lib/offline-queue.ts`) memutar ulang `pushAction` dengan
`clientActionId` yang sama, jadi idempotensi harus persisten `(tripId, clientActionId)` di Postgres —
bukan Map memori seperti mock (:570–579).

## Berkas

Buat: `lib/server/services/items.ts`, `app/api/trips/[tripId]/items/route.ts`,
`app/api/trips/[tripId]/items/[itemId]/route.ts`, `app/api/trips/[tripId]/actions/route.ts`.

## Keputusan reuse yang wajib (audit)

- Dedupe = `db.insert(actionDedupes).values(…).onConflictDoNothing({target:[tripId,clientActionId]}).returning()`;
  `[]` = konflik → kembalikan snapshot respons pertama (`deduped:true`) **tanpa event SSE kedua**.
  Jangan return item terkini — item bisa sudah diedit di antaranya. **Pin ke insert-first saja**
  (bukan `SELECT … FOR UPDATE`): transaksi kedua menunggu speculative insertion sampai pertama commit,
  lalu membaca `response_json` committed — aman di READ COMMITTED; jangan "dioptimalkan" ke REPEATABLE READ.
  Per-item single-row update per transaksi (hindari deadlock multi-item tak konsisten di tool voice).

## Kontrak

- `POST items` → `201 {item}`; `400 VALIDATION`, `403 ROLE_LOCKED`.
- `PATCH items/:id` → `200 {item}`; validasi quantity 1–99, `assignedTo` harus member trip, enum zone/policy; `404 ITEM_NOT_FOUND`.
- `DELETE items/:id` → `204`; `403 ROLE_LOCKED`, `404 ITEM_NOT_FOUND`.
- `POST actions` → `200 {item,deduped}`; `400 VALIDATION` (itemId/action/clientActionId wajib), `404 ITEM_NOT_FOUND`. KID boleh (pengecualian `ROLE_LOCKED`).

## Bukti frontend (WAJIB)

Chrome DevTools MCP: `/plan` CRUD manual → tampil setelah reload; `/trip` DONE/LATER → `PACKED`
persisten; `/kid` selesaikan misi → bintang. Curl dedupe: POST actions sama 2× → pertama
`deduped:false`, kedua `deduped:true` body identik, **tanpa SSE kedua** (hitung frame di stream B1-03).
Curl negatif: token KID `POST items` → `403 ROLE_LOCKED`.

**Batasan slice:** tombol Generate/Brain-Dump di `/plan` **bukan** B1 — keduanya 404 di mode live
sampai B3-05. Bukti `/plan` di sini = CRUD manual saja.
