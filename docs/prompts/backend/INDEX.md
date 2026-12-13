# Backend Task Index — B1 → B4

Dokumen ini memecah `docs/prompts/BACKEND-ARCHITECTURE-AND-PROMPTS.md` menjadi **19 task**
vertikal. Setiap task berakhir dengan **layar frontend yang benar-benar berfungsi**
(`NEXT_PUBLIC_API_MODE=live`) memakai backend nyata, dibuktikan lewat **Chrome DevTools MCP** —
bukan backend saja. Sumber keputusan: §1–§3 dokumen induk, audit reuse
`docs/research/2026-12-13-backend-ai-reuse-and-code-reduction.md`.

## Cara memakai

1. Kerjakan task berurutan sesuai dependensi (kolom "Bergantung pada").
2. Setiap berkas task self-contained: konteks, file, kontrak, bukti frontend, risiko.
3. Gate akhir tiap task: `npm run typecheck:fast` + bukti layar. Gate fase (akhir B1..B4):
   `npm run check` + `npm run build` + screenshot per layar.

## Peta task

| ID | Judul | Bergantung pada | Layar bukti utama |
|---|---|---|---|
| [B1-01](./B1-01-fondasi-db-demo.md) | Fondasi server + DB + demo slice | — | `/` → 1-click demo → `/trip` |
| [B1-02](./B1-02-trip-lifecycle-write.md) | Siklus hidup trip: create/by-code/join/phase/connect | B1-01 | `/join`, `/trip`, `/connect` |
| [B1-03](./B1-03-sse-events.md) | SSE hub + `GET …/events` replay | B1-01, B1-02 | `/trip` (dua konteks, tanpa reload) |
| [B1-04](./B1-04-items-actions.md) | Items CRUD + actions (dedupe) | B1-01, B1-02 | `/plan`, `/trip`, `/kid` |
| [B1-05](./B1-05-stops-memories.md) | Stops CRUD + memories | B1-01 | `/map`, `/trip/vision` |
| [B1-06](./B1-06-weather.md) | Weather MET Norway | B1-01 | `/map` weather card |
| [B2-01](./B2-01-model-telemetry.md) | Model factory + Phoenix telemetry | B1 | Console Phoenix + demo drawer |
| [B2-02](./B2-02-lightrag.md) | LightRAG client (`X-API-Key`) | B1 | LightRAG WebUI + `/setup/4` render |
| [B2-03](./B2-03-web-push.md) | Web Push + subscribe | B1 | `/settings`, `/connect` |
| [B2-04](./B2-04-telegram.md) | Telegram adapter (grammy stateless) | B1 | Grup chat (manual) + `/connect` |
| [B3-01](./B3-01-runner-voice-stub.md) | Runner agent + stub `POST /api/voice` (teks) | B2-01 | `/setup` via DevTools fetch |
| [B3-02](./B3-02-tools.md) | Tools (8 dari 11) | B3-01, B1 | Dibuktikan di B3-04 |
| [B3-03](./B3-03-voice-setup.md) | Voice setup (audio → draft) | B3-01 | `/setup/1–3` VoiceSetupButton |
| [B3-04](./B3-04-voice-trip.md) | Voice trip multi-tool + `actions[]` | B3-01, B3-02 | `/trip` walkie-talkie PTT |
| [B3-05](./B3-05-planner.md) | Planner generate + brain-dump | B3-01, B3-02 | `/plan` |
| [B3-06](./B3-06-vision.md) | Vision HITL | B3-01 | `/trip/vision` |
| [B3-07](./B3-07-debrief-flashback.md) | Debrief + flashback + mirror LightRAG | B3-01, B2-02 | `/debrief`, `/setup/3?from=debrief` |
| [B4-01](./B4-01-monitor.md) | Monitor + `alerts/trigger` + lock | B1, B2, B3-02 | `/trip` L3 overlay lintas konteks |
| [B4-02](./B4-02-live-cutover.md) | Live cutover + golden path 16 layar | B4-01 | Semua layar (mock mati) |

## Pengecualian yang disadari (bukan infra-only yang dibiarkan bocor)

- **B3-02 (tools)** tidak bisa dibuktikan standalone karena tidak ada layar yang memanggil tool
  langsung. Exit gate-nya: tools terkompilasi + teruji terhadap service B1; bukti layarnya
  dieksekusi di **B3-04**. Ini satu-satunya slice non-vertikal yang disengaja.
- **B1-02 `POST /trips`** tidak punya pemanggil frontend (`lib/api.ts` belum punya `createTrip`,
  `/setup/4` placeholder). Bukti create-nya curl; menambah wiring frontend adalah task terpisah.
- **Flashback B3-07** tidak punya konsumen UI hari ini (tidak ada `api.getFlashback`). Bukti
  layarnya adalah item `fromPastTrip` di `/plan` (B3-05) ditambah curl gate 0.72.
- **Telegram B2-04** bukti layarnya lemah (toggle ≠ terkirim). Bukti kirim = pesan di grup +
  getaran Mi Band, ditandai `MANUAL-TEST-REQUIRED` bila fisik tidak tersedia.

## Guardrail yang berlaku untuk semua task

- Nol barrel `index.ts` (`scripts/check-barrels.mjs`).
- Satu pintu `fetch(` server: `lib/server/http.ts` (+ `lib/api.ts` di klien).
- `lib/server/*` tidak mengimpor `app/`/`components/`/`adopt/` (`.dependency-cruiser.cjs`).
- Route Handler ≤ 120 baris, file service ≤ 220 baris, `app/trip/page.tsx` ≤ 30 baris, `TripScreen.tsx` ≤ 180.
- Paritas kontrak 100% dengan `docs/MOCK-API.md` (envelope error `{error:{code,message}}`).
- **Satu proses Node** (ring SSE + loop monitor process-local — dilarang cluster/multi-worker).
- Budget performa per task (§ relevan di berkas task: pool DB, timeout LLM/LightRAG, TTL push 600, precache <10 MB, kompresi tunggal dengan `/events` dikecualikan).
