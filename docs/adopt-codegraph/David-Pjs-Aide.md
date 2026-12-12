# David-Pjs-Aide

**Niche:** "Aide" adalah asisten suara (voice-first) untuk pasar kerja informal: pencari kerja bicara untuk mencari lowongan, mengikuti asesmen lisan, dan **menerima/menarik uang**; pemberi kerja memposting gig. Agen LLM tidak memutuskan fakta finansial — setiap angka uang berasal dari panggilan server nyata dan model hanya menarasikannya (`lib/agent/tools.ts:8-10`). Target: pekerja informal (konteks Nigeria, terlihat dari Monnify + wallet). Ini aplikasi produk penuh: Next.js + Convex + pembayaran + TTS.

**Stack:** TypeScript + Next.js App Router (`app/**`), Vercel AI SDK (`tool()` dengan Zod), Convex sebagai backend/realtime DB (`convex/**`, 29 mutation), Monnify untuk payout (`lib/monnify.ts:45`), worker TTS Python (`scripts/tts_worker.py:28`) dipanggil dari `app/api/tts/route.ts:33`.

**Entry point:** `app/api/agent/route.ts` (memanggil `makeTools`, `lib/agent/tools.ts:11`) → endpoint agen; UI utama `app/aide/index.tsx` → `streamAgentReply` (`app/aide/agent-stream.ts:67`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `makeTools` | `lib/agent/tools.ts:11` | 40+ tool agen: `open_page`, `filter_jobs`, lamaran, pembayaran |
| `open_page` | `lib/agent/tools.ts:13` | Navigasi UI oleh model (enum halaman/section) |
| `streamAgentReply` | `app/aide/agent-stream.ts:67` | Streaming balasan agen ke UI |
| `voice-engine` (`enableSpeechOnly`, `stopAllSpeech`) | `app/aide/voice-engine.ts:300` / `:855` | Barge-in/stop TTS, mode suara saja |
| `armWithdrawal` | `lib/store/payments.ts:316` | "Arm" penarikan sebelum konfirmasi (guard dua langkah) |
| `confirmWithdrawal` | `lib/payments.ts:26` | Eksekusi penarikan; dipanggil route & tool agen |
| `registerPayout` | `lib/payments.ts:10` | Daftar akun payout pekerja |
| `call` (Monnify) | `lib/monnify.ts:45` | Client API pembayaran |
| `actionableConvexError` | `lib/convex-server.ts:19` | Ubah error Convex jadi pesan yang bisa ditindak |

**Alur kerja singkat:**
1. User bicara di `app/aide/index.tsx`; audio → transkrip → `POST /api/agent` (`route.ts`).
2. `makeTools(account)` (`tools.ts:11`) membangun tool sesuai peran (worker vs employer) dan memanggil LLM dengan tool tersebut.
3. Tool menyentuh backend nyata: Convex mutation (`convex/applications.ts`, `wallets.ts`, `jobs.ts`) atau `lib/payments.ts`.
4. Uang: `armWithdrawal` (`:316`) mengunci niat → `confirmWithdrawal` (`:26`) mengeksekusi lewat Monnify (`monnify.ts:45`).
5. Balasan di-stream (`agent-stream.ts:67`) dan dibacakan lewat `app/api/tts/route.ts:21` (`VOICE`, `WORKER_SCRIPT:33`) yang menjalankan worker Python.

**Yang menarik / gotcha:**
- **Prinsip arsitektur eksplisit**: komentar di `lib/agent/tools.ts:8-10` — "the model never decides financial truth, it only narrates what a tool returns". Pola wajib untuk agen yang menyentuh uang.
- Konfirmasi penarikan dua fase (`arm` → `confirm`, `store/payments.ts:316` + `lib/payments.ts:26`) mencegah agen "kepeleset" mentransfer; ada test khusus `tests/money/withdrawal-guards.test.ts`.
- TTS dijalankan sebagai proses Python terpisah (`scripts/tts_worker.py:28`) — kemungkinan untuk model lokal/offline, bukan API cloud.
- Test hanya menyentuh tool & guard uang (`tests/agent/tools.test.ts`, `tests/money/withdrawal-guards.test.ts`); voice engine di `app/aide/voice-engine.ts` (855+ baris) tidak punya test.

**Relevansi untuk Family Travel Co-Pilot:** Tiru dua hal: (1) pembagian "model menarasikan, server menentukan fakta" untuk harga/booking, (2) guard dua langkah sebelum aksi tak-reversibel (bayar/ubah itinerary). Abaikan TTS worker-nya.
