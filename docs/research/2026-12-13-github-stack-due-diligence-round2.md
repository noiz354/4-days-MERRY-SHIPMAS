# GitHub Due-Diligence Putaran 2 — Tech Stack di Dunia Nyata (window 13 Okt – 13 Des 2026)

> Sumber: riset Gemini putaran 2 (76 query tambahan, strategi berbasis simbol API). Disimpan apa adanya.
> Verifikasi clone + codegraph: `docs/research/2026-12-13-adopt-round2-codegraph.md`.
> Laporan putaran 1: `docs/research/2026-12-13-github-stack-due-diligence.md`.

## A. Ringkasan Temuan Putaran Kedua (Termasuk Temuan Kritis Stack Anda)

Strategi pencarian berbasis simbol API berhasil mengangkat cakupan dari 4 menjadi **8 komponen** dengan kandidat repo aplikasi nyata (di luar vendor/tutorial) yang aktif pada jendela **13 Okt – 13 Des 2026** (termasuk kandidat baru untuk **Komponen 1, 2, 6, 8, 9, dan 11** yang sebelumnya kosong atau lemah). Tanggal `created` repo tetap tidak diekspos indeks Google Search sehingga **Tabel A tetap kosong** dan seluruh kandidat baru yang terverifikasi masuk ke **Tabel B**.

Lebih penting dari sekadar daftar repo, audit putaran kedua menemukan **4 fakta ekosistem nyata** yang menjelaskan mengapa beberapa kombinasi versi di stack Anda hampir belum ada di repo publik dan berisiko saat implementasi:

1. **`postgres` (postgres.js) `4.3.0` baru rilis 9 Desember 2026** (3 hari lalu), dan **`web-push` `4.0.0` baru rilis 6 November 2026** — wajar jika repo produksi di jendela Okt–Des 2026 masih banyak yang belum mem-pin kedua versi mayor/minor tersebut.
2. **Konflik `ai@7` + `experimental_telemetry` + `@arizeai/openinference-vercel`:** Dokumentasi integrasi `amplitude/Amplitude-AI-Node` mengonfirmasi bahwa `experimental_telemetry` adalah API **AI SDK 6**, sedangkan **AI SDK 7** menggantinya dengan opsi `telemetry` per panggilan. Issue `traceroot-ai/traceroot#1966` juga secara eksplisit melaporkan `experimental_telemetry emits no spans on ai 7` saat memakai `@arizeai/openinference-vercel 2.8.1`.
3. **Serwist 9 + Next.js 16 memakai jalur `@serwist/turbopack`:** Maintainer Serwist mengonfirmasi dukungan Turbopack di-backport ke Serwist 9 melalui `withSerwist` + `createSerwistRoute` pada `app/serwist/[path]/route.ts`.
4. **Celah keamanan LightRAG `POST /login`:** GitHub Advisory mencatat `CVE-2026-85734` (`GHSA-frch-4w6v-q5xx`: tidak ada rate limiting pada `POST /login`, dirujuk perbaikan di `v1.5.5`) dan `CVE-2026-61736` (`GHSA-6x6h-qqr7-855w`: wildcard CORS + credentials, dirujuk di `v1.5.4`) — pastikan instance LightRAG Anda minimal `v1.5.5+` dan hanya terekspos di jaringan privat.

---

## B. Tabel B (Pembaruan Putaran 2) — Repo Aplikasi Aktif dalam Window

*Melengkapi kandidat `VERIFIED` dari putaran 1 (`Vladkarok/email-to-telegram` untuk Drizzle 0.45.2 + `grammy` 1.45.1 + Zod 4.6.6, `AtomicBot-ai/atomic-agent` untuk `grammy`, `paperclipai/paperclip` untuk Drizzle 0.45.2 + `postgres-js`, dan `skynergroup/skystream` untuk Serwist + Next 16.4.3).*

