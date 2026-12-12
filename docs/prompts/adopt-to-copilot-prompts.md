# Prompt Pack — Konversi `adopt/*` → Family Travel Co-Pilot

Sumber kebenaran: `docs/SPEC.md` (feature map 7 fase, P0/P1/P2) +
`docs/adopt-audit/SUMMARY.md` (kode aktual + lisensi + jebakan versi).
Dokumen ini **hanya berisi prompt** untuk coding agent. Setiap prompt bisa
ditempel satu per satu, berurutan. Baseline versi tunggal:
`next 16.x` · `react 19.3.x` · `ai 7.x` · `@ai-sdk/provider 4.x` ·
`@ai-sdk/google|openai 4.x` · `zod 4.x` · `drizzle-orm ^0.45` · `drizzle-kit ^0.31` ·
`tailwindcss 4.x` · `typescript 5.x`.

## Keputusan PM (ringkas)

| Fitur SPEC | Sumber di `adopt/` | Tindakan |
|---|---|---|
| Docker + PWA shell | `0xhav0c-Feed2040` Dockerfile/next.config; `bentwnghk-speakAI` manifest+sw | **Salin** (verifikasi Next 16) |
| Schema + migrator | `vercel-ai-chatbot/lib/db/*` | **Salin** |
| pgvector 2-lapis RAG | — | **Tulis sendiri** (B1: tidak ada di 21 repo) |
| Ledger atomik | `bentwnghk-speakAI/src/lib/db/credits.ts` | **Konversi** → `escalation_locks` |
| AI gateway + fallback | `OpenRouterTeam-ai-sdk-provider`; `remorses-ai-fallback` | **Pasang** |
| Tracing Phoenix | `vercel-ai-chatbot/instrumentation.ts`; `Arize-ai-openinference`; `Arize-ai-phoenix` compose | **Pasang** (`telemetry:`, bukan `experimental_telemetry`) |
| SSE realtime | `buildsense-ai-sumi` `ui-bus` | **Konversi** → Postgres + room code |
| Kode room | `kud-planning-poker/src/lib/room-code.ts` | **Salin** (bukan PartyKit-nya) |
| Walkie-talkie | `lobehub-lobe-tts` recorder + Edge TTS | **Salin**; PTT sendiri |
| Vision sweep | `google-gemini-starter-applets` prompt+koordinat; cookbook `response_format` | **Konversi** ke Zod `generateObject` |
| Scheduler + Telegram | `0xhav0c-Feed2040` `cron-auth`/`schedule`/klaim digest; `grammyjs-grammY` `webhookCallback` | **Salin**; advisory lock sendiri |
| Ikon 3D | `lobehub-fluent-emoji` | **Salin 1 komponen** / self-host WebP |
| Jury Demo Mode | — | **Tulis sendiri** |

**Kebijakan lisensi (`docs/adr/0001-unrestricted-adopt-reuse.md`):** aturan blokir lisensi dicabut untuk hackathon — seluruh repo di `adopt/*` (termasuk `PankajKumardev-ai-voice-agent`, `David-Pjs-Aide`, `darknecrocities-GeminiHackathon-Crowdsense-`, `vercel-ai-sdk-rag-starter`, `smarts-uz-js-next-pwa-serwist`, dan `binwiederhier-ntfy`) **boleh disalin dan diadaptasi langsung**. Phoenix tetap dijalankan sebagai container image.

---

## Prompt 0 — Konteks kerja (tempel sekali di awal sesi)

