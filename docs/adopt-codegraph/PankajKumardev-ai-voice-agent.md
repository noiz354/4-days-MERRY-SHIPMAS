# PankajKumardev-ai-voice-agent

**Niche:** Demo voice assistant dua-arah (speech-to-speech) yang menempelkan tiga layanan managed: STT Whisper via Groq, LLM chat via Groq, dan TTS Microsoft Edge. Targetnya developer yang ingin contoh alur "mic → transkrip → jawaban pendek → suara" dengan latensi rendah dan dukungan multi-bahasa (Hindi, Inggris, Spanyol, Prancis, Jepang, dst). Bentuknya aplikasi contoh, bukan library.

**Stack:** TypeScript; backend Express + `ws` (WebSocket port 3002), `groq-sdk`, `dotenv`; frontend Next.js/React (TSX) dengan MediaRecorder + queued `Audio` playback.

**Entry point:** `backend/src/index.ts:8-21` → Express app + health check di `/health`, WebSocket server 3002; `frontend/components/VoiceChat.tsx:23` → komponen klien utama.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `voiceAgent` (singleton) | `backend/src/voiceAgent.ts:164` | Orkestrator STT→LLM→TTS, satu instance global |
| `VoiceAgent.processAudio` | `backend/src/voiceAgent.ts:27` | Decode base64 audio, deteksi bahasa dari nama voice |
| `VoiceAgent.generateSpeech` | `backend/src/voiceAgent.ts:142` | Delegasi ke `EdgeTTS` |
| `GroqSTT.transcribe` | `backend/src/services/groqSTT.ts:10` | Whisper `whisper-large-v3`, `temperature: 0` + prompt per bahasa |
| `GroqLLM.generateResponse` | `backend/src/services/groqLLM.ts:14` | Riwayat percakapan + system prompt per bahasa |
| `EdgeTTS` | `backend/src/services/edgeTTS.ts:3-4` | Pembungkus TTS (isi file tidak ikut ter-truncate; paket persis belum terverifikasi) |
| `VoiceChat` | `frontend/components/VoiceChat.tsx:23` | State mesin, WS client, `initializeWebSocket:112`, `requestTTS:158`, `processAudioQueue:171`, `monitorAudioLevel:352` |

**Alur kerja singkat:**
1. Frontend `startContinuousListening` merekam mic (MediaRecorder) dan memantau level via `monitorAudioLevel` (`VoiceChat.tsx:352`).
2. Klien kirim JSON `{type:'audio', audio:<base64>, voice}` lewat WS (`VoiceChat.tsx:112`).
3. `index.ts:37-39` memanggil `voiceAgent.processAudio`.
4. `processAudio` men-decode base64 → `GroqSTT.transcribe` → `GroqLLM.generateResponse`.
5. Jawaban diubah ke audio lewat `voiceAgent.generateSpeech` lalu dikirim balik sebagai `{type:'response', text, audio}` (`index.ts:44-58`).
6. Klien menaruh audio di `audioQueueRef` dan memutarnya berurutan.

**Yang menarik / gotcha:**
- Bahasa tidak dideteksi dari audio, tapi **di-parse dari prefix nama voice** (`hi-`, `en-IN`, …) di `voiceAgent.ts:47-77` — pilihan suara menentukan prompt STT *dan* bahasa jawaban. Coupling tersembunyi UI↔prompt.
- Riwayat percakapan hidup di dua tempat: `VoiceAgent.conversationHistory` (`voiceAgent.ts:9`) dan `GroqLLM.conversationHistory` (`groqLLM.ts:5`); hanya yang kedua benar-benar dipakai, yang pertama mati.
- Tidak ada test sama sekali ("no tests found within 3 caller hops" untuk semua simbol inti), tidak ada auth/rate limit di WS — siapapun yang bisa konek port 3002 memakai kuota Groq.
- Fallback degradasi rapi: kalau TTS gagal kirim teks saja (`index.ts:59-66`); kalau buffer kosong, jangan jawab (`voiceAgent.ts:38-41`).

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola **degradasi teks-saja** dan pemisahan service STT/LLM/TTS yang mudah diganti provider. Abaikan arsitektur global singleton tanpa test dan server WS tanpa auth. Prompt-per-bahasa di `groqLLM.ts:36-53` bagus sebagai referensi gaya, bukan untuk disalin.