| Komponen | Repo | URL | Created | Last push / Aktivitas di Window | Bukti (path + kutipan ≤ 5 baris) | Verdict | Kenapa relevan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Next.js App Router SSE manual (heartbeat) | `kevinrivm/vocero-crm` | https://github.com/kevinrivm/vocero-crm | Tidak tercantum di snippet | Repo terindeks **11 Des 2026**; commit security bump `next, node, drizzle-orm y zod` `2 months ago` | `src/app/api/events/route.ts`: `ReadableStream({ start(controller) ... heartbeat = setInterval(() => send(': ping\n\n ... "text/event-stream", "Cache-Control": "no-cache"` | **VERIFIED (parsial)** — Route Handler SSE manual + heartbeat di Next.js aktif Des 2026; README masih mencatat `Next.js 15`, `Last-Event-ID`/ring buffer tidak tampil | CRM WhatsApp self-hosted + AI agent; pola SSE Route Handler (`ReadableStream` + `: ping` heartbeat) langsung bisa dibaca |
| 2. PostgreSQL + Drizzle + `postgres.js` + `drizzle-kit` | `vespaiach/tracklite` | https://github.com/vespaiach/tracklite | Tidak tercantum | Terindeks `after:2026-10-13`; commit restructure `2 months ago` | `README.md`: `tracklite-web (next start) ──▷ PostgreSQL 18`, `Drizzle ORM over postgres.js, drizzle-kit migrations`, wrapper `src/app/api/_route.ts` | **VERIFIED (parsial)** — trio Next + Drizzle + postgres.js + drizzle-kit nyata; nomor versi eksak tidak tampil | Aplikasi self-hosted minimalis, seukuran single-family SaaS |
| 6. LightRAG client TS/Node | `actovia-ai/actovia` | https://github.com/actovia-ai/actovia | Tidak tercantum | **Last week (awal Des 2026)**; `package.json`: `chore(release): 2.12.0` | `README.md` + `docs/lightrag-setup.md` + `package.json`: client-only LightRAG, dokumen di-index, retrieval context-only | **VERIFIED (parsial)** — app TS/Node aktif Des 2026 sebagai client murni LightRAG; `POST /login` JWT belum tampil | Satu-satunya aplikasi produksi TS/Node non-vendor yang memisahkan LightRAG sebagai external RAG server |
| 8. Web Push VAPID + pruning 404/410 | `saya-ch/dsh-mobile` | https://github.com/saya-ch/dsh-mobile | Tidak tercantum | Issue `#502` **4 Des 2026**; halaman repo **10 Des 2026** (v0.9.15) | `issues/502` & `README.md`: `when FCM answers 404 / 410 for a registration the Host removes its row` + dukungan iOS/iPadOS 18.4+ PWA | **VERIFIED (parsial)** — pruning 404/410 di Node.js aktif Des 2026; bukan Next Route Handler | Menangani quirk Web Push iOS Safari PWA + Chrome Android FCM 404/410 |
| 9. MET Norway compact + `Expires` | `whispaste/whispaste` | https://github.com/whispaste/whispaste | Tidak tercantum | **Updated 4 days ago (~9 Des 2026)** | `NETWORK.md`: `api.met.no (MET Norway, locationforecast/2.0/compact)`, `Expires), at most about once an hour, after a failure at most every 30` | **VERIFIED (parsial)** — push Des 2026 & kepatuhan `Expires` + backoff gagal; kode `.dart` belum tampil di snippet | Aplikasi aktif (~90 stars) yang menghormati `Expires` MET Norway + backoff |
| 9. MET Norway compact + cache | `barakplasma/israel-weather-rs` | https://github.com/barakplasma/israel-weather-rs | Tidak tercantum | Commit **`2 weeks ago`** | `README.md`: `/weatherapi/locationforecast/2.0/compact?lat=..&lon=..` dengan on-disk cache | **VERIFIED (parsial)** — aktif akhir Nov 2026, endpoint persis + on-disk cache | Implementasi ringkas (Rust) konsumsi + caching disk |
| 9. MET Norway compact + `User-Agent` | `AlexanderHoogsteyn/ClariGrid` | https://github.com/AlexanderHoogsteyn/ClariGrid | Tidak tercantum | Commit **`2 weeks ago`** di `pyproject.toml` | `README.md`: `MET Norway uses the official Locationforecast 2.0 compact forecast`, `User-Agent required by MET Norway`, `live data expires after 1 hour by default` | **VERIFIED (parsial)** — aktif akhir Nov 2026 + UA wajib + caching | Proyek kecil (~3 stars) yang memodelkan pembulatan koordinat, UA, dan masa kedaluwarsa |
| 11. Serwist 9 di Next.js 16 (Turbopack) | `Jacksonkao97/media-log` | https://github.com/Jacksonkao97/media-log | Tidak tercantum | Repo **23 Nov 2026** (`Merge pull request #5`); `CLAUDE.md` **3 Des 2026** | `package.json`: security updates `Next 16.4.6`; `CLAUDE.md`: `src/sw/sw.ts is bundled by createSerwistRoute in src/app/serwist/[path]/route.ts and prerendered at build to /serwist/sw.js` | **VERIFIED** — PWA offline Next `16.4.6` + jalur resmi Serwist 9 (`createSerwistRoute` / `@serwist/turbopack`) | Temuan paling bersih untuk Komponen 11: Next 16.4.6 + Serwist 9 tanpa webpack |

