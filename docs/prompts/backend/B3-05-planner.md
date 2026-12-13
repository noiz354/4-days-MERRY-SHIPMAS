# B3-05 — Planner (`plan/generate` + `plan/brain-dump`)

Bergantung pada: **B3-01** (runner), **B3-02** (tools cuaca + recall), **B1** (services trips/items/weather, `assertAdult`). Fase: B3.

## Mengapa task ini

Kedua endpoint berbagi satu perakitan konteks (roster + `specialNeeds` + cuaca live + recall flashback)
dan satu jalur persistensi, dikonsumsi satu hook `usePlanState`. Mock deterministik `PLAN_TEMPLATE`
(10 item, 6 `isCoreMustHave`, 1 `fromPastTrip`, `server.mjs:756-794`) diganti generasi nyata sambil
menjaga hitungan, flag, dan idempotensi (`trip.planGenerated`).

## Berkas

Buat: `lib/server/agent/planner.ts`, `app/api/trips/[tripId]/plan/generate/route.ts`,
`app/api/trips/[tripId]/plan/brain-dump/route.ts`.

## Kontrak

- `POST …/plan/generate | Bearer+ADULT | — | 201 {items}` (10 item, 6 `isCoreMustHave`, 1 `fromPastTrip`)
  | `403 ROLE_LOCKED`, `409 NOT_DRAFT`, `409 ALREADY_GENERATED` (`docs/MOCK-API.md:57`).
- `POST …/plan/brain-dump | Bearer+ADULT | {text} | 201 {items}` (1–4 hasil ekstraksi — tabel MOCK-API yang menang, bukan "1–6" di Prompt B3 lama)
  | `400 VALIDATION`, `403 ROLE_LOCKED` (`docs/MOCK-API.md:58`).
- Idempotensi `planGenerated` adalah guard level-DB (`onConflictDoNothing`), bukan read-then-write —
  guard klien ada tetapi tab/perangkat kedua balapan dengannya.
- Item wajib memakai `iconKey` Fluent valid dari set tertutup UI (schema-enum atau default `box` server-side).
- SSE: `plan.generated` untuk generate; satu `item.created` per item brain-dump.

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/plan` (trip DRAFT): tap **Generate** → Network `POST …/plan/generate 201`,
layar mendaftar 10 item dengan 6 core dan ≥1 flag from-past-trip; tap kedua → `409 ALREADY_GENERATED`
ditangani diam-diam via refresh (tanpa badai toast). Brain-dump: ketik "jangan lupa charger sama obat
anak" → `POST …/brain-dump 201 {items:[1..4]}`, item bergabung ke daftar via `mergeItems` tanpa reload.
Item `fromPastTrip` di sini juga bukti layar dari recall flashback (B3-07).

## Risiko

- Angka 10 adalah artefak template mock; model nyata bisa 8 atau 12. Putuskan di slice ini: kendalikan
  via schema (risiko `NoObjectGeneratedError` berulang) atau terima N dan pad dari template untuk slot core
  yang hilang. UI me-render berapapun N — jangan janjikan "10" ke UI.
- Error vocabulary klien sudah lengkap (`ALREADY_GENERATED`→refresh, `NOT_DRAFT`→redirect `/trip`,
  `403`→`/kid`) — jangan ubah kode/statusnya.
