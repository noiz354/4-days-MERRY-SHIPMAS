# AI Features Implementation Audit (2026-12-13)

Target deployment: `https://v73169.tail3689cd.ts.net/trippack`

## Sudah diimplement (ada kode jalan)

| Fitur | Status | Bukti |
|---|---|---|
| Multi-provider model + fallback otomatis | ✅ butuh API key | `model.ts`: Gemini 2.5 Flash (Google) ⇄ OpenRouter (`google/gemini-2.5-flash`), urutan dari `AI_PROVIDER`, `modelResetInterval` 45 dtk, model teks & vision terpisah |
| Agent runtime terstruktur | ✅ | `run-agent.ts`: `generateText` + `Output.object` (Zod), budget per fungsi (timeout/token/temperature), `stopWhen: stepCountIs`, telemetry per `functionId`, `parallelToolCalls` khusus `voice-trip` |
| Voice agent setup | ✅ + fallback | `voice.ts` `runSetupVoice`: transkrip → draft JSON (keluarga, member, origin/destination, kendaraan, snacks). Tanpa key/gagal → parser deterministik |
| Voice agent trip (walkie-talkie) | ✅ + fallback regex | `voice.ts` `runTripVoice` + 9 tools nyata di `tools.ts`: `update_item_status`, `add_custom_item`, `save_memory`, `log_trip_stop`, `trigger_arrival_offloading`, `dispatch_escalation_alert`, `ask_memory`, `recall_past_trips`, `get_live_weather_and_geocode`. Aksi sensitif adult-only. Hasil tool diterjemahkan jadi actions UI, dilengkapi fallback deterministik (`save`/`add`/`done`/`later`) |
| Planner AI | ✅ + fallback template | `planner.ts` `generatePlan`: roster + cuaca + memories → 10 item (6 core). Gagal/tanpa key → `PLAN_TEMPLATE` 10 item hardcoded |
| Local Whisper (STT on-device) | ✅ | `local-whisper.worker.ts`: `onnx-community/whisper-base` via `@huggingface/transformers`, WebGPU → WASM, hanya dimuat saat Power Feature `localWhisper` ON + PTT ditekan |
| YOLO on-device | ✅ | `yolo-worker.ts` + `yolo11n-detect.onnx` (`onnxruntime-web`), post-processing sendiri, label COCO generik |
| Memory / RAG | 🟡 parsial | Postgres `memories` + client LightRAG (query, health-check, circuit breaker 2× gagal → 30 dtk). Flashback scoring deterministik (gate `0.72`), bukan embedding cosine |
| Debrief learnings | ✅ + fallback | `debrief.ts`: LLM buat ≤4 pelajaran dari packed/pending/stops; gagal → 3 learnings hardcoded. Metrik readiness dihitung deterministik dari DB |
| Monitor proaktif | ✅ (rule-based, bukan LLM) | `monitor.ts`: loop ±30 dtk, aturan T-45/T-15/T-5 checkout, T-30 pra-berangkat, T-5 stop; kirim Telegram + WebPush, kunci anti-duplikat `UNIQUE(trip_id, alert_key)` |
| Observability | 🟡 opt-in env | `instrumentation.ts` + Phoenix OTel (`@ai-sdk/otel`), hanya aktif bila `PHOENIX_COLLECTOR_ENDPOINT` diisi; input vision/media tidak direkam |
| TTS balasan | 🟡 browser | `speechSynthesis` browser (`tts-unlock.ts`, `TtsReplyPlayer`) — bukan neural TTS |
| Power Features | ✅ | `power-features.ts`: `onDeviceYolo`, `webar3d`, `localWhisper`, dll default ON, bisa dimatikan di `/settings` |

## Perlu diimplement / masih stub

### P0 — terkesan jalan padahal tidak

1. **Vision server tidak pernah melihat foto.** `vision.ts` `analyzeVision`: prompt hanya teks `"payload base64 tersedia di request"`, tidak ada lampiran image ke `generateText`; default `sample !== false` mengembalikan deteksi hardcoded (`Charger HP 0.86`, dll). **Harus:** kirim image sebagai message/file, buang jalur sample dari flow utama.
2. **STT server tidak ada.** `audioBase64` tanpa teks di `voice.ts:83,204` diganti transkrip hardcoded demo (`"taruh tas obat di jok tengah"`). Yang nyata hanya Whisper lokal + `SpeechRecognition` browser di client — kontraknya harus ditegaskan atau server STT (Whisper/Gemini audio) dipasang.
3. **Brain-dump AI belum dipakai.** Budget `brain-dump` ada di `run-agent.ts` tapi `planner.brainDump()` hanya regex 4 kata kunci; teks bebas lain jadi 1 item terpotong 40 karakter. Multi-item intent extraction belum ada.
4. **LightRAG ingestion kosong.** `insertMemoryDoc()` tidak pernah dipanggil di mana pun — `save_memory`/episodik lama tidak masuk indeks. `ask_memory` efektif membaca Postgres (substring/latest), belum semantic search/embedding.

### P1 — fitur blueprint yang belum dibangun

