# google-gemini-starter-applets

**Niche:** Kumpulan **applet mini mandiri** yang mendemonstrasikan satu kemampuan Gemini per folder: `spatial` (deteksi objek 2D/3D dan pointing pada gambar via React + Jotai), `video` (upload video ke File API lalu tanya jawab), `maps` (function calling yang merender Google Maps embed). Targetnya developer yang ingin melihat "satu fitur, satu app kecil". Posisi: **contoh aplikasi**, tiap folder bisa berdiri sendiri, tanpa paket bersama.

**Stack:** tiap applet beda: `spatial` = React + TypeScript + Jotai + Vite · `video` = React + Express (`upload.mjs`, `index.mjs`) + `@google/generative-ai` · `maps` = HTML/JS murni + Lit + SDK via `esm.run`. Tidak ada monorepo tool; dependensi diulang per folder.

**Entry point:** per applet, bukan repo: `spatial/src/App.tsx` (merender `Prompt`) · `video/server/index.mjs` (memanggil `uploadVideo`/`promptVideo`) · `maps/script.js:23` (`new GoogleGenerativeAI` + chat).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `ImageSrcAtom`, `BoundingBoxes2DAtom`, `BoundingBoxes3DAtom`, `PointsAtom` | spatial/src/atoms.tsx:26-57 | seluruh state applet di Jotai, termasuk `atomWithStorage` |
| `Prompt` | spatial/src/Prompt.tsx:39 | UI prompt + mode deteksi |
| `Content` | spatial/src/Content.tsx:248 (`setHoveredBox`) | render gambar + overlay box, hover → tooltip |
| `uploadVideo` | video/server/upload.mjs:22-33 | `fileManager.uploadFile` |
| `checkProgress` | video/server/upload.mjs:35-43 | polling `getFile(fileId)` sampai file aktif |
| `promptVideo` | video/server/upload.mjs:45-58 | `fileData: {mimeType, fileUri}` + prompt → `generateContent` |
| `declarations` / `embed` | maps/function-declarations.js:43-64 | deklarasi tool + render `<iframe>` Maps embed dari argumen LLM |
| `chat` | maps/script.js:34-60 | `tools:[{functionDeclarations}]` → `response.functionCalls()[0]` → callback |

**Alur kerja singkat (pola yang berulang di ketiga applet):**
1. User memberi input media/teks (gambar di `spatial/src/atoms.tsx:26`, file video di `video/src/App.jsx:92`).
2. Media berat dikirim ke server kecil (`video/server/index.mjs`) atau langsung ke SDK di browser (`maps/script.js:18,23`).
3. File API dipakai untuk video: `uploadFile` → `getFile` polling → baru prompt (video/server/upload.mjs:22-43).
4. Prompt membawa `fileData.uri` atau `tools` (video/server/upload.mjs:47-56; maps/script.js:50).
5. Hasil dipetakan ke **state UI**, bukan teks bebas: bounding box masuk atom (spatial/src/atoms.tsx:30-51), function call dirender jadi peta (maps/script.js:53-57).

**Yang menarik / gotcha:**
- Tiga applet memakai **tiga cara autentikasi berbeda**: key dari `process.env.VITE_GEMINI_API_KEY` di server video (video/server/upload.mjs:18), `your_key_here` hardcoded di maps (maps/function-declarations.js:46, maps/script.js:23). Yang kedua hanya aman karena API key Maps dibatasi referrer — ada peringatan eksplisit di komentar (maps/function-declarations.js:45).
- `maps` memakai `temperature = 2` "for answer variety" (maps/script.js:36) dan hanya mengambil `functionCalls()[0]` — satu tool call per giliran, tidak ada penanganan multi-call.
- `spatial` memakai `atomWithStorage` sehingga state (termasuk prompt) bertahan antar reload (spatial/src/atoms.tsx:16) — nyaman untuk demo, tapi bikin bug "kenapa gambar lama muncul" saat dikembangkan.
- Tidak ada test sama sekali di ketiga applet; kode di-copy antar folder, jadi perbaikan harus dilakukan berulang.

**Relevansi untuk Family Travel Co-Pilot:** tiru applet `maps` sebagai pola **function calling → render komponen** (mis. `show_route(from,to)` → peta), dan pola `uploadFile`+polling untuk video perjalanan. Abaikan duplikasi tooling-nya.
