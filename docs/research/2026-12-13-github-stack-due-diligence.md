# GitHub Due-Diligence — Tech Stack di Dunia Nyata (window 13 Okt – 13 Des 2026)

> Sumber: riset Gemini (Google Search, 99 query), 13 Des 2026. Disimpan apa adanya sebagai
> catatan; klaim `VERIFIED`/`UNVERIFIED` adalah milik peneliti, bukan hasil verifikasi repo lokal.
> Verifikasi lokal (clone + codegraph) ada di `docs/research/2026-12-13-adopt-clone-codegraph.md`.

## A. Ringkasan Due-Diligence

Dari 11 komponen tech stack yang diaudit melalui 99 query Google Search untuk jendela waktu 13 Oktober – 13 Desember 2026, **0 komponen** memiliki repositori *baru* (`created` dalam jendela) yang tanggal pembuatannya dapat diverifikasi langsung dari indeks Google Search (Tabel A kosong seluruhnya; seluruh query yang memakai sintaks native GitHub `created:>2026-10-13` dan `pushed:>2026-10-13` mengembalikan 0 hasil di Google Search karena operator tersebut hanya diproses GitHub Search API, bukan indeks web Google). Dengan beralih ke filter tanggal Google (`after:2026-10-13`) dan inspeksi langsung file/commit yang terindeks, hanya **4 komponen** yang memiliki bukti terverifikasi (parsial maupun penuh) pada aktivitas atau integrasi dalam jendela 60 hari di Tabel B — yaitu **Komponen 2 (Drizzle ORM 0.45)**, **Komponen 7 (`grammy` 1.x)**, **Komponen 10 (Zod v4)**, dan **Komponen 11 (Serwist di Next.js 16)** — sementara **7 komponen lainnya** tidak memiliki kandidat terverifikasi lengkap dalam jendela waktu tersebut (termasuk temuan teknis penting bahwa pada Vercel AI SDK v7 / `ai@7`, `experimental_telemetry` sudah digantikan opsi `telemetry` + `@ai-sdk/otel`).

---

## B. Tabel A — Repositori Baru (`created` 13 Okt – 13 Des 2026)

| Komponen | Repo | URL | Created | Last push | Bukti (path + 1 baris) | Verdict | Kenapa relevan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Next.js 16.5 SSE manual (`Last-Event-ID`, heartbeat, ring buffer) | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru terverifikasi di indeks Google Search | TIDAK DITEMUKAN | — |
| 2. PostgreSQL + Drizzle ORM 0.45 + `postgres` 4.3 + `drizzle-kit` 0.31 | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |
| 3. Vercel AI SDK v7 (`ai@7`) + `stepCountIs(5)` + Zod + `experimental_telemetry` | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo aplikasi baru terverifikasi | TIDAK DITEMUKAN | — |
| 4. `ai-fallback` v3 (OpenRouter ↔ Google Gemini) | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |
| 5. `@arizeai/phoenix-otel` + `@arizeai/openinference-vercel` di `instrumentation.ts` | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru terverifikasi | TIDAK DITEMUKAN | — |
| 6. LightRAG (`lightrag-hku`) dari app TypeScript/Node (`POST /login` JWT) | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru terverifikasi | TIDAK DITEMUKAN | — |
| 7. Telegram Bot API via `grammy` 1.x (alert grup) | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |
| 8. Web Push VAPID (`web-push` 4.x) Next.js Route Handler + pruning 404/410 | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru terverifikasi | TIDAK DITEMUKAN | — |
| 9. MET Norway `locationforecast/2.0/compact` (`User-Agent` + cache `Expires`) | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |
| 10. (Opsional) Zod v4 validasi body Route Handler | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |
| 11. (Opsional) Serwist 9 / next-pwa di Next.js 16 | `TIDAK DITEMUKAN` | — | — | — | Tidak ada repo baru dengan tanggal `created` terverifikasi | TIDAK DITEMUKAN | — |

---

## C. Tabel B — Integrasi / Aktivitas dalam Window (13 Okt – 13 Des 2026)

*Label: Tabel ini memuat repositori lama atau repositori tanpa tanggal `created` eksplisit di snippet yang memiliki aktivitas, commit, atau integrasi komponen dalam jendela 13 Okt – 13 Des 2026 (beserta kandidat parsial yang statusnya dilabeli jujur sebagai `UNVERIFIED` bila ada bagian syarat yang tidak terlihat di snippet).*

