# bentwnghk-speakAI

**Niche:** Aplikasi web latihan berbicara bahasa (speaking practice) dengan penilaian otomatis: user merekam/mengetik kalimat, mendapat **skor pronunciation** dan feedback AI, riwayat assessment, plus sistem kredit berbayar. Targetnya pembelajar bahasa Mandarin/Inggris yang ingin latihan mandiri tanpa tutor. Ini produk SaaS lengkap (auth, dashboard, admin, billing kredit), bukan library.

**Stack:** TypeScript, Next.js App Router (`src/app/api/**/route.ts`), Drizzle ORM + Postgres (`src/lib/db/schema.ts:13`, `eq` dari `drizzle-orm` di `src/app/api/user/settings/route.ts:5`), `zod` untuk validasi (`route.ts:8-11`), auth internal (`@/lib/auth`, `src/app/api/user/settings/route.ts:2`), Azure Speech TTS multi-key (`src/lib/tts.ts:36-74`). Tanpa test ("no tests found within 3 caller hops" di semua simbol inti).

**Entry point:** `src/app/api/speech/token/route.ts:9` → isu token Azure Speech ke klien; `src/app/(dashboard)/page.tsx` → dashboard utama; `src/components/landing/landing-page.tsx:340` → landing publik.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `loadAzureEndpoints` | `src/lib/tts.ts:36-54` | Pindai `AZURE_SPEECH_KEY_1..20` + region, fallback ke nama tanpa nomor |
| `pickNextEndpoint` | `src/lib/tts.ts:63-74` | Round-robin pool key (anti rate-limit), kursor module-level `rrCursor:61` |
| `estimateTtsCost` | `src/lib/tts.ts:85` | Estimasi biaya USD dari jumlah karakter, harga per 1M char `:77-83` |
| `loadAzureEndpoints`/`pickNextEndpoint` (varian) | `src/lib/word-tts.ts:10,28` | Pool terpisah untuk TTS per-kata |
| `PronunciationScores` | `src/types/assessment.ts:38` | Tipe skor (9 pemakai) |
| `ScoreOverview` / `ScoreBar` | `src/components/assessment/score-overview.tsx:141,52` | Visualisasi skor per dimensi |
| `FeedbackCard` | `src/components/assessment/feedback-card.tsx:27` | Minta & tampilkan feedback AI, update biaya kredit |
| `settingsSchema` | `src/app/api/user/settings/route.ts:8-11` | Validasi settings (theme, `locale: en|zh-TW`) |
| `useUserSettings` | `src/hooks/use-settings.tsx:148` | Hook settings global (38 pemakai) |

**Alur kerja singkat:**
1. User login (`src/app/(auth)/login/page.tsx:6`) lalu masuk dashboard.
2. Klien minta token TTS → `src/app/api/speech/token/route.ts:9` memilih endpoint dari pool (`tts.ts:63`).
3. Latihan: audio/teks dikirim, dinilai → `PronunciationScores` (`types/assessment.ts:38`).
4. `FeedbackCard` memanggil feedback AI, memperbarui pemakaian kredit lewat `onCostUpdate` (`feedback-card.tsx:22`).
5. `ScoreOverview`/`ScoreBar` menampilkan hasil; riwayat di `assessment-history.tsx`.
6. Admin melihat agregat: `src/app/api/admin/assessments/route.ts`, `.../generations/route.ts`, `.../purchases/route.ts`, `.../sign-ins/route.ts`.

**Yang menarik / gotcha:**
- Desain anti-rate-limit yang rapi: 20 key Azure di-round-robin per proses (`tts.ts:39-44,63-74`). Tapi pool dibuat **sekali saat module load** (`tts.ts:32-33`) — key yang dirotasi tanpa restart tidak terbaca, dan di serverless kursor tidak konsisten antar instance.
- Biaya dihitung di dalam TTS layer (`estimateTtsCost`) sehingga billing kredit bergantung pada estimasi karakter, bukan usage nyata dari Azure.
- Dua modul TTS (`tts.ts` dan `word-tts.ts`) menduplikasi logika pool — sudah divergen (baris berbeda), calon bug saat satu diperbaiki.
- `settingsSchema` hanya mengizinkan `locale: "en" | "zh-TW"` (`route.ts:10`) padahal landing punya `detectBrowserLocale` — dua sumber kebenaran lokalisasi.
- Tidak ada test untuk alur uang/kredit (`purchases`, `credits`) — risiko tertinggi justru paling tidak teruji.

**Relevansi untuk Family Travel Co-Pilot:** Tiru **round-robin pool API key** (`src/lib/tts.ts:36-74`) kalau Co-Pilot memanggil provider berbayar (LLM/maps/TTS) dengan banyak key, dan pola `estimateCost` untuk kuota per user. Abaikan domain latihan bahasa & skema admin-nya.