---

## C. Komponen yang Masih Tanpa Kandidat Aplikasi Terverifikasi di Window

1. **Komponen 3 — Vercel AI SDK v7 (`ai@7`) + `stopWhen: stepCountIs(5)` + Zod + `experimental_telemetry`:** Belum ada repo aplikasi produksi terverifikasi di window. Banyak proyek masih mengevaluasi migrasi dari `ai@^6.0` (contoh: `apache/maka#1115`), dan kombinasi `ai@7` + `experimental_telemetry` memang deprecated/tidak memancarkan span.
2. **Komponen 4 — `ai-fallback` v3 (OpenRouter ↔ Gemini):** Tidak ditemukan aplikasi produksi tambahan (hanya `devyanshyadav/librenote-ai` dari putaran 1).
3. **Komponen 5 — `@arizeai/phoenix-otel` + `@arizeai/openinference-vercel` di `instrumentation.ts` Next.js:** Belum ada repo aplikasi Next.js di window; issue `traceroot-ai/traceroot#1966` menunjukkan gesekan `@arizeai/openinference-vercel 2.8.1` pada `ai@7`.
4. **Komponen 10 — Zod v4 khusus Route Handler Next.js:** `vocero-crm` memakai Next + Zod dan memperbarui Zod 2 bulan lalu, tapi versi pasti & `safeParse` di `route.ts` belum tertangkap (bukti Zod `4.6.6` terverifikasi di backend Fastify).

---

## D. Kandidat Baru yang Ditolak + Alasan (Beserta Nilai Referensi Teknisnya)