| Komponen | Repo | URL | Created | Last push / Aktivitas di Window | Bukti (path + kutipan ≤ 5 baris) | Verdict | Kenapa relevan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2. Drizzle ORM 0.45 + Postgres + `drizzle-kit` | `Vladkarok/email-to-telegram` | https://github.com/Vladkarok/email-to-telegram | Tidak tercantum di snippet | Push 14 hari lalu (~29 Nov 2026, commit `13b1301…5666ebc`); `package.json` terindeks 12 Nov 2026; halaman repo 9 Des 2026 | `package.json`: `"drizzle-orm": "^0.45.2", "fastify": "^5.12.6", "grammy": "^1.45.1"`; root memiliki `drizzle.config.ts` dan migrasi `drizzle.__drizzle_migrations` | **VERIFIED (parsial)** — `drizzle-orm ^0.45.2` + `drizzle.config.ts` terverifikasi di window; versi `postgres 4.3` & `drizzle-kit 0.31` tidak terlihat di snippet | Aplikasi produksi self-hosted non-populer memakai Drizzle ORM 0.45.2 + skema migrasi kompatibel di backend TypeScript. |
| 2. Drizzle ORM 0.45 + `postgres` + `drizzle-kit` | `paperclipai/paperclip` | https://github.com/paperclipai/paperclip | ≤ Mar 2026 (Issue #1193 tgl 18 Mar 2026) | Aktif di window (Issue #21645 tgl 15 Nov 2026 membahas produksi `drizzle-orm 0.45.2`) | `packages/db/package.json` (dikutip di Issue #21645): `"drizzle-orm": "^0.45.2"` dengan driver `postgres-js` (`postgres`); `rules/database-migration-snapshots.mdc`: `packages/db/drizzle.config.ts`, `pnpm db:generate` | **VERIFIED (parsial)** — bukti `drizzle-orm ^0.45.2` + `postgres` + alur migrasi `drizzle-kit`; tanggal commit integrasi spesifik & versi `postgres 4.3` / `drizzle-kit 0.31` tidak terlihat | Referensi kuat untuk struktur `packages/db`, manajemen snapshot migrasi Drizzle, dan isu nyata CPU/error wrapping `DrizzleQueryError` pada `drizzle-orm 0.45.2` + `postgres-js`. |
| 2. Drizzle ORM 0.45 + `postgres` + `drizzle-kit` | `devyanshyadav/librenote-ai` | https://github.com/devyanshyadav/librenote-ai | Tidak tercantum di snippet | Terindeks di GitHub Topics 10 Des 2026; tanggal commit persis tidak tampil di snippet | `package.json`: `"drizzle-orm": "^0.45.2"`, `"postgres": "^3.4.9"`, `"db:push": "drizzle-kit push"`, `"db:studio": "drizzle-kit ..."`; root memiliki `drizzle.config.ts` & `next.config.ts` | **UNVERIFIED (tanggal window)** — kode `package.json` terverifikasi, tapi `postgres` masih `^3.4.9` (bukan 4.3) dan tanggal push persis belum terlihat | Proyek Next.js + PostgreSQL (pgvector) + Drizzle 0.45.2 + `postgres.js` yang tidak populer (~19–20 bintang) dan sangat dekat dengan arsitektur Next.js + RAG Anda. |
| 4. `ai-fallback` v3 (OpenRouter ↔ Gemini) | `devyanshyadav/librenote-ai` | https://github.com/devyanshyadav/librenote-ai | Tidak tercantum di snippet | Terindeks di GitHub Topics 10 Des 2026; tanggal commit persis tidak tampil di snippet | `package.json`: `"ai-fallback": "3"`; `docs/README.md`: `OpenRouter (LLM, embeddings, rerank)` | **UNVERIFIED** — `"ai-fallback": "3"` ada di `package.json`, tapi panggilan `createFallback(...)` OpenRouter ↔ Gemini di file `.ts` dan tanggal push persis belum terlihat di snippet | Satu-satunya aplikasi non-populer yang terindeks langsung memakai paket npm `ai-fallback` v3 bersama OpenRouter di aplikasi Next.js. |
| 7. Telegram Bot API via `grammy` 1.x | `Vladkarok/email-to-telegram` | https://github.com/Vladkarok/email-to-telegram | Tidak tercantum di snippet | Push 14 hari lalu (~29 Nov 2026); `package.json` terindeks 12 Nov 2026; halaman repo 9 Des 2026 | `package.json`: `"drizzle-orm": "^0.45.2", "fastify": "^5.12.6", "grammy": "^1.45.1"` | **VERIFIED** — `grammy ^1.45.1` di backend produksi dengan push dalam window (catatan: potongan kode `sendMessage` spesifik ke grup belum tertangkap snippet) | Arsitektur backend forwarding/alert ke Telegram yang ringkas dan memakai `grammy` 1.x + Drizzle ORM 0.45.2 + Zod 4. |
| 7. Telegram Bot API via `grammy` 1.x | `AtomicBot-ai/atomic-agent` | https://github.com/AtomicBot-ai/atomic-agent | Tidak tercantum di snippet | Commit `release v0.12.0` 2 hari lalu (~10–11 Des 2026); `package.json` terindeks 29 Okt 2026 | `package.json`: `"grammy": "^…"`; commit pada `probe5.mjs`: `fix(telegram): surface grammy's polling failures instead of...` | **VERIFIED** — integrasi & perbaikan `grammy` aktif di window (catatan: angka minor setelah `"^` terpotong snippet dan fokusnya channel Telegram/polling) | Aplikasi AI agent yang memisahkan channel Telegram berbasis `grammy` beserta penanganan failure/error polling. |
| 9. MET Norway `locationforecast/2.0/compact` | `rkarlsba/OpenESPWatch` | https://github.com/rkarlsba/OpenESPWatch | Tidak tercantum di snippet | `Latest commit` `133942d` 4 hari lalu (~2–9 Des 2026, Release 0.3.0); `NOTES.md` terindeks 10 Des 2026 | `NOTES.md`: memakai `https://api.met.no/weatherapi/locationforecast/2.0/compact`, "requires a descriptive User-Agent and no more than one request per location every 30 minutes." | **UNVERIFIED (kode & `Expires`)** — aktivitas di window terverifikasi, namun bukti baru berupa `NOTES.md` (bukan file source `.c`/`.kt` dan cache mengikuti interval, bukan eksplisit header `Expires`) | Aplikasi hardware (ESP32-C6) non-populer yang memanggil endpoint persis `locationforecast/2.0/compact` dengan kebijakan `User-Agent` & rate-limiting. |
| 10. (Opsional) Zod v4 | `Vladkarok/email-to-telegram` | https://github.com/Vladkarok/email-to-telegram | Tidak tercantum di snippet | Push 14 hari lalu (~29 Nov 2026) pada branch `dependabot/npm_and_yarn/zod-4.6.6` (`13b1301…5666ebc`) | Activity commit: `fix: adapt the config schema and its tests to zod 4` | **VERIFIED (parsial)** — migrasi ke Zod `4.6.6` terverifikasi di window, tapi untuk *config schema* pada backend Fastify, bukan body Route Handler Next.js | Contoh commit migrasi nyata ke Zod 4.6.6 beserta penyesuaian skema & tesnya. |
| 11. (Opsional) Serwist di Next.js 16 | `skynergroup/skystream` | https://github.com/skynergroup/skystream | Tidak tercantum di snippet | Halaman repo 6 Des 2026; commit `#135` pada `next.config.mjs` & `package.json` tercatat `2 months ago` (batas Okt 2026), commit Serwist `3 months ago` | Commit di `next.config.mjs`, `package.json`, `pnpm-lock.yaml`: `fix(security): bump next to 16.4.3 and pin node 22.23.4 #135` & `feat(pwa): rebuild service worker on Serwist with offline page` | **VERIFIED (parsial)** — kombinasi nyata Next.js 16.4.3 + Serwist PWA terverifikasi di repo aplikasi, tapi versi pasti Serwist 9 dan tanggal kalender eksak `2 months ago` tidak tampil di snippet | Aplikasi produksi Next.js 16 (App Router + Turbopack) non-populer yang sudah memakai Serwist dengan halaman offline. |
| 11. (Opsional) Serwist di Next.js 16 | `hotier/MediaGet` | https://github.com/hotier/MediaGet | Tidak tercantum di snippet | Tanggal commit persis tidak tampil di snippet | `tsconfig.json` (`Latest commit`): `feat: 升级Next 16 并迁移Serwist，补齐多平台部署`; `docs/architecture.md`: `@serwist/next, 必留, PWA/SW 由 next.config.mjs 的 withSerwistInit 生成` | **UNVERIFIED (tanggal window & versi Serwist 9)** — bukti migrasi Next 16 + `@serwist/next` (`withSerwistInit`) nyata, tapi tanggal commit dan `package.json` tidak tampil di snippet | Menunjukkan pola konfigurasi `@serwist/next` via `withSerwistInit` di `next.config.mjs` pada migrasi langsung ke Next 16. |

