# huggingface-transformers.js-examples

**Niche:** Galeri contoh resmi **Transformers.js v3 (onnxruntime-web)**: menjalankan model Hugging Face langsung di browser/Node/Deno — Whisper realtime, LLM kecil di WebGPU, image generation (Janus), semantic image/audio search, Florence-2, translator, TTS. Targetnya developer yang ingin melihat "model apa, kuantisasi apa, Web Worker seperti apa". Posisi: **kumpulan contoh per task**, bukan library; nilainya di pola berulang, bukan API baru.

**Stack:** JavaScript/TypeScript + `@huggingface/transformers` (backend `webgpu`/`wasm`, dtype `fp32`/`fp16`/`q4`) · Node CJS, Bun, Deno, Next.js App Router, dan banyak app Vite+React · Web Worker untuk semua inferensi.

**Entry point:** per contoh: `node-cjs/index.js:3` (`main` paling ringkas, 7 baris) · `next-server/app/api/classify/route.js:11` (`GET` route handler) · `*/src/worker.js` + `*/src/App.jsx` untuk app web.

**Pola berulang (bukan daftar contoh):**
| Pola | Lokasi | Inti |
|---|---|---|
| `pipeline()` sekali, module-scope | node-cjs/index.js:4; next-server/app/api/classify/route.js:6-9 | `await pipeline("text-classification", modelId)` disimpan di `globalThis.classifier ??=` supaya tidak reload saat dev |
| Singleton pipeline di worker | realtime-whisper-webgpu/src/worker.js:14-41 | class dengan `static model_id/tokenizer/processor/model` + `??=` di `getInstance` |
| dtype per submodel | realtime-whisper-webgpu/src/worker.js:28-38 | `{encoder_model:"fp32", decoder_model_merged:"q4"}`, komentar menandai `fp16` rusak |
| Streaming token ke main thread | realtime-whisper-webgpu/src/worker.js:45-101 | `TextStreamer` + `callback_function` → `postMessage({status:"update", output, tps})` |
| Embedding + cosine similarity manual | semantic-image-search-web/src/worker.js:47; semantic-audio-search/worker.js:40 | `cosineSimilarity` ditulis sendiri, tidak pakai library vektor |
| Progress komponen identik per app | `Progress.jsx` di react-translator, speecht5-web, phi-3.5-webgpu, qwen3-webgpu, realtime-whisper-webgpu | UI loader di-copy antar folder |

**Alur kerja singkat (pola app web):**
1. `App.jsx` membuat Web Worker dan mengirim pesan `load` saat mount.
2. Worker memanggil `getInstance()` yang memuat tokenizer+processor+model sekali (realtime-whisper-webgpu/src/worker.js:20-41).
3. Worker mengirim `{status:"progress"}` selama unduh bobot → komponen `Progress.jsx` menampilkan persen.
4. Input user (audio/gambar/teks) dikirim ke worker; worker memanggil `model.generate`/`pipeline` dengan `TextStreamer` (realtime-whisper-webgpu/src/worker.js:75-89).
5. Tiap token dikirim balik (`status:"update"`), lalu `{status:"complete", output}` (realtime-whisper-webgpu/src/worker.js:96-100).
6. Untuk search: embedding disimpan, query di-embed, `cosineSimilarity` mengurutkan hasil (semantic-image-search-web/src/worker.js:47).

**Yang menarik / gotcha:**
- Semua inferensi sengaja di **Web Worker** agar UI tidak freeze; protokol pesannya konsisten (`load`/`progress`/`start`/`update`/`complete`). Ini pola yang bisa dipakai ulang apa adanya.
- Ada guard `if (processing) return;` sebelum inferensi (realtime-whisper-webgpu/src/worker.js:44-47) — mencegah dua permintaan menimpa state model yang sama.
- Pilihan dtype adalah pengetahuan mahal yang didokumentasikan sebagai komentar: `fp16` "is broken" untuk decoder Whisper, jadi dipakai `q4` (realtime-whisper-webgpu/src/worker.js:31-33).
- Duplikasi masif antar folder: `Progress.jsx`, `worker.js`, `utils.js` hampir identik di 5+ app. Nol test di seluruh contoh — wajar untuk galeri, tapi berarti tidak ada jaring pengaman saat API `transformers` berubah.

**Relevansi untuk Family Travel Co-Pilot:** tiru pola **worker singleton + `progress_callback` + streaming `TextStreamer`** bila nanti ada fitur on-device (mis. transkrip voice note perjalanan atau pencarian foto via embedding). Model besar tetap di server.