* **`israelgo93/FacturIA`** — **Ditolak (di luar window):** `Latest commit` (`555db79`) `3 months ago` (~Sep 2026). Namun `next.config.mjs` memakai persis `import { withSerwist } from '@serwist/turbopack'` untuk Next 16 + PostgreSQL + Vercel AI SDK.
* **`subho004/pwa-push-notifications-ios`** — **Ditolak (di luar window & prototype Server Actions):** `Latest commit` `6 months ago`. Contoh ringkas Next 16 + `web-push` (`setVapidDetails`) + iOS PWA + pruning `410 Gone`.
* **`mattpocock/cookout`** (issue #8, 22 Nov 2026) — **Ditolak (bukan Next.js):** backend Effect Stream TS, tetapi desain tiket `#47`/`#50` (`Last-Event-ID` replay dari storage + heartbeat 15 dtk + test clock) bagus untuk spesifikasi SSE.
* **`Maheshnath09/realtime-streaming-api`** — **Ditolak (Python/FastAPI):** `Last-Event-ID` replay + bounded queue + heartbeat 30 dtk.
* **`chacharin/mcp-lightrag`** — **Ditolak (Python MCP):** satu-satunya yang jelas mendokumentasikan `POST /login` JWT + auto re-login `401`.
* **`lalitsuryan/lightragmcp`** — **Ditolak (`UNVERIFIED` tanggal window & MCP server):** REST client TypeScript LightRAG (`insert_texts`, `upload_document`, `query_text` ke `:9621`).
* **`ERP-Bem-Comum/core-api`** (10 Des 2026) — **Ditolak (MySQL 8.4):** Drizzle ORM `0.45.x` + `drizzle-kit 0.31.x`, dialect MySQL.
* **`cephalization/phoenix-jev-example`** — **Ditolak (repo example/tutorial):** `src/instrumentation.ts` dengan `register({ projectName, url, batch: true })` dari `@arizeai/phoenix-otel` + AI SDK.
* **`TonicAI/tonic-fabricate-js`**, **`MDReal32/nestjs-grammy`**, **`opper-ai/provider-ai-sdk`**, **`mattschaller/ai-sdk-otel-adapter`**, **`nakasyou/ai-fallback`**, **`puregram/puregram`** — **Ditolak (SDK/library/adapter).**
* **`ENTERPILOT/GoModel`** (10 Des 2026) — **Ditolak (AI Gateway Go, bukan `ai-fallback` v3 npm):** alternatif failover multi-provider.
* **`T-Julsgaard/entropy-forge`** (`PROJECT_PLAN.md`) & **`A-Wattamwar/halley`** (`README.md`) — **Ditolak (hanya dokumen rencana).**
* **`ciaran-slow/te-kete-para`** (Agt 2026) & **`singh-gur/push-harbor`** (Nov 2026) — **Ditolak:** di luar window / hanya `docs/sending.md` tanpa bukti Route Handler.

---

## E. Rekomendasi Baca Kode (Urut Relevansi Arsitektur)

1. **`kevinrivm/vocero-crm`** (`src/app/api/events/route.ts`) — Komponen 1 + 2 + 10: `ReadableStream` + heartbeat SSE di Route Handler, plus Drizzle ORM + Zod. Untuk `Last-Event-ID` replay + ring buffer, padukan dengan desain tiket `#50` di **`mattpocock/cookout`**.
2. **`vespaiach/tracklite`** (`src/app/api/_route.ts`) — Komponen 2: arsitektur self-hosted Next + PostgreSQL 18 + Drizzle over `postgres.js` paling bersih.
3. **`actovia-ai/actovia`** (`docs/lightrag-setup.md` & `src/`) — Komponen 6: pola client LightRAG produksi; lanjut **`chacharin/mcp-lightrag`** untuk pola `POST /login` JWT + re-login `401`.
4. **`Jacksonkao97/media-log`** (`src/app/serwist/[path]/route.ts`, `src/sw/sw.ts`) — Komponen 11: referensi paling up-to-date Next `16.4.6` + `@serwist/turbopack`.
5. **`saya-ch/dsh-mobile`** (`issues/502` + modul push host) — Komponen 8: edge-case Web Push iOS 18.4+ dan pruning 404/410; boilerplate bandingkan **`subho004/pwa-push-notifications-ios`**.
6. **`whispaste/whispaste`** (`NETWORK.md` + kode `.dart`) — Komponen 9: menghormati `Expires` + backoff 30 menit; dilengkapi `barakplasma/israel-weather-rs` untuk on-disk cache.
7. **`Vladkarok/email-to-telegram` & `AtomicBot-ai/atomic-agent`** (putaran 1) — Komponen 7: tetap teratas untuk alert Telegram + error handling polling.
8. **Tindakan Due-Diligence untuk Komponen 3, 4, 5:** uji di PoC kecil apakah `ai@7` + `@arizeai/openinference-vercel` masih gagal memancarkan span dengan `experimental_telemetry` (lihat `traceroot-ai/traceroot#1966`); gunakan `telemetry` SDK 7 / `@ai-sdk/otel`, atau pindahkan failover keluar dari `ai-fallback` ke thin wrapper / gateway seperti `ENTERPILOT/GoModel`.

---

## F. Ringkasan Query Putaran Kedua

Total **76 query tambahan** dalam 5 batch (tanpa operator GitHub-native `created:>`/`pushed:>` yang selalu 0 di Google Search):

* **SSE & Next.js (8):** `site:github.com "Last-Event-ID" "ReadableStream" "text/event-stream" 2026`, `site:github.com "ReadableStream" "text/event-stream" "heartbeat" "route.ts"`, `site:github.com "Last-Event-ID" "heartbeat" "next" "sse" 2026`, `"kevinrivm/vocero-crm" github …` (4), `site:github.com "Last-Event-ID" "text/event-stream" "next.js" OR "NextResponse" …`.
* **Drizzle + postgres.js 4.3 + drizzle-kit (9):** `site:github.com "drizzle-orm" "postgres" "drizzle-kit" "route.ts" OR "next.config" after:2026-10-13 -drizzle-team`, `"vespaiach/tracklite" github …` (5), `site:github.com "drizzle-orm" "0.45" "drizzle-kit" "0.31" -site:github.com/drizzle-team`, `"postgres" npm version 4.3 OR "postgres.js" version 2026`.
* **Vercel AI SDK v7 & ai-fallback (14):** `site:github.com "stepCountIs" "experimental_telemetry" -site:github.com/vercel`, `site:github.com "AI SDK 7" "stepCountIs" OR "stopWhen" …`, `site:github.com "ai-sdk" "ai" "7." "stopWhen" OR "stepCountIs" 2026 -vercel`, `site:github.com "ai-fallback" "createFallback" -site:github.com/remorses`, `site:github.com "openrouter" "google" "fallback" "ai-sdk" OR "streamText" after:2026-10-13 …`, + 9 variasi eksklusi vendor.
* **Arize Phoenix OTel & OpenInference Vercel (10):** `site:github.com "@arizeai/openinference-vercel" -Arize-ai -arize-ai -glassflow -open-telemetry -TonicAI`, `site:github.com "phoenix-otel" "register" "vercel" OR "ai" …`, `"traceroot-ai/traceroot/issues/1966"`, variasi `inurl:instrumentation.ts` & `OpenInferenceSimpleSpanProcessor`.
* **LightRAG TS/Node (11):** `site:github.com "LIGHTRAG_URL" OR "LIGHTRAG_API_KEY" OR "LIGHTRAG_BASE_URL" -site:github.com/HKUDS`, `site:github.com "lightrag" "package.json" "9621" …`, `"actovia-ai/actovia" github …` (5), `"chacharin/mcp-lightrag" github …` (2), `"lalitsuryan/lightragmcp" github …` (2).
* **Web Push 4.x & 404/410 pruning (10):** `"web-push" npm version 4.0 OR 4.1 2026`, `site:github.com "web-push" "410" "404" "push" "next" after:2026-10-13 …`, `site:github.com "web-push" "setVapidDetails" "next" 2026 …`, `"saya-ch/dsh-mobile" github …`, `"subho004/pwa-push-notifications-ios" …` (2), `"singh-gur/push-harbor" …`, `"ciaran-slow/te-kete-para" …`.
* **MET Norway compact (9):** `site:github.com "locationforecast/2.0/compact" "Expires" "User-Agent"`, `site:github.com "locationforecast/2.0/compact" "expires" "fetch" OR "headers" OR "cache" …`, query verifikasi tanggal & kode untuk `whispaste/whispaste`, `barakplasma/israel-weather-rs`, `AlexanderHoogsteyn/ClariGrid`, `T-Julsgaard/entropy-forge`.
* **Serwist 9 + Next 16, grammy, Zod v4 (11):** `site:github.com "createSerwistRoute" -site:github.com/serwist`, `site:github.com "@serwist/turbopack" -site:github.com/serwist`, `"Jacksonkao97/media-log" …` (4), `"israelgo93/FacturIA" …` (3), variasi `grammy` `sendMessage` dan `zod` `4.` `NextResponse.json`.
