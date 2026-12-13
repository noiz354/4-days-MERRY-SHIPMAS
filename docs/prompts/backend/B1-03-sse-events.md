# B1-03 — SSE Hub + `GET …/events`

Bergantung pada: **B1-01, B1-02**. Fase: B1. Dokumen induk: §1, §2, Prompt B1 §Step 1.

## Mengapa task ini

Satu-satunya route yang mengembalikan `text/event-stream` (bukan JSON) — tidak bisa dibungkus
`apiRoute` biasa dan butuh cleanup abort/cancel sendiri. Frame identik mock :936–969:
`retry: 3000`, ring 200 event/trip, heartbeat `: ping` 20 dtk, `X-Accel-Buffering: no`.
Port algoritma dari `adopt/buildsense-ai-sumi` (replay `Last-Event-ID`) + idiom cleanup
`adopt/kevinrivm-vocero-crm` (keduanya MIT); buang poll/durable-nya, kita pakai ring in-memory.

## Berkas

Buat: `app/api/trips/[tripId]/events/route.ts` (~45–55 baris).
Sudah ada dari B1-01: `lib/server/sse-hub.ts` (~45 baris: Map trip→controllers, ring 200, `emit`, `replay`).

Modifikasi: tidak ada file frontend — `lib/use-trip-events.ts` sudah selesai.

## Kontrak

- `200 text/event-stream`; auth `Authorization: Bearer` **atau** `?token=` (EventSource tidak bisa set header).
- Error `401 NO_TOKEN/INVALID_TOKEN`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND`.
- Nama event persis (10 di `docs/MOCK-API.md` + `member.joined` yang di-emit mock):
  `item.updated|created|deleted`, `trip.phase`, `trip.connect`, `member.joined`, `plan.generated`,
  `memory.created`, `stop.created|updated`, `alert.triggered`.
- `id:` numerik monoton per trip; replay hanya `id > Last-Event-ID`.
- Cleanup idempoten dari `req.signal` abort **dan** `cancel()` stream (interval heartbeat bocor = leak HMR).

## Bukti frontend (WAJIB)

Chrome DevTools MCP: buka `/trip` di **dua konteks** untuk trip yang sama → majukan fase di
konteks A → konteks B berubah **tanpa reload**; putuskan jaringan sesaat lalu online → reconnect
dengan `Last-Event-ID`, event terlewat diterima tanpa dobel. `list_network_requests`: satu request
`events?token=…` 200 (Pending) berjenis EventSource. Bukti pendamping: `curl -sN -H "Last-Event-ID: 2" …/events`
me-replay hanya `id > 2`.

## Risiko

- Fallback polling 5 dtk di hook (`use-trip-events.ts`) menutupi kegagalan stream secara diam-diam —
  bukti "live" harus dari frame SSE di tab Network, bukan sekadar UI berubah.
