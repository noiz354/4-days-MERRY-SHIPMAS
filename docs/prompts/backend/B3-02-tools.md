# B3-02 — Tools (8 dari 11)

Bergantung pada: **B3-01** (runner), **B1** (services + `sse-hub` + `auth`), **B2-02** (LightRAG). Fase: B3.

## Mengapa task ini — dan pengecualian buktinya

**Ini satu-satunya slice non-vertikal yang disengaja.** Tidak ada layar yang memanggil tool langsung;
`satu-satunya jalur eksekusi tool adalah `POST …/voice` (B3-04). Exit gate task ini: tools terkompilasi
lengkap dan teruji terhadap service B1; **bukti layarnya dieksekusi di B3-04**, bukan di sini.

Kontrak 11 tools ada di `docs/SPEC.md` §5, tetapi hanya **8** yang lahir di sini.
Tiga lainnya lahir bersama pemiliknya:
- `analyze_room_or_car_photo` → B3-06 (vision)
- `generate_trip_debrief` → B3-07 (debrief)
- `dispatch_escalation_alert` → B4-01 (butuh `monitor.ts` + lock `escalation_logs`)

## Berkas

Buat: `lib/server/agent/tools.ts` (~180 baris — satu-satunya file B3 yang dekat plafon 220 baris;
pecah per grup tool hanya bila overflow). Tools: `get_live_weather_and_geocode`,
`recall_past_trips`, `update_item_status`, `add_custom_item`, `save_memory`, `ask_memory`,
`log_trip_stop`, `trigger_arrival_offloading`.

## Aturan kontrak

- Native `tool()` + Zod; setiap `execute` memanggil service B1 + `sse-hub.emit` sesuai efeknya.
  Wrapper `traceTool()` **tidak ditulis** — span tool otomatis dari B2-01.
- **Adult check di dalam tool** adalah satu-satunya titik penjaga: klien menerapkan apa pun yang
  server kembalikan (`trip-voice-actions.ts`), jadi tool tulis ADULT-only wajib menolak untuk
  `ageGroup !== "ADULT"` dan mengembalikan tool-error yang bisa diucapkan model (jangan throw yang membatalkan turn).
- Degradasi anggun: `save_memory`/`ask_memory`/`recall_past_trips` jatuh ke Postgres `memories`
  bila LightRAG `null`/timeout — tool yang throw pada timeout RAG mematahkan seluruh turn PTT.
- Kembalikan payload yang bisa dipetakan klien ke kosakata `actions[]` sempit
  (`lib/voice-utils.ts` `narrowVoiceActions`) — nama tool mentah akan dibuang diam-diam klien.

## Bukti (gate task ini)

Unit/contract test terhadap service B1: setiap tool (8) menyelesaikan efeknya di DB dan meng-emit
frame SSE tepat satu kali; tool ADULT-only menolak member KID; `save_memory` tetap bekerja dengan
LightRAG mati (fallback baca/tulis Postgres). **Bukti layar sesungguhnya di B3-04.**

## Risiko

- EFFECTS SURFACE: `POST /api/trips/:tripId/voice` `200 {transcript, reply, actions[], lang}` dan frame
  SSE `item.updated/item.created/memory.created/stop.created|updated/trip.phase` — keduanya kontrak B3-04.
- Tool cuaca sendiri tidak punya permukaan terlihat (outputnya hanya masuk konteks model) — jangan klaim
  dibuktikan dari layar mana pun.
