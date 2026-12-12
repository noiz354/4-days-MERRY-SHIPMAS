# lobehub-lobe-tts

**Niche:** Kumpulan **React hooks + core client untuk text-to-speech** (dan sedikit speech-to-text) dengan provider yang bisa ditukar: OpenAI TTS, Microsoft Edge "read aloud", dan Microsoft/Azure Speech. Teks panjang dipecah per kalimat, di-fetch berurutan lewat SWR, lalu diputar sebagai stream. Target: aplikasi chat/LLM yang butuh suara (LobeChat adalah konsumen utama), bukan aplikasi mandiri.

**Stack:** TypeScript, React hooks, `swr` (fetch/cache per segmen), Web Audio (`useStreamAudioPlayer`), `markdown-to-txt`, `query-string`, `uuid`; server helper di `src/server`, contoh API route di `api/`.

**Entry point:** `src/react/index.ts` → `useTTS`, `useOpenAITTS`, `useEdgeSpeech`, `useMicrosoftSpeech`, `useOpenAISTT`; hook dasar `src/react/useTTS/index.ts:25`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `useTTS` | `src/react/useTTS/index.ts:25-58` | Orkestrator: state segmen, index, SWR fetch, start/stop/reset |
| `TTSResponse`/`TTSOptions` | `src/react/useTTS/index.ts:8-23` | Kontrak `audio`, `isLoading`, `start/stop`, callback finish/start/stop |
| `splitTextIntoSegments` | `src/core/utils/splitTextIntoSegments.ts:27-49` | Pecah teks ≤ `chunkSize` (default 100) per kalimat |
| `toHalfWidthAndCleanSpace` | `src/core/utils/splitTextIntoSegments.ts:3-25` | Markdown→txt + normalisasi CJK ke ASCII |
| `useOpenAITTS` | `src/react/useOpenAITTS/index.ts:10-36` | Bungkus `OpenAITTS.create` → `arrayBuffer()` per segmen |
| `OpenAITTS` / `OpenAITTSPayload` | `src/core/OpenAITTS/index.ts:10,27,34` | Client OpenAI + tipe payload/API |
| `MicrosoftSpeechTTS` | `src/core/MicrosoftSpeechTTS/index.ts:17` | Client Azure Speech |
| `createEdgeSpeech` | `src/core/EdgeSpeechTTS/createEdgeSpeech.ts:1-12,69` | WebSocket Edge read-aloud, SSML (`genSSML`) + header parsing |
| `useStreamAudioPlayer` | `src/react/hooks/useStreamAudioPlayer.ts:6,15` | Pemutar audio untuk buffer berurutan |
| `useAudioPlayer` | `src/react/hooks/useAudioPlayer.ts:7,20` | Player dasar; satu-satunya yang punya test (`__tests__/useAudioPlayer.test.ts`) |

**Alur kerja singkat:**
1. Consumer memilih hook provider, mis. `useOpenAITTS(text, { options: { voice } })` (`useOpenAITTS/index.ts:10`).
2. `useTTS` memecah teks (`splitTextIntoSegments`, `useTTS/index.ts:4`) dan menyimpan array segmen.
3. `start()` menyalakan `shouldFetch`; SWR memakai key `[key, segmen[index]]` (`:50-52`).
4. `fetchTTS` memanggil provider → `ArrayBuffer`; setelah sukses index naik dan segmen berikut di-fetch.
5. Buffer dimuat ke `useStreamAudioPlayer` (`:35`), diputar berurutan; `stop()` mereset semuanya (`:45-48`).
6. Error → `onError` + `console.error` + reset (`:54-58`).

**Yang menarik / gotcha:**
- Desain "satu segmen satu request" menghemat latensi awal tetapi menggandakan biaya API dan rawan jeda antar-segmen; tidak ada prefetch paralel.
- `splitTextIntoSegments` memaksa teks CJK ke half-width dan memecah per `!.?` — bahasa tanpa spasi/kalimat jelas bisa terpotong aneh.
- Edge provider (`createEdgeSpeech.ts`) memakai protokol WebSocket tidak resmi "read aloud" + SSML; rapuh terhadap perubahan Microsoft.
- Repo ini juga mengekspos **STT** (`useOpenAISTT*`: recorder, auto-stop, interactive), jadi cakupannya lebih luas dari namanya.
- Test minim: hanya `useAudioPlayer`; `useTTS` (inti orkestrasi) dan ketiga provider tanpa test.

**Relevansi untuk Family Travel Co-Pilot:** Adopsi `splitTextIntoSegments` + pola SWR-per-segmen untuk narasi audio itinerary/guide, dan `useStreamAudioPlayer` untuk playback. Pilih satu provider (OpenAI) — jangan bawa Edge/Microsoft sekaligus. Risiko utama: biaya per segmen dan kualitas pemotongan kalimat multibahasa.
