# B1-02 — Siklus Hidup Trip (create/by-code/join/phase/connect)

Bergantung pada: **B1-01**. Fase: B1. Dokumen induk: §1, §2, Prompt B1 §Step 1–2.

## Mengapa task ini

Lima endpoint gerbang masuk semua layar berikutnya, berbagi satu service `services/trips.ts`
(mock :434–558) dan satu aturan `assertAdult` (`ROLE_LOCKED` untuk selain `ageGroup:"ADULT"`).
`createTrip` menghasilkan kode 6-digit + token host; `by-code`/`join` adalah kontrak publik
pra-token untuk `/join`; `connect` adalah satu-satunya jalur tulis toggle hardware.

## Berkas

Buat: `app/api/trips/route.ts`, `app/api/trips/by-code/[code]/route.ts`,
`app/api/trips/join/route.ts`, `app/api/trips/[tripId]/phase/route.ts`,
`app/api/trips/[tripId]/connect/route.ts`, `app/api/push/subscribe/route.ts`
(dimarukkan dari Prompt B1 — konsumennya nyata di `/connect` + `/settings`).

Modifikasi: `lib/server/services/trips.ts` (tambah create/lookup/join/phase/connect).

## Kontrak

- `POST /api/trips` → `201 {tripId,code,token,member,members,items}`; `400 VALIDATION`, `400 TOO_MANY_MEMBERS` (>7 ekstra).
- `GET /api/trips/by-code/:code` → `200`; `404 CODE_NOT_FOUND` (kode dinormalisasi digit saja).
- `POST /api/trips/join` → `200 {tripId,token,member,phase}`; `400 VALIDATION`, `404 CODE_NOT_FOUND`, `404 MEMBER_NOT_FOUND`.
- `PATCH /api/trips/:tripId/phase` → `200 {phase}`; `403 ROLE_LOCKED`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND`, `409 INVALID_TRANSITION` (hanya maju satu arah).
- `PATCH /api/trips/:tripId/connect` → `200 {telegram,miband}`; `403 ROLE_LOCKED/FORBIDDEN`.
- `POST /api/push/subscribe` → `201 {subscribed:true,id}`; `400 VALIDATION` (auth opsional).
- `familyKey` trip baru = `` `family-${code}` `` (mock :451); demo = `demo-family` — jaga paritas untuk flashback B3.

## Bukti frontend (WAJIB)

Chrome DevTools MCP (mode live): `/join` isi `482910` → roster Ayah/Ibu/Anak tampil → pilih Anak
→ terlempar `/kid` (routing `resumeRoute`); `/trip` majukan fase `ARRIVAL_OFFLOADING→STAY` →
reload, fase tetap (Postgres, bukan memori); `/connect` nyalakan Telegram → reload tetap on;
`/settings` push control bisa subscribe → `201 {subscribed:true,id}` (pengiriman push adalah B2-03).
Network: semua 200 ke origin sendiri, nol ke `:4001`.

**Catatan jujur:** `POST /trips` tidak punya pemanggil frontend (`lib/api.ts` belum punya
`createTrip`, `/setup/4` placeholder) — buktikan create lewat `curl`; jangan klaim "/setup membuat trip".

## Risiko

- Emit `trip.phase`/`trip.connect`/`member.joined` jalan di service, tetapi baru terlihat live
  setelah B1-03. Mutasi tetap persisten; stream menyusul.