---

## D. Komponen Tanpa Kandidat Terverifikasi di Window (13 Okt – 13 Des 2026)

1. **Komponen 1 — Next.js 16.5 App Router + SSE manual (`Last-Event-ID` replay, heartbeat, ring buffer per resource):** Tidak ada repo aplikasi baru maupun integrasi baru dalam 60 hari terakhir yang bisa diverifikasi melalui Google Search.
2. **Komponen 3 — Vercel AI SDK v7 (`ai@7`) + `stopWhen: stepCountIs(5)` + Zod tool schemas + `experimental_telemetry`:** Tidak ada repo aplikasi produksi yang bisa diverifikasi dalam 60 hari terakhir. Catatan penting hasil audit: dokumentasi integrasi `Amplitude-AI-Node` mengonfirmasi bahwa pada `ai@7` (mis. `ai@7.0.155`), opsi `experimental_telemetry` adalah milik SDK 6, sedangkan SDK 7 berpindah ke opsi `telemetry` per panggilan dan `@ai-sdk/otel` (`registerTelemetry`).
3. **Komponen 4 — `ai-fallback` v3 (OpenRouter ↔ Google Gemini):** Tidak ada kandidat terverifikasi penuh dalam window (hanya `devyanshyadav/librenote-ai` yang terkonfirmasi mencantumkan `"ai-fallback": "3"` di `package.json`, namun tanpa bukti kode pemanggilan failover OpenRouter ↔ Gemini dan tanpa tanggal commit pasti di snippet).
4. **Komponen 5 — `@arizeai/phoenix-otel` + `@arizeai/openinference-vercel` di `instrumentation.ts` Next.js:** Tidak ada repo aplikasi produksi dalam 60 hari terakhir yang bisa diverifikasi. (Catatan tambahan dari issue resmi `Arize-ai/phoenix#17699` tgl 6 Nov 2026: `@arizeai/phoenix-otel` sedang memiliki bug konflik versi bila app memakai OpenTelemetry JS 3 / `@opentelemetry/api 1.10`).
5. **Komponen 6 — LightRAG (`lightrag-hku`) dari app TypeScript/Node (`POST /login` JWT, insert, query, fallback offline):** Tidak ada repo aplikasi TypeScript/Node dalam 60 hari terakhir yang bisa diverifikasi.
6. **Komponen 8 — Web Push VAPID (`web-push` 4.x) dari Next.js Route Handler + pruning 404/410:** Tidak ada repo aplikasi Next.js dalam 60 hari terakhir yang bisa diverifikasi.
7. **Komponen 9 — MET Norway `api.met.no` `locationforecast/2.0/compact` (`User-Agent` + cache header `Expires`):** Tidak ada repo dengan bukti **file kode sumber** (non-Markdown) yang terverifikasi dalam 60 hari terakhir untuk kedua syarat (`User-Agent` + cache `Expires`) sekaligus.