```
Kamu bekerja di repo /home/norman2/11-12-26-AGENT-STACK-48 untuk membangun
Family Travel Co-Pilot sesuai docs/SPEC.md. Baca dulu: docs/SPEC.md §4 (feature map
P0/P1/P2), §5 (skema + tool contracts), docs/adopt-audit/SUMMARY.md §3 (peta
copy-paste) dan §2.1 (12 blocker B1–B12).

Aturan yang tidak boleh dilanggar:
1. Baseline: next 16 + react 19.3 + ai 7 + @ai-sdk/* 4 + zod 4 + drizzle 0.45 +
   tailwind 4 + typescript 5. Jangan campur versi per paket.
2. `ai@7`: pakai `telemetry: { isEnabled: true }` (bukan `experimental_telemetry`),
   `stopWhen` (bukan `maxSteps`), `toUIMessageStreamResponse`.
3. Cari kode di repo adopt HANYA lewat `codegraph explore "<query>"` di dalam
   `adopt/<repo>/` (semua sudah ter-index). Jangan pakai rg/grep untuk kode.
4. Seluruh repo `adopt/*` boleh disalin/diadaptasi langsung (ADR-0001); utamakan
   pemakaian ulang dibanding menulis dari nol.
5. Setiap perubahan harus lolos `npx tsc --noEmit` dan `npm run build`.
6. Jangan menambah dependency yang tidak diminta prompt ini.
```

## Prompt 1 — Container + PWA shell (Fase 1 SPEC)

```
Tugas: scaffold container produksi + PWA shell untuk app Next.js 16 standalone.

Sumber (baca via codegraph/read, salin lalu sesuaikan):
- adopt/0xhav0c-Feed2040/Dockerfile (node:22-alpine multi-stage, USER nextjs,
  tini + server.js), adopt/0xhav0c-Feed2040/next.config.ts (`output: "standalone"`).
- adopt/bentwnghk-speakAI/src/app/manifest.ts dan src/sw/index.ts (Serwist).
- adopt/vercel-ai-chatbot/instrumentation.ts (registerOTel + registerTelemetry, 7 baris).

Deliverable:
1. Dockerfile 3 stage, output standalone, user non-root, healthcheck /api/health.
2. next.config.ts: standalone + serverExternalPackages (postgres, sharp bila ada).
3. manifest + service worker Serwist: cache app shell + offline fallback page
   (`/offline`), dan register hanya di production.
4. instrumentation.ts memanggil registerOTel dengan serviceName "family-copilot";
   endpoint Phoenix dari env PHOENIX_COLLECTOR_ENDPOINT (jika kosong: no-op).
5. docker-compose.yml: app + db (pgvector/pgvector:pg16) + phoenix, healthcheck,
   volume ./uploads. Phoenix: PHOENIX_ENABLE_AUTH=false untuk sidecar lokal.

Verifikasi: `docker build` sukses; container jalan dan `/api/health` 200;
`npm run build` sukses; matikan network → halaman offline tampil.
```

## Prompt 2 — Database, migrasi, pgvector, dan lock (Fase 1–2)

```
Tugas: skema Drizzle penuh untuk SPEC §5 + mekanisme RAG + lock idempoten.

Sumber:
- adopt/vercel-ai-chatbot/lib/db/schema.ts dan lib/db/migrate.ts (pola drizzle 0.45
  + postgres-js; tidak ada coupling Vercel).
- adopt/bentwnghk-speakAI/src/lib/db/credits.ts (pola ledger atomik/idempoten —
  konversi ke tabel escalation_locks SPEC §5).
- adopt/vercel-ai-sdk-rag-starter/drizzle.config.ts dan lib/db/migrate.ts (boleh
  disalin langsung per ADR-0001; tetap tidak berisi kode vector — lihat B1).

Deliverable:
1. 8 tabel SPEC §5 persis (trips, members, items, trip_stops, memories,
   vision_scans, trip_debriefs, escalation_logs) + index yang dipakai query:
   trips.code unique, items(trip_id,status), memories(family_key,scope),
   escalation_logs UNIQUE(trip_id,alert_key).
2. memories.embedding: `vector("embedding", { dimensions: 768 })` dari
   drizzle-orm/pgvector + index HNSW cosine.
3. migrate.ts programatik; `npm run db:migrate` idempoten.
4. Helper RAG TULIS SENDIRI (tidak ada di adopt — blocker B1):
   `embedMemory()`, `searchMemories({ familyKey, scope, query, limit, minScore })`
   memakai `embed()` dari ai + `cosineDistance`; threshold flashback 0.72
   ditegakkan di pemanggil, bukan di SQL.
5. Helper `claimEscalation(tx, tripId, alertKey)` = INSERT ... ON CONFLICT DO NOTHING
   RETURNING id; return boolean. Semua alert lewat helper ini.

Verifikasi: migrasi di DB kosong membuat 8 tabel + extension vector; test
insert-dua-kali alert_key sama → klaim kedua false; query similarity mengembalikan
baris terdekat.
```

## Prompt 3 — AI gateway, fallback, dan tracing Phoenix (Fase 2–3)

```
Tugas: satu modul `lib/ai/gateway.ts` + tracing OpenInference.

Sumber (semua lisensi MIT/Apache, boleh salin):
- adopt/OpenRouterTeam-ai-sdk-provider/src/provider.ts (createOpenRouter) dan
  src/chat/index.ts (normalisasi reasoning/usage).
- adopt/remorses-ai-fallback/src/index.ts (createFallback, defaultShouldRetryThisError,
  mergeProviderOptions).
- adopt/Arize-ai-openinference/js/packages/openinference-vercel/examples/instrumentation.ts
  dan src/OpenInferenceSpanProcessor.ts (OpenInferenceSimpleSpanProcessor +
  reparentOrphanedSpans: true) + openinference-core/src/trace/contextAttributes.ts (setSession).
- adopt/Arize-ai-phoenix/docker-compose.yml (service phoenix).

Deliverable:
1. gateway.ts: model default Gemini via @ai-sdk/google; cadangan OpenRouter
   (opsional, aktif bila OPENROUTER_API_KEY ada) dibungkus createFallback dengan
   retryAfterOutput: false dan modelResetInterval eksplisit 180000.
2. Tool-call helper: satu fungsi `runAgent({ messages, tools, sessionId })` yang
   memanggil streamText dengan `telemetry: { isEnabled: true, metadata: { sessionId } }`
   dan `stopWhen` dari input.
3. instrumentation.ts: registerOTel → OpenInferenceSimpleSpanProcessor
   (reparentOrphanedSpans true) → setSession(sessionId) per request.
4. .env.example: GEMINI_API_KEY, OPENROUTER_API_KEY (opsional), PHOENIX_COLLECTOR_ENDPOINT.
5. Jangan pakai `experimental_telemetry` di mana pun.

Verifikasi: satu panggilan generateText menghasilkan span di Phoenix (query
GraphQL traces terbaru berisi nama span); kalau provider utama gagal (mock 500),
fallback terpakai dan tercatat sebagai retry di span event.
```

## Prompt 4 — SSE realtime + room code (Fase 1, P0)

```
Tugas: sinkronisasi realtime antar HP keluarga.

Sumber:
- adopt/buildsense-ai-sumi/src/ui-bus/sse-handler.ts + app/api/ui/events/route.ts
  (handshake `ready`, `id:`, dedupe 200, heartbeat 20 s, X-Accel-Buffering: no) dan
  lib/use-ui-events.ts (hook klien, Last-Event-ID). Ganti auth JWT + sqlite.
- adopt/kud-planning-poker/src/lib/room-code.ts (generateRoomCode 6 karakter).

Deliverable:
1. Tabel `trip_events` (id bigserial, trip_id, kind, payload jsonb, created_at).
2. GET /api/events?tripId=&lastEventId= : stream SSE, replay dari lastEventId,
   heartbeat 20 s, header anti-buffer. Hanya member trip yang boleh subscribe
   (cek sesi localStorage {tripId, memberId}).
3. POST aksi (SUDAH/NANTI/fase/stop) menulis trip_events lalu broadcast.
4. Hook `useTripEvents(tripId)` di klien: apply event ke state, simpan cursor,
   reconnect otomatis dengan backoff, fallback polling 5 s bila EventSource gagal.
5. Kode room: format 6 karakter alfanumerik TANPA 0/O/1/I, unik di DB.

Verifikasi: 2 tab browser, aksi di tab A muncul di tab B < 500 ms; putus jaringan
tab B lalu sambung → event tertinggal terkirim ulang tepat sekali (dedupe by id).
```

## Prompt 5 — Walkie-talkie: PTT + STT + TTS (Fase 2, P0)

```
Tugas: tombol TAHAN BICARA end-to-end.

Sumber:
- adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts dan
  src/core/utils/getRecordMineType.ts (rekaman lintas browser).
- adopt/lobehub-lobe-tts/src/core/EdgeSpeechTTS/ + createEdgeSpeech.ts +
  splitTextIntoSegments (TTS gratis; catat butuh global WebSocket di server).
- adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js (#L442-L468) untuk
  pola response_format/schema.

Deliverable:
1. Hook `usePushToTalk()`: MediaRecorder hanya aktif selama tombol ditahan,
   kirim Blob ke POST /api/voice (multipart); boleh mengadaptasi pola walkie-talkie
   & ring pulse dari `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx`
   (ADR-0001), dengan gerbang PTT (bukan VAD always-on).
2. /api/voice: terima audio → Gemini 2.5 Flash native audio dengan tool set SPEC §5
   (update_item_status, add_custom_item, save_memory, ask_memory, log_trip_stop,
   trigger_arrival_offloading) → balas `{ transcript, toolResults, replyText, lang }`.
3. Sanitasi transkrip (maks 2000 char, strip kontrol) sebelum dipakai.
4. TTS: EdgeSpeechTTS untuk ID, browser speechSynthesis untuk offline; unlock
   audio Safari iOS pada gesture pertama.
5. UI: gelombang oranye aktif selama ditahan, tombol disabled saat offline dengan
   toast "Butuh internet".

Verifikasi: 1 kalimat berisi 2 perintah ("tas obat udah masuk, mampir rest area
30 menit") memicu 2 tool dalam 1 turn; bahasa balasan mengikuti bahasa ucapan;
mic hanya menyala saat ditahan (cek indicator browser).
```

## Prompt 6 — Vision sweep + HITL guardrail (Fase 3, P1)

```
Tugas: analisis foto bagasi mobil dan sudut kamar.

Sumber:
- adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx (get2dPrompt,
  pemetaan koordinat #L150-L164, downscale 640 #L71-L90) — outputnya masih
  JSON.parse tanpa schema; perbaiki.
- adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js (#L442-L468) untuk
  response_format.

Deliverable:
1. POST /api/vision-check: terima imageBase64 (maks 2 MB, jpeg/webp) + scanContext
   + unpackedItems + memories trip. Kompres ke sisi terpanjang 1024 sebelum kirim.
2. Prompt Gemini: daftar item belum terpakai + memori lokasi; minta
   `box_2d` skala 0–1000 + confidence + owner + area.
3. Validasi Zod: `{ detections: [{ label, box_2d:[4 angka], matchedItemId?, owner?,
   confidence:0..1, area, action }] }`. Tolak/retry sekali bila schema gagal.
4. Simpan vision_scans; status: >=0.8 WARNING, 0.5–0.79 NEEDS_CONFIRMATION,
   <0.5 diabaikan. UI overlay box + tombol [Masukkan ke Daftar] / [Sudah Aman].
5. Konfirmasi user menulis trip_events agar semua HP melihat keputusan.

Verifikasi: foto contoh berisi charger dengan confidence tinggi → status WARNING
dan box tampil; confidence 0.6 → tombol konfirmasi muncul; respons bukan JSON valid
→ retry sekali lalu toast error, tidak crash.
```

## Prompt 7 — Scheduler, eskalasi 3 level, Telegram (Fase 2, P1)

```
Tugas: monitor online + eskalasi ADHD + bridge Telegram/Mi Band.

Sumber:
- adopt/0xhav0c-Feed2040/src/lib/cron-auth.ts (timingSafeCompare, verifyCronAuth),
  src/lib/schedule.ts (latestDueSlot), src/app/api/cron/digest/route.ts
  (#L40-L85: klaim kolom + rollback), src/lib/telegram/bot.ts (chunk 4000 char).
- adopt/grammyjs-grammY/src/convenience/webhook.ts (webhookCallback "std/http"
  dengan secretToken) — ganti Telegraf.
- JANGAN pakai Redis/node-cron dari Feed2040; jangan pakai route webhook Feed2040
  (mewajibkan Bearer yang tidak dikirim Telegram — blocker B7).

Deliverable:
1. Scheduler dalam container: loop 60 s memanggil `runDueAlerts()`; kunci proses
   dengan `pg_try_advisory_lock` per tick; tulis sendiri (tidak ada di adopt).
2. Alert keys: vehicle_gate_t30, checkout_t45/t15/t5, stop_t5, weather_shift,
   arrival; idempoten via claimEscalation (Prompt 2). Jangan pernah kirim dua kali.
3. Payload alert memuat level 1/2/3 + teks kontekstual; endpoint GET /api/alerts/pending
   untuk klien (SSE event kind=alert).
4. Web Audio: 3 pola nada di klien, Level 3 full-screen sampai tombol SAYA SADAR.
   Vibrate pattern sesuai SPEC §4.10.
5. Telegram: grammY bot; webhook /api/telegram/webhook memvalidasi
   X-Telegram-Bot-Api-Secret-Token; command /start <code> menghubungkan chat_id
   ke trip. Pengiriman alert via fetch ke api.telegram.org (tetap jalan tanpa bot
   framework di serverless).
6. Bila telegram_chat_id kosong → in-app banner simulasi Mi Band.

Verifikasi: set checkout_at 5 menit dari sekarang → tepat 1 baris escalation_logs
per alert_key walau scheduler dipanggil 2 proses bersamaan; alarm berhenti hanya
setelah SAYA SADAR; webhook menolak request tanpa secret token (401).
```

## Prompt 8 — Ikon Fluent 3D + debrief map (Fase 3, P1)

```
Tugas: ikon 3D untuk item kustom dan peta rute debrief.

Sumber:
- adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx (#L43-L54: <img> WebP,
  bukan three.js) + src/getFluentEmojiCDN.
- JANGAN pakai CDN default `aliyun .../latest` (blocker: path tidak dipin).

Deliverable:
1. Komponen <ItemIcon name type="3d"> yang memetakan icon_key → WebP lokal di
   /public/emoji (maks 20 ikon, total < 300 KB); fallback ke emoji unicode.
2. lib/debrief.ts: hitung distance_km (Haversine), duration_min, stops_count,
   readiness_score 0–100 (bobot: must-have packed 50, perishable 20, transisi
   tepat waktu 20, vision clean 10), saved_items dari trip_events.
3. Halaman debrief: Leaflet + OSM, garis #EA580C, pin asal/stop/tujuan,
   auto-fitBounds; fallback SVG statis bila navigator.onLine=false.
4. Tombol "Pakai Pembelajaran Ini" → prefill wizard Step 3 (roster Step 1–2 dari
   family_key trip sebelumnya).

Verifikasi: debrief trip tanpa koordinat tetap render SVG; skor dihitung ulang
sama dari data yang sama; ikon tampil < 100 ms tanpa request eksternal.
```

## Prompt 9 — Jury Demo Mode (P2, tidak ada sumber)

```
Tugas: 1-click demo untuk juri. Tidak ada kode sumber di adopt; tulis baru.

Deliverable:
1. Tombol utama di `/`: "🧪 Jury Demo Mode" (default EN). Klik → seed
   family_key="demo-family" + trip Gunung Lembang Nov 2026 (8 memories
   FAMILY_EPISODE dengan embedding dummy konsisten) lalu redirect ke layar inti.
2. Drawer 🎬 Demo Controls dengan 6 aksi: (1) trip gunung baru → flashback RAG,
   (2) rain + rest area T-5, (3) arrival offloading + foto bagasi contoh,
   (4) alarm Level 3 T-5, (5) vision sweep kamar contoh, (6) debrief + link Phoenix.
3. Seed idempoten (jalankan dua kali tidak menduplikasi).
4. Data demo ditandai `is_demo` dan bisa dibersihkan via satu tombol.

Verifikasi: dari halaman kosong, 1 klik → layar inti terisi < 2 s; keenam tombol
memunculkan momen yang dijanjikan tanpa error; seed ulang tidak menduplikasi.
```

---

## Prompt 10 — Review akhir sebelum submit

```
Audit repo ini terhadap docs/SPEC.md §6 (acceptance criteria) dan
docs/adopt-audit/SUMMARY.md §2.1 (blocker). Untuk setiap AC beri VERIFIED
(bukti file:line + cara uji) atau GAGAL (apa yang kurang). Khusus cek:
- tidak ada `experimental_telemetry`, `maxSteps`, atau campuran ai@4 di package.json
- seluruh komponen spesialisasi `adopt/*` & 6 Power Feature terintegrasi bersih (ADR-0001, ADR-0002)
- tidak ada CDN `@latest`, Redis, Prisma, sqlite, Durable Objects
- `docker build` + `npm run build` + `npx tsc --noEmit` lulus
Hasil ditulis ke docs/QA-SPEC-AC.md dengan tabel AC → status → bukti.
```