5. **Dynamic icon generation (Fal.ai/DALL-E di blueprint):** belum ada. `ItemEmoji` memetakan `iconKey` → FluentEmoji statis, tak dikenal → 📦; planner bahkan memaksa `iconKey: "box"` untuk item AI.
6. **Neural TTS (ElevenLabs/OpenAI):** belum; kualitas suara tergantung browser/perangkat.
7. **Streaming/realtime voice:** semua `generateText` request-response; tidak ada `streamText`/`useChat`, tidak ada sesi voice realtime dua arah.
8. **Telegram dua arah:** saat ini satu arah (kirim alert). Inline keyboard `[Sudah]`/`[Nanti]` + handler callback via `grammy` belum ada — jembatan Mi Band tetap lewat notifikasi HP.
9. **Eval & tracing di dalam app:** Phoenix hanya collector eksternal; belum ada golden-set/eval skor agent atau panel biaya di UI, padahal itu nilai jual juri hackathon.
10. **Prasyarat aktif:** tanpa `GOOGLE_GENERATIVE_AI_API_KEY`/`OPENROUTER_API_KEY`, `LIGHTRAG_BASE_URL`, `PHOENIX_*`, `TELEGRAM_*` (semua kosong di `.env.example`) fitur AI di atas jatuh ke fallback deterministik — demo tetap jalan, tapi bukan LLM yang bekerja.

## Catatan metode & risiko

- **Metode:** repo ini tanpa `.codegraph/` (sesuai `AGENTS.md` repo), jadi pencarian memakai `rg` + read file agent; tidak menjalankan test karena tugas ini penjelasan read-only (command: `rg` pencarian agent/API — selesai `<60` dtk, exit `0`; `ls .codegraph` → tidak ada, exit `2` sesuai ekspektasi).
- **Skipped:** audit mendalam komponen UI kid-mission & WebAR 3D (di luar jalur AI inti), dan verifikasi runtime dengan API key asli.
- **Risiko:** dua P0 di atas (vision & STT server) adalah risiko demo terbesar — terlihat berfungsi di video, tapi tidak memproses input user sungguhan.

---

## Status Implementasi (2026-12-13 — Batch AI Demo)

Seluruh temuan **P0 (#1–#4)** serta fitur demo **P1 (#5, #6, #8, #9)** di atas sudah diimplementasikan:

- **P0 #1 Vision Multimodal Nyata:** `lib/server/agent/media.ts`, `lib/server/agent/run-agent.ts` (`ImagePart`), `lib/server/agent/vision.ts` (kirim foto asli base64 + konteks pending items ke VLM; jalur `sample` hanya aktif saat `sample === true`).
- **P0 #2 Server Audio STT + Konteks Tool-Calling:** `lib/server/agent/run-agent.ts` (`FilePart`), `lib/server/agent/voice.ts` (lampirkan rekaman audio asli ke LLM untuk transkripsi + ekstraksi/tool-calling; suntik daftar barang & `itemId` nyata ke `runTripVoice`; hapus transkrip demo hardcoded), diteruskan `audioMimeType` dari `useVoiceFill.ts` & `usePushToTalk.ts`.
- **P0 #3 Brain-Dump AI Multi-Item:** `lib/server/agent/planner.ts` (`brainDump` memakai `runAgent({ functionId: "brain-dump" })` untuk ekstraksi hingga 8 item terstruktur + fallback deterministik multi-klausa).
- **P0 #4 LightRAG Ingestion & Backfill:** `lib/server/services/memories.ts`, `lib/server/agent/debrief.ts`, `lib/server/db/seed.ts` (otomatis memanggil `insertMemoryDoc` saat `createMemory` & `getOrCreateDebrief`, plus `syncFamilyMemoriesToLightRag` untuk backfill episode demo).
- **P1-A 3D Icons AI-Chosen:** `lib/icon-keys.ts` (42 ikon FluentEmoji 3D + `resolveIconKey`), `components/ui/ItemEmoji.tsx`, `planner.ts`, `tools.ts` (tidak lagi hardcode `iconKey: "box"`).
- **P1-B In-App Live AI Telemetry & Eval Panel:** `lib/server/agent/telemetry.ts`, `app/api/agent/telemetry/route.ts`, `app/api/agent/eval/route.ts`, `components/trip/AiTelemetryPanel.tsx` di dalam `DemoControlsOverlay.tsx` (status LLM/LightRAG/Phoenix/TTS/Telegram, trace terbaru, latency/token, tombol **Uji AI Live**).
- **P1-C Telegram 2-Arah (`grammy`):** `lib/server/integrations/telegram.ts` (`InlineKeyboard` `[✅ Sudah]` / `[⏰ Nanti]` + `handleTelegramUpdate` → update DB + emit SSE `item.updated`), `lib/server/agent/monitor.ts`, `app/api/telegram/webhook/route.ts`.
- **P1-D Neural TTS:** `lib/server/integrations/tts.ts` (ElevenLabs → OpenAI → Microsoft Edge Neural `id-ID-GadisNeural` / `en-US-JennyNeural` via `@lobehub/tts`), `app/api/tts/route.ts`, `lib/api.ts`, `lib/tts-unlock.ts` (fallback otomatis ke `speechSynthesis` browser bila offline).