---

## E. Kandidat yang Ditolak + Alasan

* **`martinholovsky/SOTA-skills`** (`05-realtime-websockets-sse.md`) & **`QoderAI/cloud-agents`** (`api-reference.md`) — Hanya panduan/dokumentasi skill, bukan kode aplikasi.
* **`FatMii/sse-devtools-panel`** — Ekstensi browser Chromium DevTools untuk inspeksi SSE, bukan server Next.js Route Handler.
* **`kirodotdev/KiroCrew`** — Mendukung SSE `Last-Event-ID` & heartbeat (rilis 11 Des 2026), tetapi backend-nya ditulis dengan Python (`json.loads`), bukan Next.js App Router.
* **`deepseek-ai/chat-demo`** (`src/services/api/sse.ts`) — Hanya decoder SSE sisi klien (`ServerSentEventDecoder`) pada aplikasi demo, bukan server SSE Next.js dengan ring buffer.
* **`modelcontextprotocol/typescript-sdk`** — Library/SDK, bukan repo aplikasi.
* **`drizzle-team/drizzle-decisions`**, **`drizzle-team/drizzle-orm`** — Repo vendor library.
* **`RagedPanda/drizzle-triggers`** & **`pablo-gbr/drizzle-rewind`** — Library/tooling tambahan untuk Drizzle ORM, bukan aplikasi produksi.
* **`GoogleChromeLabs/webmcp-extension`** — Memakai `"ai": "^7.0.155"` di `package.json` (terindeks 11 Des 2026), tetapi milik organisasi Google (terkena pengecualian Google/Gemini-related) dan tidak ada bukti `stepCountIs` / `experimental_telemetry`.
* **`tester-army/e2e`**, **`specstream/specstream-tools`**, **`brightdata/ai-sdk`**, **`julianduque/heroku-ai-provider`**, **`amplitude/Amplitude-AI-Node`**, **`vercel/ai`**, **`vercel/eve`** — Semuanya adalah vendor, SDK, atau package provider/tooling, bukan aplikasi produksi.
* **`remorses/ai-fallback`** — Repo vendor library `ai-fallback`.
* **`fast118/free-ai-router`** & **`sujithputta02/Spitch-AI-Assistant`** — Implementasi fallback Gemini/OpenRouter memakai Python, bukan paket npm `ai-fallback` v3.
* **`kevindemara/Porchlight`** & **`ahmadfaizalbh/Chatbot`** — False positive teks ("No cloud AI fallback is used" / chatbot Python).
* **`Arize-ai/phoenix`** & **`zndx/oss-phoenix`** — Vendor library dan fork/mirror Phoenix.
* **`github/awesome-copilot`** (`phoenix-tracing`) — Repositori skill/dokumentasi awesome-list.
* **`glassflow/rius-sdk-typescript`** — SDK TypeScript, dan release notes 24 Okt 2026 justru menyatakan menghapus `@arizeai/openinference-vercel`.
* **`agrhub/vibe-mongo-admin`** — Hanya terverifikasi menyebut `@arizeai/phoenix-otel` di README; tidak ada bukti `@arizeai/openinference-vercel`, `instrumentation.ts`, maupun tanggal aktivitas dalam window.
* **`Uni-Lab-OS/Uni-Lab-Core`** — Di luar window (30 Jul 2026) dan arsitektur Electron, bukan Next.js `instrumentation.ts`.
* **`HKUDS/LightRAG`** — Repo vendor library.
* **`yuezhiai/jonex`** — Endpoint `/api/v1/auth/login` adalah milik Jonex sendiri (bukan `POST /login` LightRAG) dan tidak ada bukti klien TypeScript/Node untuk LightRAG di snippet.
* **`LeDat98/NexusRAG`** — Memakai LightRAG secara in-process Python (file-based NetworkX + NanoVectorDB), bukan panggilan REST API JWT dari app TypeScript/Node.
* **`thefalconry/talon`** — Terindeks 4 Des 2026 dan menyebut `grammY` di README, tetapi ditolak dari daftar VERIFIED karena belum ada snippet `package.json` atau file kode yang terverifikasi.
* **`nyxandro/telegram-bot-development-skill`**, **`EvilFreelancer/tgfake`**, **`Jubstaaa/telegram-message-send`** — Skill panduan, mock server testing, dan snippet tutorial README.
* **`maca134/asku`** — Memakai `web-push` + VAPID + pruning subscription saat gone (`api/push.ts`), tetapi memakai Bun (bukan Next.js Route Handler), baru terlihat di README tanpa snippet kode/`package.json`, dan tanpa tanggal push terverifikasi.
* **`basecamp/once-campfire-rust`**, **`homebase-id/odin-core`**, **`dani-garcia/vaultwarden`** — Implementasi/proposal Web Push dalam Rust dan C#, bukan Node.js `web-push` 4.x / Next.js.
* **`cloudflare/agents`** & **`mvdam/nextjs-webpush`** — Dokumentasi SDK dan repo artikel tutorial in-memory tanpa 404/410 pruning.
* **`aki1770-del/SNGNav`** — Memiliki kode Dart nyata (`packages/pretrip_source_met_norway/example/main.dart`) untuk `locationforecast/2.0/compact` + `User-Agent`, tetapi rilis/artikel terakhir sebelum window (Mar–Agt 2026) dan tidak memuat logika cache `Expires`.
* **`whispaste/whispaste`** — `NETWORK.md` sangat tepat menyebut `locationforecast/2.0/compact` + `Expires`, tetapi belum ada bukti file kode sumber maupun tanggal push dalam window.
* **`Anchovia/noslog`** — Baru menyebut `Next.js 16.3` + `Zod 4` di `AGENTS.md` (5 Des 2026), belum ada bukti kode `route.ts` atau `package.json`.
* **`vercel/next.js`** & **`a2ui-project/a2ui`** — Diskusi vendor dan issue SDK (masih pada Zod 3.25).

---

## F. Rekomendasi Akhir (Urut Relevansi Arsitektur Anda)

Diurutkan berdasarkan kedekatan dengan arsitektur **single-family SaaS + SSE + AI agent + RAG + alert hardware**:

1. **Komponen 2 (Drizzle ORM 0.45 + Postgres) & Komponen 4 (`ai-fallback` v3) — `devyanshyadav/librenote-ai`** (https://github.com/devyanshyadav/librenote-ai): Meskipun status tanggal commit dan kode panggilan `createFallback` belum sempat diverifikasi lewat Google Search (`UNVERIFIED`), repo self-hosted Next.js + PostgreSQL + Drizzle `^0.45.2` + `postgres` + OpenRouter + `ai-fallback` v3 + Zod `^4.4.3` ini adalah repo dengan irisan arsitektur paling tinggi dengan stack RAG/SaaS Anda — sangat layak langsung Anda inspeksi file `src/` dan riwayat commit-nya secara manual di GitHub.
2. **Komponen 7 (`grammy` 1.x) & Komponen 10 (Zod v4) — `Vladkarok/email-to-telegram`** (https://github.com/Vladkarok/email-to-telegram): Paling layak dibaca untuk pola backend pengiriman alert/notifikasi via `grammy ^1.45.1` yang dipadukan langsung dengan `drizzle-orm ^0.45.2` dan migrasi skema ke Zod `4.6.6` (terverifikasi aktif Nov–Des 2026).
3. **Komponen 7 (Alternatif AI Agent + `grammy`) — `AtomicBot-ai/atomic-agent`** (https://github.com/AtomicBot-ai/atomic-agent): Layak dibaca khusus untuk pola mengisolasi channel Telegram (`grammy`) di dalam AI agent dan menangani kegagalan polling secara eksplisit.
4. **Komponen 11 (Serwist di Next.js 16) — `skynergroup/skystream`** (https://github.com/skynergroup/skystream): Paling relevan untuk membaca `next.config.mjs` dan service worker Serwist (offline page) yang sudah jalan di Next.js `16.4.3` dengan App Router + Turbopack.
5. **Komponen 9 (MET Norway `locationforecast/2.0/compact`) — `rkarlsba/OpenESPWatch`** (https://github.com/rkarlsba/OpenESPWatch): Karena Anda juga menyentuh alert/hardware, repo ESP32-C6 aktif (Des 2026) ini menarik untuk dicek implementasi C/companion-nya untuk `locationforecast/2.0/compact`, lalu bandingkan kebijakan cache header `Expires`-nya dengan `whispaste/whispaste` (`NETWORK.md`) (keduanya perlu Anda buka langsung kodenya karena snippet belum menampilkan source code).
6. **Komponen 1 (Next.js 16.5 SSE), 3 (`ai@7`), 5 (Phoenix OTel + OpenInference Next.js), 6 (LightRAG TS/Node), dan 8 (`web-push` 4.x Next.js):** Tidak ada rekomendasi repo aplikasi terverifikasi dalam jendela 60 hari terakhir. Untuk Komponen 3, periksa ulang penggunaan `experimental_telemetry` vs `telemetry` + `@ai-sdk/otel` bila Anda mengunci `ai@7`; dan untuk Komponen 5, cek issue kompatibilitas `@opentelemetry/api 1.10` di `Arize-ai/phoenix#17699`.

---

## G. Daftar Lengkap Query Pencarian & Jumlah Hasil

Total **99 query** dijalankan melalui Google Search. Sintaks `created:`/`pushed:` tidak diproses Google Search (0 hasil) — gunakan GitHub Search API untuk itu.

**Komponen 1 — Next.js 16.5 SSE manual**

1. `site:github.com "Last-Event-ID" "text/event-stream" "next" after:2026-10-13` — 4 hasil
2. `site:github.com "Last-Event-ID" "route.ts" "heartbeat" after:2026-10-13` — 0 hasil
3. `site:github.com "next" "16." "Last-Event-ID" "text/event-stream" created:>2026-10-13` — 0 hasil
4. `site:github.com "Last-Event-ID" "text/event-stream" inurl:route.ts` — 0 hasil
5. `site:github.com "text/event-stream" "heartbeat" "ReadableStream" inurl:route.ts` — 2 hasil
6. `site:github.com "Last-Event-ID" "heartbeat" OR "ring buffer" "text/event-stream" after:2026-10-13` — 1 hasil
7. `site:github.com "Last-Event-ID" "ReadableStream" "next" OR "route.ts"` — 1 hasil
8. `site:github.com "next" "16." "text/event-stream" "ReadableStream" after:2026-10-13` — 2 hasil
9. `site:github.com/kirodotdev/KiroCrew "Last-Event-ID" OR "next" OR "package.json"` — 2 hasil

**Komponen 2 — PostgreSQL + Drizzle ORM 0.45 + `postgres` + `drizzle-kit`**

10. `site:github.com "drizzle-orm" "postgres" "drizzle-kit" "next" after:2026-10-13` — 4 hasil
11. `site:github.com "drizzle-orm" "0.45" "postgres" package.json after:2026-10-13` — 0 hasil
12. `site:github.com "drizzle-orm" "postgres" "next" created:>2026-10-13` — 0 hasil
13. `site:github.com "drizzle-orm" "postgres" "drizzle-kit" inurl:package.json "next" after:2026-10-13` — 0 hasil
14. `site:github.com "drizzle-orm" "drizzle-kit" "postgres" "next" "2026" inurl:package.json` — 0 hasil
15. `site:github.com "drizzle-orm/postgres-js" inurl:blob after:2026-10-13` — 0 hasil
16. `site:github.com "drizzle-orm" "drizzle-kit" "postgres" "next" "2026" -drizzle-team` — 2 hasil
17. `site:github.com "\"drizzle-orm\": \"^0.45" OR "\"drizzle-orm\": \"0.45"` — 2 hasil
18. `site:github.com/paperclipai/paperclip "drizzle-orm" OR "drizzle-kit" OR "postgres"` — 1 hasil
19. `site:github.com/paperclipai/paperclip "packages/db/package.json" OR "drizzle-kit"` — 2 hasil
20. `site:github.com "package.json" "\"next\": \"16." "\"drizzle-orm\": \"^0.45" after:2026-10-13` — 0 hasil

**Komponen 3 — Vercel AI SDK v7 (`ai@7`) + `stepCountIs` + Zod + `experimental_telemetry`**

21. `site:github.com "stepCountIs" "stopWhen" "experimental_telemetry" after:2026-10-13` — 0 hasil
22. `site:github.com "stepCountIs" "stopWhen" "zod" "ai" after:2026-10-13` — 2 hasil
23. `site:github.com "stepCountIs" "experimental_telemetry" created:>2026-10-13` — 0 hasil
24. `site:github.com "stopWhen" "stepCountIs" "experimental_telemetry"` — 2 hasil
25. `site:github.com "stepCountIs" "streamText" "zod" inurl:route.ts` — 2 hasil
26. `site:github.com "\"ai\": \"^7." OR "\"ai\": \"7." "next" -vercel` — 2 hasil
27. `site:github.com "ai-sdk" "stepCountIs" "next" after:2026-10-13 -site:github.com/vercel` — 1 hasil
28. `site:github.com "package.json" "\"ai\": \"^7." OR "\"ai\": \"7.0" after:2026-10-13 -site:github.com/vercel` — 3 hasil

**Komponen 4 — `ai-fallback` v3 (serta verifikasi `devyanshyadav/librenote-ai` lintas Komponen 2, 4, 10)**

29. `site:github.com "ai-fallback" after:2026-10-13` — 2 hasil
30. `site:github.com "ai-fallback" "openrouter" OR "google"` — 2 hasil
31. `site:github.com "ai-fallback" created:>2026-10-13` — 0 hasil
32. `site:github.com "ai-fallback" inurl:package.json` — 2 hasil
33. `site:github.com "createFallback" "ai-fallback"` — 2 hasil
34. `site:github.com/devyanshyadav/librenote-ai` — 0 hasil
35. `site:github.com/devyanshyadav/librenote-ai "createFallback" OR "ai-fallback"` — 1 hasil
36. `"devyanshyadav/librenote-ai" github` — 2 hasil
37. `"devyanshyadav/librenote-ai" "2026" OR "commits" OR "drizzle-orm" OR "zod"` — 2 hasil
38. `site:github.com/devyanshyadav/librenote-ai/blob/main/package.json "ai" OR "next" OR "postgres" OR "drizzle-kit"` — 1 hasil
39. `site:github.com/devyanshyadav/librenote-ai/commits` — 0 hasil
40. `"librenote-ai" "devyanshyadav" "2026" OR "October" OR "November" OR "December"` — 3 hasil
41. `site:github.com/devyanshyadav/librenote-ai/blob/main/package.json "\"ai\":" OR "\"next\":" OR "\"drizzle-kit\":"` — 1 hasil
42. `site:github.com/devyanshyadav/librenote-ai "createFallback" OR "openrouter" OR "google" OR "stepCountIs"` — 1 hasil

**Komponen 5 — Arize Phoenix OTel + OpenInference Vercel (`instrumentation.ts`)**

43. `site:github.com "openinference-vercel" "instrumentation" after:2026-10-13` — 1 hasil
44. `site:github.com "@arizeai/phoenix-otel" "@arizeai/openinference-vercel"` — 2 hasil
45. `site:github.com "openinference-vercel" instrumentation.ts pushed:>2026-10-13` — 0 hasil
46. `site:github.com "@arizeai/phoenix-otel" inurl:package.json -arize-ai` — 2 hasil
47. `site:github.com "@arizeai/openinference-vercel" inurl:package.json -arize-ai` — 0 hasil
48. `site:github.com "@arizeai/openinference-vercel" -site:github.com/Arize-ai -site:github.com/arize-ai` — 2 hasil
49. `site:github.com/agrhub/vibe-mongo-admin` — 0 hasil
50. `site:github.com/agrhub/vibe-mongo-admin "phoenix-otel" OR "instrumentation" OR "package.json"` — 1 hasil
51. `site:github.com "OpenInferenceSimpleSpanProcessor" OR "OpenInferenceBatchSpanProcessor" -arize-ai -Arize-ai` — 0 hasil
52. `site:github.com "@arizeai/phoenix-otel" "instrumentation" -site:github.com/Arize-ai -site:github.com/arize-ai` — 3 hasil

**Komponen 6 — LightRAG dari TypeScript/Node**

53. `site:github.com "lightrag" "/login" typescript OR "fetch" after:2026-10-13` — 2 hasil
54. `site:github.com "lightrag" "POST /login" OR "lightrag-hku" typescript` — 1 hasil
55. `site:github.com "lightrag" "login" typescript pushed:>2026-10-13` — 0 hasil
56. `site:github.com "lightrag" "/documents/text" OR "/query" inurl:.ts -HKUDS` — 1 hasil
57. `site:github.com "lightrag" "fetch(" OR "axios" "query" "typescript" -HKUDS` — 1 hasil
58. `site:github.com "lightrag" "9621" "typescript" OR "node" OR "fetch" after:2026-10-13 -site:github.com/HKUDS` — 0 hasil

**Komponen 7 — Telegram Bot API via `grammy` 1.x**

59. `site:github.com "grammy" "bot" "next" after:2026-10-13` — 3 hasil
60. `site:github.com "grammy" "sendMessage" "package.json" after:2026-10-13` — 0 hasil
61. `site:github.com "grammy" "bot" "next.js" created:>2026-10-13` — 0 hasil
62. `site:github.com "\"grammy\":" "next" inurl:package.json -grammyjs` — 0 hasil
63. `site:github.com "grammy" "sendMessage" OR "bot.api.sendMessage" after:2026-10-13 -grammyjs` — 2 hasil
64. `site:github.com "grammy" "bot.api.sendMessage" OR "new Bot(" "telegram" "2026" -grammyjs` — 1 hasil
65. `site:github.com "grammy" "drizzle" OR "next" "package.json" after:2026-10-13 -grammyjs` — 3 hasil
66. `site:github.com/Vladkarok/email-to-telegram "grammy" OR "drizzle" OR "package.json" OR "postgres"` — 1 hasil
67. `site:github.com/Vladkarok/email-to-telegram/blob/main/package.json "postgres" OR "drizzle-kit" OR "zod"` — 0 hasil
68. `site:github.com/Vladkarok/email-to-telegram "sendMessage" OR "drizzle.config" OR "schema"` — 2 hasil
69. `site:github.com/thefalconry/talon "grammy" OR "package.json" OR "sendMessage"` — 1 hasil
70. `site:github.com/AtomicBot-ai/atomic-agent "grammy" OR "package.json" OR "sendMessage"` — 2 hasil

**Komponen 8 — Web Push VAPID (`web-push` 4.x) Next.js + pruning 404/410**

71. `site:github.com "web-push" "setVapidDetails" "next" after:2026-10-13` — 0 hasil
72. `site:github.com "web-push" "410" "sendNotification" after:2026-10-13` — 0 hasil
73. `site:github.com "\"web-push\":" "next" inurl:package.json -web-push-libs` — 2 hasil
74. `site:github.com "setVapidDetails" "sendNotification" "410" -web-push-libs` — 1 hasil
75. `site:github.com "web-push" "VAPID" "next" after:2026-10-13 -web-push-libs` — 1 hasil
76. `site:github.com "web-push" "setVapidDetails" "route.ts" OR "app/api" -web-push-libs` — 1 hasil
77. `site:github.com "web-push" "410" OR "404" "next" after:2026-10-13 -web-push-libs` — 3 hasil
78. `site:github.com/maca134/asku "web-push" OR "package.json" OR "410" OR "2026"` — 1 hasil
79. `site:github.com/maca134/asku/blob/main/package.json OR site:github.com/maca134/asku/blob/main/api/push.ts` — 0 hasil
80. `site:github.com "package.json" "\"next\": \"16." "\"web-push\":" after:2026-10-13` — 0 hasil

**Komponen 9 — MET Norway `api.met.no` `locationforecast/2.0/compact`**

81. `site:github.com "api.met.no" "locationforecast/2.0/compact" after:2026-10-13` — 0 hasil
82. `site:github.com "api.met.no" "locationforecast/2.0/compact" "Expires" OR "User-Agent"` — 3 hasil
83. `site:github.com/rkarlsba/OpenESPWatch "api.met.no" OR "locationforecast" OR "Expires"` — 0 hasil
84. `site:github.com/whispaste/whispaste "api.met.no" OR "locationforecast" OR "Expires"` — 0 hasil
85. `site:github.com/aki1770-del/SNGNav "locationforecast" OR "Expires" OR "User-Agent"` — 0 hasil
86. `"rkarlsba/OpenESPWatch" OR "whispaste/whispaste" "2026" OR "commits" OR "Expires"` — 1 hasil
87. `"aki1770-del/SNGNav" "2026" OR "Expires" OR "locationforecast"` — 2 hasil
88. `site:github.com/rkarlsba/OpenESPWatch/blob/main "locationforecast" OR "api.met.no"` — 0 hasil
89. `site:github.com/whispaste/whispaste/blob/main "locationforecast" OR "api.met.no" OR "Expires"` — 0 hasil
90. `site:github.com/rkarlsba/OpenESPWatch "weather" OR "api.met.no" OR "Expires"` — 0 hasil

**Komponen 10 — Zod v4 Route Handler**

91. `site:github.com "zod" "\"^4." "route.ts" OR "next" after:2026-10-13` — 2 hasil
92. `site:github.com "\"zod\": \"^4." "next" "route.ts" OR "safeParse" after:2026-10-13` — 0 hasil
93. `site:github.com "package.json" "\"next\": \"16." "\"zod\": \"^4." after:2026-10-13` — 2 hasil

**Komponen 11 — Serwist 9 / next-pwa di Next.js 16**

94. `site:github.com "serwist" "next" "16" after:2026-10-13` — 2 hasil
95. `site:github.com/skynergroup/skystream "serwist" OR "package.json" OR "next.config"` — 1 hasil
96. `site:github.com/hotier/MediaGet "serwist" OR "package.json" OR "next"` — 2 hasil
97. `"hotier/MediaGet" "2026" OR "serwist" OR "commits"` — 1 hasil
98. `site:github.com/skynergroup/skystream/blob/main/package.json OR site:github.com/skynergroup/skystream/commits` — 0 hasil
99. `site:github.com/hotier/MediaGet/blob/main/package.json OR site:github.com/hotier/mediaGet/commits` — 0 hasil
