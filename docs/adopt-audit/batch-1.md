# Batch 1 — WebAR & Vision Spatial

Audit kode-only atas `adopt/*` untuk target: Next.js App Router + PostgreSQL/pgvector +
`drizzle-orm` + Vercel AI SDK + Arize Phoenix + Telegram Bot.
Sumber klaim yang diuji: `docs/open-source-adoption-research.md#L200` dan
`docs/adopt-cross-check.md#L30`, `#L40`, `#L41`, `#L43`, `#L12`.
Tidak ada repo di batch ini yang punya `.codegraph/`; pembacaan memakai `rg` + baca utuh.

## google-gemini-starter-applets

**License:** `LICENSE` — Apache License 2.0 (`adopt/google-gemini-starter-applets/LICENSE#L1-L2`).
Dikonfirmasi per-paket: `"license": "Apache-2.0"` (`adopt/google-gemini-starter-applets/spatial/package.json#L3`,
`adopt/google-gemini-starter-applets/video/package.json#L3`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| paket `spatial` | `spatial-applet`, private, `"type": "module"` | `adopt/google-gemini-starter-applets/spatial/package.json#L2-L5` |
| SDK Gemini | `@google/generative-ai": "^0.21.0"` (SDK lama, **bukan** `@google/genai`) | `adopt/google-gemini-starter-applets/spatial/package.json#L13` |
| deps UI | `react ^18.3.1`, `jotai ^2.10.0`, `perfect-freehand ^1.2.2`, `react-resize-detector ^11.0.1` | `adopt/google-gemini-starter-applets/spatial/package.json#L13-L19` |
| devDeps | `vite ^5.4.8`, `typescript ^5.5.3`, `tailwindcss ^3.4.13`, `@vitejs/plugin-react ^4.3.2` | `adopt/google-gemini-starter-applets/spatial/package.json#L20-L33` |
| scripts `spatial` | `"dev": "vite --port 8000"`, `"build": "vite build"`, `"lint": "eslint ."` | `adopt/google-gemini-starter-applets/spatial/package.json#L7-L11` |
| runtime `spatial` | Vite SPA statis; `base: './'` | `adopt/google-gemini-starter-applets/spatial/vite.config.ts#L17-L21` |
| deploy `spatial` | App Engine `runtime: python39`, `service: bb-applet`, serve `dist/` statis | `adopt/google-gemini-starter-applets/spatial/app.yaml#L15-L26` |
| paket `video` | `video-applet`; `express ^4.21.2`, `multer ^1.4.5-lts.1`, `vite-express ^0.20.0` | `adopt/google-gemini-starter-applets/video/package.json#L12-L36` |
| scripts `video` | `"dev": "node --env-file=.env server/index.mjs"`, `"build": "vite build"`, `"lint": "eslint ."` | `adopt/google-gemini-starter-applets/video/package.json#L7-L11` |
| port `video` | 8080 bila `NODE_ENV=production`, selain itu 8000 | `adopt/google-gemini-starter-applets/video/server/index.mjs#L57-L59` |
| paket `maps` | tidak ada `package.json`; modul ESM langsung dari CDN | `adopt/google-gemini-starter-applets/maps/script.js#L18-L21` |
| model | `models/gemini-2.0-flash-exp`, `models/gemini-1.5-flash` | `adopt/google-gemini-starter-applets/spatial/src/consts.tsx#L24-L27` |
| API versi | `{apiVersion: 'v1beta'}` di call `generateContent` | `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L126-L129` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `spatial/src/Prompt.tsx` | 311 | inti: prompt `box_2d`/`box_3d`/`point` + parsing + panggilan model |
| `spatial/src/Content.tsx` | 483 | render bbox 2D/3D/point, proyeksi kamera 3D, FOV |
| `spatial/src/consts.tsx` | 83 | `modelOptions`, `defaultPromptParts`, `safetySettings` |
| `spatial/src/atoms.tsx` | 87 | state jotai |
| `spatial/src/App.tsx` | 68 | komposisi UI |
| `spatial/src/main.tsx` | 25 | entry |
| `spatial/src/Types.tsx` | 33 | `BoundingBox2DType`, `BoundingBox3DType` |
| `spatial/src/hooks.tsx` | 38 | `useResetState` |
| `spatial/src/utils.tsx` | 40 | `getSvgPathFromStroke`, `loadImage` |
| `spatial/src/TopBar.tsx` | 86 | selector model + reset |
| `spatial/src/SideControls.tsx` | 72 | upload gambar; div `hidden` |
| `spatial/src/ScreenshareButton.tsx` | 39 | `getDisplayMedia` |
| `spatial/src/DetectTypeSelector.tsx` | 52 | 3 mode deteksi |
| `spatial/src/ExampleImages.tsx` | 45 | 9 contoh gambar |
| `spatial/src/ExtraModeControls.tsx` | 117 | slider FOV + peringatan kapabilitas |
| `spatial/src/Palette.tsx` | 54 | warna coretan |
| `spatial/src/index.css` | 50 | styling |
| `spatial/src/styles.css` | 118 | styling |
| `spatial/package.json` | 36 | — |
| `spatial/tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | 7 / 24 / 22 | `strict: true`, `noUnusedLocals` |
| `spatial/vite.config.ts` / `eslint.config.js` / `postcss.config.js` / `tailwind.config.js` | 22 / 42 / 20 / 26 | build+lint |
| `spatial/index.html` | 12 | root `#root` |
| `spatial/.env` | 1 | `VITE_GEMINI_API_KEY=your_key_here` |
| `spatial/app.yaml` | 26 | deploy statis |
| `maps/script.js` | 100 | function calling `recommend_place` |
| `maps/function-declarations.js` | 64 | deklarasi fungsi + embed Maps |
| `maps/presets.js` | 31 | 6 preset pertanyaan |
| `maps/index.html` | 12 | — |
| `video/src/App.jsx` | 340 | mode video + function calling |
| `video/src/api.js` | 34 | `generateContent` dari browser |
| `video/src/functions.js` | 105 | 3 function declaration |
| `video/src/modes.js` | 73 | 7 mode pemahaman video |
| `video/src/VideoPlayer.jsx` | 189 | player + timecode |
| `video/src/Chart.jsx` | 118 | chart d3 |
| `video/src/utils.js` | 21 | `timeToSecs` |
| `video/src/main.jsx` | 19 | entry |
| `video/server/index.mjs` / `upload.mjs` | 59 / 67 | Express + File API |
| `video/package.json` / `.env` / `index.html` | 37 / 1 / 18 | — |

Tidak dibaca: `*.css`/`*.sass` turunan (bukan logika), `package-lock.json` (4413 baris, hanya
lockfile), `public/*.jpg` (aset gambar), `README.md`/`CONTRIBUTING.md` (dilarang sebagai bukti).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. `main.tsx` me-mount `<App/>` ke `#root` (`adopt/google-gemini-starter-applets/spatial/src/main.tsx#L15-L23`).
2. `App` menyusun `TopBar` → `Content` → `ExtraModeControls`, lalu
   `ExampleImages`+`SideControls`+`DetectTypeSelector`+`Prompt`
   (`adopt/google-gemini-starter-applets/spatial/src/App.tsx#L47-L68`).
3. Mode deteksi dipilih dari 3 opsi tetap (`adopt/google-gemini-starter-applets/spatial/src/DetectTypeSelector.tsx#L24`):
   `"2D bounding boxes"`, `"Points"`, `"3D bounding boxes"` (`adopt/google-gemini-starter-applets/spatial/src/Types.tsx#L15`).
4. `Prompt.handleSend()` membuat kanvas salinan, mengecilkan gambar/video ke `maxSize = 640`,
   lalu `copyCanvas.toDataURL("image/png")`
   (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L69-L99`).
5. Panggilan jaringan: `client.getGenerativeModel({model: modelSelected}, {apiVersion:'v1beta'})`
   → `.generateContent({contents:[{role:"user",parts:[{text},{inlineData:{data,mimeType}}]}], generationConfig:{temperature}})`
   (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L125-L144`). Tidak ada
   `responseSchema`/`responseMimeType` (lihat §4).
6. Respons teks dibersihkan dari pagar ```` ```json ```` lalu `JSON.parse`
   (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L146-L149`).
7. `box_2d` = `[ymin, xmin, ymax, xmax]` skala 0–1000 → `{x,y,width,height}` dibagi 1000
   (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L150-L164`).
8. Side effect browser: bbox dirender sebagai `<div>` absolut dengan `top/left/width/height`
   dalam persen (`adopt/google-gemini-starter-applets/spatial/src/Content.tsx#L416-L433`).
9. Jalur 3D: `box_3d` 9 angka `[cx,cy,cz,sx,sy,sz,roll,pitch,yaw]`, `rpy` derajat→radian
   (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L179-L207`); lalu diproyeksikan
   dengan intrinsik `f = width / (2*tan(fov/2))` (`adopt/google-gemini-starter-applets/spatial/src/Content.tsx#L122-L132`)
   dan `tiltAngle = 90.0` tetap (`adopt/google-gemini-starter-applets/spatial/src/Content.tsx#L181-L194`),
   digambar sebagai `div` 2px yang dirotasi (`adopt/google-gemini-starter-applets/spatial/src/Content.tsx#L452-L479`).

```mermaid
flowchart TD
  A[Prompt.handleSend] --> B[canvas 640px + toDataURL png]
  B --> C["generateContent v1beta inlineData"]
  C --> D[teks JSON mentah]
  D --> E["strip ```json fence"]
  E --> F[JSON.parse]
  F -->|box_2d| G[bagi 1000 -> x,y,w,h]
  F -->|box_3d| H[center,size,rpy rad]
  F -->|point| I[y/1000, x/1000]
  G --> J[Content: div absolut %]
  H --> K[proyeksi intrinsik FOV + tilt 90deg]
  I --> L[Content: titik + label]
```

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `get2dPrompt()` + pemetaan koordinat: `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L62-L67`
  dan `#L150-L164`. Mandiri: hanya butuh string prompt dan array 4 angka; tidak bergantung
  pada jotai/React. Cocok dipakai di route handler Next.js kita.
- Trik downscale sebelum kirim (`maxSize = 640`,
  `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L71-L90`) — koordinat sudah
  ternormalisasi 0–1000 sehingga pengecilan tidak merusak pemetaan.
- Prompt Points yang eksplisit menyebut format `[y, x]` 0–1000
  (`adopt/google-gemini-starter-applets/spatial/src/consts.tsx#L52-L56`).

**Perlu Adaptasi**
- Ganti `@google/generative-ai@^0.21.0` (`adopt/google-gemini-starter-applets/spatial/package.json#L13`)
  ke `@google/genai` (cookbook memakai `@google/genai@2.30.0`,
  `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L68`) atau ke provider Google
  di Vercel AI SDK. API `getGenerativeModel(...).generateContent(...)` tidak ada di SDK baru.
- Pindahkan panggilan ke server: kunci sekarang dibaca dari `import.meta.env.VITE_GEMINI_API_KEY`
  di bundel browser (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L37`).
- Nama model harus diganti: `models/gemini-2.0-flash-exp`
  (`adopt/google-gemini-starter-applets/spatial/src/consts.tsx#L25`).
- Tambahkan `responseSchema` + `responseMimeType: "application/json"`. Repo ini **tidak**
  memakainya; pola yang benar ada di cookbook
  (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L463-L467`) dan di Crowdsense
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L31-L46`).

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH: "how Gemini response schema is declared"` → di repo ini **tidak ada** deklarasi
  schema. Output dipaksa lewat bahasa prompt lalu `JSON.parse` mentah
  (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L146-L149`). `JSON.parse` tidak
  dibungkus `try/catch`: satu pagar markdown liar atau prose pembuka = exception tak tertangani
  di handler klik.
- `TIDAK DITEMUKAN DI KODE`: `responseSchema`, `responseMimeType`, `response_schema` — nol hit
  di `spatial/src` dan `video/src`. Satu-satunya "schema" adalah `functionDeclarations`
  (`adopt/google-gemini-starter-applets/video/src/functions.js#L15-L99`,
  `adopt/google-gemini-starter-applets/maps/function-declarations.js#L24-L43`).
- `TIDAK DITEMUKAN DI KODE`: WebXR / `navigator.xr` / `getUserMedia`. Satu-satunya akses kamera
  adalah screenshare desktop: `navigator.mediaDevices.getDisplayMedia({video:true})`
  (`adopt/google-gemini-starter-applets/spatial/src/ScreenshareButton.tsx#L27-L33`) — dan
  tombolnya berada di dalam `<div className="hidden">`
  (`adopt/google-gemini-starter-applets/spatial/src/SideControls.tsx#L58-L69`), jadi mati di UI.
- `maps/function-declarations.js#L46` berisi `const API_KEY = your_key_here;` — bukan JavaScript
  valid (identifier tak terdefinisi), file gagal di-parse. Selain itu
  `maps/script.js#L23` meng-hardcode `new GoogleGenerativeAI("your_key_here")`.
- Dari 10 file `video/`, hanya `src/api.js` yang **tidak** membawa header Apache — file lain
  (`App.jsx`, `Chart.jsx`, `VideoPlayer.jsx`, `functions.js`, `modes.js`, `utils.js`, `main.jsx`,
  `server/index.mjs`, `server/upload.mjs`) semuanya mulai dengan `// Copyright 2024 Google LLC`
  (`adopt/google-gemini-starter-applets/video/src/App.jsx#L1`). File itu juga yang memakai kunci
  API di browser (`adopt/google-gemini-starter-applets/video/src/api.js#L6`).
- Kapabilitas 3D/Points diakui preliminary oleh kode sendiri:
  `"Points and 3d bounding boxes are preliminary model capabilities. Use 2D bounding boxes for higher accuracy."`
  (`adopt/google-gemini-starter-applets/spatial/src/ExtraModeControls.tsx#L44-L49`).
- Batas jumlah item tidak konsisten: `"no more than 20 items"` di
  `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L64` vs `"Limit to 25 items."` di
  `adopt/google-gemini-starter-applets/spatial/src/consts.tsx#L44`; prompt 2D yang benar-benar
  dikirim adalah yang pertama (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L135`).
- Proyeksi 3D mengasumsikan kamera menunduk 90°: `const tiltAngle = 90.0`
  (`adopt/google-gemini-starter-applets/spatial/src/Content.tsx#L181`). Untuk foto travel yang
  diambil horizontal, kotak 3D akan salah tempat. Jangan adopsi jalur 3D tanpa mengganti sudut ini.
- Tidak ada penanganan error jaringan: `await ...generateContent(...)` tanpa `try/catch`
  (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L125-L144`).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `VITE_GEMINI_API_KEY` | `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L37` | ya | ikut ter-bundel ke browser; placeholder di `spatial/.env#L1` |
| `VITE_GEMINI_API_KEY` | `adopt/google-gemini-starter-applets/video/src/api.js#L6` | ya | dipakai di klien |
| `VITE_GEMINI_API_KEY` | `adopt/google-gemini-starter-applets/video/server/upload.mjs#L18` | ya | dipakai server via `process.env` |
| `VITE_GEMINI_API_KEY` | `adopt/google-gemini-starter-applets/video/.env#L1` | ya | placeholder `your_key_here` |
| `NODE_ENV` | `adopt/google-gemini-starter-applets/video/server/index.mjs#L57` | tidak | memilih port 8080 vs 8000 |

Layanan eksternal: Google Generative Language API `v1beta`
(`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L128`), Google Maps Embed API
(`adopt/google-gemini-starter-applets/maps/function-declarations.js#L49-L62`), Gemini File API
untuk video (`adopt/google-gemini-starter-applets/video/server/upload.mjs#L22-L33`).
Port: 8000 (vite), 8080 (prod). Hardware: tidak ada — tanpa kamera, hanya upload/screenshare.

VERDICT: **ADOPT WITH ADAPTATION** — parser `box_2d` skala 0–1000 dan prompt-nya bisa dipakai
persis, tapi panggilan SDK, nama model, dan lokasi kunci API harus diganti untuk Next.js + SDK baru.
File paling berguna: `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx`.

## google-gemini-cookbook

**License:** `LICENSE` — Apache License 2.0 (`adopt/google-gemini-cookbook/LICENSE#L1-L2`).
Setiap file JS membawa header yang sama, mis.
`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L1-L14` (`Copyright 2026 Google LLC`).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| `package.json` root | **TIDAK ADA** — tidak ada `package.json`, `deno.json`, `tsconfig`, `Dockerfile` di root | `ls` root: hanya `LICENSE`, `README.md`, `examples/`, `quickstarts/`, `quickstarts-js/`, `tools/` |
| isi repo | 158 `.ipynb`, 38 `.py` (8.931 baris), 6 `.js` (3.264 baris), 1 `.sh`, 1 `.gs` | `find`/`wc -l` |
| cara "jalan" | tidak ada — file `.js` adalah notebook-markdown yang dijalankan lewat runtime ESM (top-level `await`) | `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L58-L73` |
| SDK JS (Get_Started) | `@google/genai@2.30.0` dari `esm.sh` | `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L68` |
| SDK JS (File_API, Audio, Counting_Tokens) | `@google/genai@1.4.0` | `adopt/google-gemini-cookbook/quickstarts-js/File_API.js#L59`, `Audio.js#L42`, `Counting_Tokens.js#L54` |
| SDK JS (Image_out) | `@google/genai@1.30.0` | `adopt/google-gemini-cookbook/quickstarts-js/Image_out.js#L58` |
| API utama (JS) | **Interactions API**: `ai.interactions.create({ model, input, ... })` | `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L83` |
| API utama (py) | `client.interactions.create(...)`; notebook 3D masih `client.models.generate_content(...)` | `adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L561-L569`, `examples/Spatial_understanding_3d.ipynb#L3152-L3163` |
| paket contoh mandiri | `quickstarts/file-api/package.json`: `googleapis ^171.4.0`, `dotenv ^16.4.5`, `mime-types ^2.1.35`, `"start": "node sample.js"` | `adopt/google-gemini-cookbook/quickstarts/file-api/package.json#L1-L14` |
| Python deps contoh | `google-api-python-client`, `google-generativeai`, `python-dotenv` | `adopt/google-gemini-cookbook/quickstarts/file-api/requirements.txt#L1-L3` |
| model (JS) | `gemini-4-hydrogen`; gambar: `gemini-2.5-flash-image`, `gemini-3-pro-image` | `Get_Started.js#L72`, `Image_out.js#L62-L63` |
| model (py, spatial) | `gemini-4-hydrogen` (selector `@param`) | `adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L213` |
| CI | workflow `notebooks.yaml`, `link_checker.yml`, `new_examples_links_in_table_of_content.yml` | `adopt/google-gemini-cookbook/.github/workflows/` |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `quickstarts-js/Get_Started.js` | 1089 | SDK baru: Interactions API, multimodal, `response_format`, function calling, grounding |
| `quickstarts-js/File_API.js` | 370 | upload/get/delete file + `generateContent` dengan `fileData` |
| `quickstarts-js/Image_out.js` | 1098 | generate/edit gambar (`responseModalities`, `imageConfig.aspectRatio`) |
| `quickstarts-js/Audio.js` | 298 | audio + YouTube via `fileData` |
| `quickstarts-js/Counting_Tokens.js` | 335 | `countTokens`, `usageMetadata` |
| `quickstarts/file-api/sample.js` | 74 | discovery API + `models.generateContent` |
| `quickstarts/file-api/package.json` / `requirements.txt` / `sample.sh` | 14 / 3 / — | — |
| `quickstarts/Spatial_understanding.ipynb` | 1000+ | **kode sel saja**: system instruction bbox, `interactions.create`, parsing `box_2d` |
| `examples/Spatial_understanding_3d.ipynb` | 4000+ | **kode sel saja**: prompt `box_3d` 9 angka + visualisasi |
| `quickstarts/Promptable_visual_perception.ipynb` | 3128 | **kode sel saja**: prompt box/point 0–1000, segmentation mask |
| `quickstarts/websockets/Get_started_LiveAPI.py` | 299 | kamera → `realtime_input.video` (JPEG per detik) |

Dikecualikan (dengan alasan):
- `examples/*.ipynb` (≈100 notebook lain): bukan vision/spatial; yang relevan hanya
  `Spatial_understanding_3d.ipynb`. Sisanya domain lain (audio, Veo, embedding, RAG).
- `quickstarts/rest/*.ipynb`, `quickstarts/websockets/*Lyria*`, `Get_started_Veo*`, `Imagen*`:
  REST/gambar/audio, tidak menyentuh koordinat spasial.
- `tools/**` (38 file `.py` terbesar: `nb_tester/`, `nblint/`): harness QA notebook internal repo
  (lint/eksekusi notebook), nol kaitan dengan vision. `tools/nb_tester/cli.py`, `executor.py`,
  `llm_judge.py` tidak dibaca baris demi baris.
- `README.md`, `CONTRIBUTING.md`, `tools/*/Design.md`, `.gemini/styleguide.md`: dilarang brief
  sebagai bukti perilaku.
- `examples/weaviate/` (satu-satunya `docker-compose.yml` di repo): sudah dibaca —
  `weaviate:1.39.13`, port 8080/50051, `DEFAULT_VECTORIZER_MODULE: 'text2vec-palm'`,
  `ENABLE_MODULES: 'text2vec-palm, generative-palm'`
  (`adopt/google-gemini-cookbook/examples/weaviate/docker-compose.yml#L4-L24`). Tidak relevan
  untuk vision; dicatat agar tidak dianggap terlewat.
- `quickstarts-js/README.md`: bukan kode.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

Pola A — deteksi 2D (Python, `Spatial_understanding.ipynb`):
1. `from google import genai` + `client = genai.Client(api_key=GEMINI_API_KEY)`
   (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L181-L185`).
2. System instruction berbasis teks, bukan schema:
   `"Return bounding boxes as a JSON array with labels. Never return masks or code fencing. Limit to 25 objects."`
   (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L237-L240`).
3. Gambar di-resize `thumbnail([1024,1024])`, base64, lalu
   `client.interactions.create(model=..., input=[{type:"image",data:img_b64,...},{type:"text",text:prompt}], system_instruction=...)`
   (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L553-L571`).
4. Output dibaca `interaction.steps[-1].content[0].text`
   (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L571`).
5. Parsing: `bounding_box["box_2d"][0]/1000 * height` dst — urutan `[y1, x1, y2, x2]`
   (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L418-L429`).

Pola B — deteksi 3D (Python, `Spatial_understanding_3d.ipynb`):
1. `client.models.generate_content(model=MODEL_ID, contents=[img, prompt])`
   (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3152-L3161`).
2. Prompt mendefinisikan format eksplisit:
   `[x_center, y_center, z_center, x_size, y_size, z_size, roll, pitch, yaw]`
   (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3159`).
3. Contoh output nyata: `{"label": "oven", "box_3d": [-0.14,3.74,-0.71,0.76,0.59,1.08,0,0,0]}`
   (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3132-L3141`).
4. Visualisasi memakai JS: `const center = boxData.box_3d.slice(0,3); const size = boxData.box_3d.slice(3,6); const rpy = boxData.box_3d.slice(6).map(x => x * Math.PI / 180);`
   (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3502-L3504`).

Pola C — structured output terjaga (JS, satu-satunya di batch ini):
1. Schema JSON biasa (`recipeSchema`) dideklarasikan sebagai objek JS
   (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L442-L459`).
2. `ai.interactions.create({ model, input, response_format: { type:"text", mime_type:"application/json", schema: recipeSchema } })`
   (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L461-L468`).
3. Baru `JSON.parse(interaction.output_text)`
   (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L470`).

Pola D — frame kamera ke Live API (Python):
1. `cv2.VideoCapture(0)` (kamera default) dibaca di thread terpisah
   (`adopt/google-gemini-cookbook/quickstarts/websockets/Get_started_LiveAPI.py#L138-L147`).
2. Frame → RGB → `thumbnail([1024,1024])` → JPEG base64
   (`adopt/google-gemini-cookbook/quickstarts/websockets/Get_started_LiveAPI.py#L126-L136`).
3. Dikirim `{"realtime_input": {"video": frame}}` dengan `await asyncio.sleep(1.0)` — **1 fps**
   (`adopt/google-gemini-cookbook/quickstarts/websockets/Get_started_LiveAPI.py#L149-L152`).

```mermaid
sequenceDiagram
  participant U as Klien
  participant G as Gemini API
  U->>U: resize 1024 + base64/JPEG
  U->>G: interactions.create(input=[image,text], system_instruction)
  G-->>U: teks JSON [{box_2d:[y1,x1,y2,x2],label}]
  U->>U: bagi 1000 x lebar/tinggi
  Note over U: tanpa response_schema, validasi hanya JSON.parse
```

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- `response_format` + schema objek polos: `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L442-L468`.
  Ini bentuk yang kita butuhkan untuk memaksa output `[{label, box_2d}]` tanpa pagar markdown.
  Asumsi versi: `@google/genai` >= 2.x (bukan `@google/generative-ai` 0.21).
- Prompt `box_3d` 9 angka (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3159`)
  dan konversi derajat→radian (`#L3504`) — siap pakai kalau kita mau menempatkan objek di scene 3D.
- Prompt pointing `[y, x]` 0–1000 (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L318-L326`).
- `thumbnail([1024,1024])` sebelum encode
  (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L552`).

**Perlu Adaptasi**
- Ganti `@google/genai@2.30.0` (Interactions API, `ai.interactions.create`) ke Vercel AI SDK
  `generateObject`/`generateText` + provider Google, karena kita memakai AI SDK. Parameter
  `system_instruction` di `interactions.create` tidak ada padanannya langsung di AI SDK.
- Pola `interaction.steps[-1].content[0].text`
  (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L571`) khusus
  Interactions API; dengan AI SDK gunakan `result.text` / `result.object`.
- Untuk analisis foto satuan (kasus kita), pola A jauh lebih murah daripada pola D: pola D
  mengirim frame tiap 1 detik ke sesi WebSocket berjalan
  (`adopt/google-gemini-cookbook/quickstarts/websockets/Get_started_LiveAPI.py#L149-L152`).

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH (klaim: "Notebook referensi; konsep sudah tercakup #5")` —
  `docs/adopt-cross-check.md#L41`. Repo ini memuat dua hal yang **tidak** ada di
  starter-applets: (a) spec `box_3d` 9 angka
  (`adopt/google-gemini-cookbook/examples/Spatial_understanding_3d.ipynb#L3159`) dan
  (b) pola structured output `response_format`
  (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L463-L467`). Jadi "sudah
  tercakup" tidak akurat untuk kebutuhan schema.
- `MISMATCH: "spatial understanding memakai response_schema"` → notebook 2D **tidak** memakai
  schema apa pun; format dipaksa lewat system instruction, dan satu-satunya validasi adalah
  `json.loads` setelah `parse_json` membuang pagar markdown
  (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L405-L416`).
- Urutan koordinat terbalik dari kebiasaan: kode sendiri memperingatkan
  "the y coordinates are first, x ones afterwards contrary to common usage"
  (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L581`).
- Model bergeser antar file dalam repo yang sama: `gemini-4-hydrogen` (Get_Started#L72),
  `gemini-2.5-flash-image` + `gemini-3-pro-image` (Image_out#L62-L63) — tiga generasi berbeda.
  Ambil satu, jangan campur.
- Pin SDK tidak konsisten: `2.30.0`, `1.30.0`, `1.4.0`
  (`Get_Started.js#L68`, `Image_out.js#L58`, `File_API.js#L59`). Menyalin file mana pun berarti
  menyalin versi SDK-nya; API `response_format` hanya ada di jalur 2.x
  (`Get_Started.js#L463`), bukan 1.4.0.
- `quickstarts-js/*.js` tidak bisa `npm install`/`npm run build`: tidak ada `package.json`,
  impor dari `https://esm.sh/...` (`adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L68`).
- Notebook mengasumsikan Colab: `# @param`, `!wget`
  (`adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L470-L473`).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `GEMINI_API_KEY` | `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js#L70` | ya | `new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY})` |
| `GOOGLE_API_KEY` | `adopt/google-gemini-cookbook/quickstarts/file-api/sample.js#L38` | ya | var berbeda untuk klien googleapis |
| `GEMINI_API_KEY` (py) | `adopt/google-gemini-cookbook/quickstarts/Spatial_understanding.ipynb#L184` | ya | `genai.Client(api_key=GEMINI_API_KEY)` |
| `MODEL_ID` | `adopt/google-gemini-cookbook/quickstarts/websockets/Get_started_LiveAPI.py#L78-L88` | tidak | default `DEFAULT_MODE="camera"`; variabel lain, bukan env |

Layanan eksternal: `generativelanguage.googleapis.com` (termasuk `v1main` untuk File API,
`adopt/google-gemini-cookbook/quickstarts-js/File_API.js#L117`), `esm.sh` CDN, kamera lokal
(`cv2.VideoCapture(0)`), mikrofon (`pyaudio`), YouTube URL. Tanpa DB, tanpa Docker.

VERDICT: **REFERENCE ONLY** — tidak ada build/entry point untuk dijalankan sebagai layanan;
nilainya murni prompt + pola schema. Yang layak diambil: spec `box_3d` dan pola `response_format`.
File paling berguna: `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js`.

## darknecrocities-GeminiHackathon-Crowdsense-

**License:** `TIDAK ADA FILE LICENSE`.
Isi root: `.gitignore`, `App.tsx`, `README.md`, `components/`, `index.html`, `index.tsx`,
`metadata.json`, `package.json`, `package-lock.json`, `public/`, `rtsp-proxy.cjs`, `services/`,
`tsconfig.json`, `types.ts`, `vite.config.ts` — tidak ada `LICENSE`, `LICENCE`, `COPYING`, atau
field `"license"` di `package.json` (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L1-L25`).
Tidak ada header lisensi di file sumber mana pun (`services/geminiService.ts#L1-L2` dimulai
dengan baris kosong lalu `import`).

**Arti hukumnya untuk kita:** tanpa lisensi, berlaku hak cipta default (all rights reserved).
Menyalin file, potongan fungsi, atau menyalin-lalu-mengubah (fork) ke repo kita **tidak
diizinkan**. Yang boleh: membaca untuk memahami algoritma (EMA/IoU, normalisasi 0–1000) lalu
menulis implementasi sendiri dari nol. Verdict karena itu `DO NOT COPY (no license)`, dan setiap
kode di bawah adalah **deskripsi**, bukan bahan tempel.

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| paket | `"name": "crowdsense™-intelligence"`, private, `"type": "module"` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L2-L5` |
| scripts | `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"` — tidak ada `test`, tidak ada `lint` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L6-L10` |
| Gemini SDK | `@google/genai": "^1.2.0"` (SDK baru, nama model `gemini-3-flash-preview`) | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L12`, `services/geminiService.ts#L22` |
| deteksi on-device | `@mediapipe/tasks-vision": "^0.10.32"` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L13` |
| React / build | `react ^19.0.0`, `vite ^6.2.0`, `@vitejs/plugin-react ^5.0.0`, `typescript ~5.8.2` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L14-L23` |
| lain | `recharts ^2.12.7`, `ws ^8.19.0` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L16-L17` |
| dev server | `port: 3000`, `host: '0.0.0.0'`, alias `@` → root | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/vite.config.ts#L4-L17` |
| tsconfig | `target ES2022`, `moduleDetection: force`, `allowJs`, `noEmit` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/tsconfig.json#L4-L29` |
| izin kamera | `"requestFramePermissions": ["camera"]` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/metadata.json#L1-L6` |
| runtime pihak ketiga | CDN: `tailwindcss`, `onnxruntime-web@1.20.1`, `hls.js@latest`, `jsmpeg@master` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/index.html#L8-L17` |
| aset model | 8 file di `public/model/` (`yolov8n.onnx`, `tinyyolo.onnx`, `efficientdet.onnx`, `ssdv1.onnx`, `ctdet.onnx`, `mobilenet.onnx`, `person_detection.onnx`, `detector.tflite`) | `ls public/model` |
| Docker/DB | tidak ada `Dockerfile`, `docker-compose*`, `.env.example`, skema SQL | `find` → nol hit |

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `App.tsx` | 332 | orkestrasi state, `pollingInterval={50}` ke CameraFeed |
| `index.tsx` | 14 | entry |
| `types.ts` | 65 | `Detection.box_2d: [number,number,number,number]`, `CrowdMetrics` |
| `vite.config.ts` / `tsconfig.json` / `metadata.json` / `index.html` | 18 / 29 / 6 / 74 | — |
| `package.json` | 25 | — |
| `rtsp-proxy.cjs` | 46 | bridge RTSP→MPEG-TS via ffmpeg, WS port 9999 |
| `components/CameraFeed.tsx` | 676 | kamera, canvas, overlay, metrik, simulasi |
| `components/AnalyticsPanel.tsx` | 64 | chart recharts |
| `components/ChatInterface.tsx` | 90 | chat ke Gemini |
| `components/CountermeasureChecklist.tsx` | 52 | daftar tindakan |
| `components/GeoMap.tsx` | 96 | peta + titik deteksi |
| `components/Layout.tsx` | 56 | shell |
| `components/ModelManager.tsx` | 106 | load ONNX manual |
| `components/RiskPanel.tsx` | 143 | panel risiko |
| `components/Sidebar.tsx` | 44 | nav |
| `components/SplashScreen.tsx` | 86 | splash |
| `services/geminiService.ts` | 165 | **panggilan Gemini** (teks, bukan gambar) |
| `services/mediaPipeService.ts` | 75 | pipeline aktif: ObjectDetector tflite |
| `services/mobileNetService.ts` | 239 | ONNX alternatif, dipakai `ModelManager` |
| `services/trackingService.ts` | 145 | IoU matching + EMA |
| `services/yoloService.ts` | 220 | ONNX YOLOv8 decode — **tidak pernah diimpor** |
| `services/audioService.ts` | 170 | AnalyserNode → level dB |

Dikecualikan: `package-lock.json` (3139 baris lockfile), `public/model/*.onnx`
(biner, tak bisa dibaca sebagai kode), `README.md` (dilarang sebagai bukti).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. `App` menyimpan `sourceType` (`'webcam' | 'file' | 'ipcam' | 'simulation'`) dan menurunkan
   `pollingInterval={50}` ke `CameraFeed`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/App.tsx#L43`, `#L129`).
2. `CameraFeed` membuka kamera belakang 1280×720:
   `getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'environment'}})`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L107-L117`).
3. Tiap tick: gambar video → kanvas tersembunyi → `mediaPipeService.runInference(canvas)`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L333`).
4. MediaPipe `ObjectDetector` diinisialisasi dengan `modelAssetPath: "/model/detector.tflite"`,
   `delegate: "GPU"`, `runningMode: "VIDEO"`, `scoreThreshold: 0.3`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/mediaPipeService.ts#L13-L25`).
5. Bbox piksel dinormalisasi ke 0–1000 dengan urutan `[ymin, xmin, ymax, xmax]`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/mediaPipeService.ts#L54-L64`).
6. `trackingService.update()` mencocokkan deteksi ke track lama dengan IoU (ambang 0.3 per label),
   lalu menghaluskan kotak: `val * (1 - alpha) + cand * alpha`, `alpha = 0.3`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/trackingService.ts#L76-L101`).
7. `updateMetricsLocally()` menghitung orang, histogram objek, agitation (gerak rata-rata /20),
   counter-flow (>120° dari arah rata-rata), dan zona terlarang
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L366-L444`).
8. Densitas: `const density = peopleCount / 35;`
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L448`).
9. Overlay digambar ke `<canvas className="absolute inset-0">` yang ditumpuk di atas video
   (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L620-L621`),
   fungsi `drawOverlays` (`#L481-L560`).
10. Gemini dipanggil **hanya dengan teks metrik**: `contents: \`You are a Crowd Dynamics Safety Commander ... Data (Live Capture): ${summary}\``
    dengan `responseMimeType: "application/json"` + `responseSchema` (`Type.OBJECT`)
    (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L21-L47`).
11. Hasil `JSON.parse(response.text || "{}")` dikembalikan sebagai `AIReasoning`
    (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L50`), dengan
    fallback statis bila error (`#L57`, `#L145-L155`).

```mermaid
flowchart LR
  A[getUserMedia environment 1280x720] --> B[canvas 2D frame]
  B --> C[MediaPipe ObjectDetector tflite GPU]
  C --> D["bbox piksel -> 0-1000 (ymin,xmin,ymax,xmax)"]
  D --> E[TrackingService: IoU 0.3 + EMA alpha 0.3]
  E --> F[metrics: density = count/35, agitation, counter-flow]
  E --> G[drawOverlays ke canvas absolute]
  F --> H["Gemini: teks metrik + responseSchema JSON"]
  H --> I[AIReasoning: prediction, countermeasures, alerts]
```

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- **Tidak ada.** Repo tanpa lisensi: nol file yang boleh disalin.

**Perlu Adaptasi (ditulis ulang, bukan disalin)**
- Pola `box_2d` `[ymin, xmin, ymax, xmax]` skala 0–1000
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/types.ts#L16-L21`, field `box_2d: [number, number, number, number]` di `#L18`) identik dengan
  konvensi starter-applets (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L153-L158`).
  Kita bisa memakai konvensi yang sama supaya parser satu untuk dua sumber.
- `responseSchema` Gemini untuk output terstruktur
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L31-L46`) — bentuk
  yang bisa kita tulis ulang dengan Zod + AI SDK `generateObject`.
- Kalau nanti butuh pelacakan antar-frame (video), ide EMA `alpha=0.3`
  (`#L98-L101`) cukup 6 baris: `box = box*(1-a) + new*a`. Untuk kasus kita (satu foto) ini
  **tidak perlu**.

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH: "Gemini vision call"` → **tidak ada gambar yang dikirim ke Gemini**. Payload hanya
  string metrik (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L23-L30`,
  `#L132-L142`). Nol hit `inlineData`/`fileData`/`image` di `geminiService.ts`. Jadi klaim
  "Gemini vision" untuk repo ini salah: visi dikerjakan MediaPipe on-device, Gemini hanya
  reasoning atas angka.
- `MISMATCH: "YOLO pipeline"` → `services/yoloService.ts` (220 baris, decode YOLOv8
  `[1, 4+num_classes, 8400]`, NMS) **tidak pernah diimpor** di mana pun; grep
  `yoloService` hanya menemukan definisinya sendiri. Pipeline yang benar-benar berjalan adalah
  MediaPipe (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L333`).
- `TIDAK DITEMUKAN DI KODE: hardcoded API key` → kunci dari `import.meta.env.VITE_GEMINI_API_KEY`
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L7-L11`).
  Yang hardcoded adalah **IP/URL**: `rtsp://10.14.62.176:8080/h264.sdp`
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/rtsp-proxy.cjs#L6`),
  `ws://localhost:9999`, `http://10.14.62.176:8080/video/stream.m3u8`
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/App.tsx#L50-L53`).
- Densitas adalah angka karangan: `peopleCount / 35` — luas 35 m² diasumsikan konstan, tidak
  pernah diukur dari kalibrasi kamera
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L448`).
  Ambang risiko (`density > 4` = CRITICAL) diwarisi angka itu
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L157-L162`).
- Nama model tidak konsisten dalam satu file: `gemini-3-flash-preview`
  (`#L22`) vs `gemini-1.5-flash` (`#L75`, `#L121`) — dua generasi berbeda di satu service.
- Inferensi tiap 50 ms (`App.tsx#L129`) sementara `isProcessing` guard baru di-set setelah
  masuk `captureAndAnalyze`; MediaPipe GPU + ONNX WASM di jalur yang sama akan jatuh tempo di
  ponsel kelas menengah. Untuk satu foto, pola polling ini justru salah.
- Semua CDN tanpa versi pin: `hls.js@latest`, `jsmpeg@master`
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/index.html#L15-L17`) — reproducible build
  tidak terjamin.
- Hidden dependency platform: `Layout` memanggil `window.aistudio?.openSelectKey()` untuk tombol
  "KEY CONFIG" (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/Layout.tsx#L6-L12`)
  — API host Google AI Studio, tidak ada di browser biasa, jadi tombol itu mati di luar AI Studio.
- Label UI bertentangan dengan kode: header menulis `EDGE ENGINE / YOLO-ONNX`
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/Layout.tsx#L37-L38`) dan
  `ModelManager` memuat `/model/person_detection.onnx` lewat ONNX Runtime
  (`.../components/ModelManager.tsx#L15`), padahal loop inferensi memakai MediaPipe tflite
  (`.../components/CameraFeed.tsx#L333`). Dua pipeline dimuat, satu yang jalan.
- `rtsp-proxy.cjs` men-spawn `ffmpeg` eksternal
  (`adopt/darknecrocities-GeminiHackathon-Crowdsense-/rtsp-proxy.cjs#L18-L27`) — bukan
  dependensi npm; harus ada biner `ffmpeg` di host.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `VITE_GEMINI_API_KEY` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/geminiService.ts#L7` | ya | ada guard `'YOUR_API_KEY_HERE'` (`#L8`) |
| — (tidak ada) | — | — | tidak ada `.env`, `.env.example`, `process.env`, atau `os.environ` lain di repo |

Layanan eksternal: Google Gemini API (`generativelanguage.googleapis.com` via SDK), CDN
jsdelivr/unpkg/tailwind/google fonts (`index.html#L8-L17`), aset model lokal di `/model/*`
(`services/mediaPipeService.ts#L19`). Proses eksternal: `ffmpeg` (`rtsp-proxy.cjs#L18`), port
WS 9999 (`#L5`), port dev 3000 (`vite.config.ts#L5`). Perangkat: kamera (`getUserMedia`) dan
mikrofon (`services/audioService.ts#L28`).

VERDICT: **DO NOT COPY (no license)** — tanpa `LICENSE`, menyalin file apa pun ke repo kita
melanggar hak cipta default; hanya idenya (EMA/IoU, konvensi `box_2d`) yang boleh ditulis ulang,
dan itu pun tidak dibutuhkan untuk analisis satu foto.
File paling berguna (untuk dibaca, bukan disalin): `services/trackingService.ts`.

## pmndrs-xr

**License:** `LICENSE` — MIT (`Copyright 2024 Bela Bohlender`, teks izin penuh di
`adopt/pmndrs-xr/LICENSE#L1-L3`), dikonfirmasi `"license": "MIT"` di
`adopt/pmndrs-xr/package.json#L2` (root). Catatan: `package.json` tiap paket menulis
`"license": "SEE LICENSE IN LICENSE"` (`adopt/pmndrs-xr/packages/xr/package.json#L17`,
`packages/handle/package.json#L26`, `packages/react/xr/package.json#L5`) — mengacu ke `LICENSE`
yang sama (MIT).

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| monorepo | pnpm workspace: `./packages/**/*`, `./examples/*` | `adopt/pmndrs-xr/pnpm-workspace.yaml#L1-L3` |
| 4 paket | `@pmndrs/xr`, `@react-three/xr`, `@pmndrs/handle`, `@pmndrs/pointer-events` | `packages/*/package.json` |
| **versi** | **semua paket `"version": "0.0.0"`** — versi rilis tidak ada di kode | `adopt/pmndrs-xr/packages/xr/package.json#L7`, `packages/react/xr/package.json` (tidak punya field `version`) |
| peer `@react-three/xr` | `@react-three/fiber >=8`, `react >=18`, `react-dom >=18`, `three *` | `adopt/pmndrs-xr/packages/react/xr/package.json#L29-L34` |
| dep internal | `@pmndrs/pointer-events`, `@pmndrs/xr`, `zustand ^4.5.2`, `suspend-react ^0.1.3`, `tunnel-rat ^0.1.2` | `adopt/pmndrs-xr/packages/react/xr/package.json#L41-L47` |
| dep `@pmndrs/xr` | `iwer ^2.1.0`, `@iwer/devui ^1.1.1`, `@iwer/sem ~0.2.5`, `meshline ^3.3.1`, `zustand ^4.5.2` | `adopt/pmndrs-xr/packages/xr/package.json#L32-L38` |
| versi aktual terpasang | `@react-three/fiber 9.0.0-rc.5`, `three 0.173.0`, `react 19.0.0` | `adopt/pmndrs-xr/pnpm-lock.yaml#L17-L23` |
| scripts root | `"build": "pnpm -r build"`, `"test": "pnpm -r test"`, `"check": "pnpm -r check:prettier && pnpm -r check:eslint"` | `adopt/pmndrs-xr/package.json#L5-L11` |
| build paket | `tsc` (semua), `@pmndrs/pointer-events` pakai `tsc -p build.tsconfig.json` | `packages/xr/package.json#L18`, `packages/pointer-events/package.json#L27` |
| test | hanya 3 file `.spec.ts` di seluruh repo (`@pmndrs/pointer-events` via vitest) | `find packages -name '*.spec.ts*'` → 3 |
| tsconfig root | `strict: true`, `moduleResolution: bundler`, `jsx: react-jsx`, `declaration: true` | `adopt/pmndrs-xr/tsconfig.json#L1-L12` |
| "fiber"/"drei" wrapper | **TIDAK ADA paket lokal** untuk fiber/drei; keduanya peer/devDependency eksternal | `packages/` hanya berisi 4 paket di atas |
| LOC `src` | 15.751 baris (4 paket) dari total ~264 file TS/TSX | `find ... | xargs wc -l` |

### 2. File Kode yang Dibaca Utuh

Integration surface yang didefinisikan untuk WebAR ponsel (dibaca 100%):

| path | baris | catatan |
|---|---|---|
| `packages/react/xr/package.json` | — | API publik, peer deps |
| `packages/react/xr/src/index.ts` | 24 | daftar ekspor |
| `packages/react/xr/src/xr.tsx` | 164 | `createXRStore`, `XR`, `useXR`, `useXRStore` |
| `packages/react/xr/src/dom-overlay.tsx` | 27 | `XRDomOverlay` |
| `packages/react/xr/src/origin.tsx` | 41 | `XROrigin` (menempelkan `gl.xr.getCamera()`) |
| `packages/react/xr/src/hooks.ts` | 136 | `useXRSessionModeSupported`, `useHover` |
| `packages/react/xr/src/hit-test.tsx` | 254 | hook hit-test |
| `packages/react/xr/src/anchor.tsx` | 136 | `useRequestXRAnchor` |
| `packages/react/xr/src/guard/*.tsx` | 65/33/4/50/34 | `IfSessionModeSupported`, `ShowIfSessionModeSupported`, `IfFacingCamera`, `IfInSessionMode`, dll |
| `packages/xr/src/index.ts` | 41 | ekspor internal |
| `packages/xr/src/store.ts` | 1010 | `createXRStore`, `enterAR/enterVR/enterXR`, opsi sesi |
| `packages/xr/src/init.ts` | 150 | `buildXRSessionInit` — fitur sesi |
| `packages/xr/src/hit-test.ts` | 117 | `createXRHitTestSource`, `requestXRHitTest` |
| `packages/xr/src/anchor.ts` | 122 | `requestXRAnchor` |
| `packages/xr/src/misc.ts` | 24 | `isAppleVisionPro` |
| `packages/xr/package.json`, `packages/handle/package.json`, `packages/pointer-events/package.json` | — | deps/build |
| `package.json` root, `tsconfig.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` (versi) | — | build/versi |
| `examples/handheld-ar/app.tsx` | 31 | contoh AR ponsel |
| `examples/handheld-ar/vite.config.ts` | — | `@vitejs/plugin-basic-ssl` (HTTPS wajib) |
| `examples/handheld-ar/package.json` | — | dep hanya `@react-three/xr` (workspace) |

Dikecualikan (dengan alasan):
- `docs/**` — dokumentasi generator typedoc (dilarang brief sebagai bukti).
- `examples/*` kecuali `handheld-ar` (23 direktori: `avatar`, `handle`, `minecraft`, `pingpong`,
  `portal`, `uikit`, dll) — demo scene, bukan API; `handheld-ar` satu-satunya yang menjawab
  pertanyaan "WebAR ponsel".
- `packages/handle/src/**` (45 file) — manipulasi transform 3D (drag/rotate/scale handle);
  tidak dibutuhkan untuk overlay foto+label.
- `packages/pointer-events/src/**` (18 file) — dispatcher ray/touch internal; dipakai lewat
  `@pmndrs/xr`, tidak kita sentuh langsung.
- `packages/xr/src/{hand,controller,vanilla,pointer,layer,teleport,mesh,plane,controller-locomotion,visible,input,emulate,plane}.ts` —
  controller/hand tracking, vanila three.js binding, layer, teleport: tidak relevan untuk
  "arahkan ponsel, tampilkan label" dan tidak akan dipakai tanpa controller fisik.
- `packages/react/xr/src/deprecated/**` — lapisan kompatibilitas v5, justru harus dihindari.
- `packages/react/xr/src/{mesh,plane,layer,teleport,controller-locomotion,input,pointer,space,elements,contexts,utils,events}.tsx`,
  `guard/facing-camera.tsx` (dibaca), `default.tsx` — bagian scene-graph; dibaca hanya sebatas
  dipakai `XRElements` di `xr.tsx`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. Aplikasi membuat store sekali di module scope: `const store = createXRStore()`
   (`adopt/pmndrs-xr/examples/handheld-ar/app.tsx#L6`).
2. `createXRStore(options)` membuat `<div>` sendiri sebagai root DOM overlay bila opsi
   `domOverlay` bukan `HTMLElement`, lalu `createStore` zustand dengan `domOverlayRoot`
   (`adopt/pmndrs-xr/packages/xr/src/store.ts#L440-L458`).
3. Store langsung memasang **emulator** bila `typeof window !== 'undefined' && emulate != false`;
   default `'metaQuest3'`, aktif hanya bila `window.location.hostname === 'localhost'`
   (`adopt/pmndrs-xr/packages/xr/src/store.ts#L467-L473`).
4. Komponen `<XR store={store}>` mengikat store ke `useThree(s => s.gl.xr)`
   (`adopt/pmndrs-xr/packages/react/xr/src/xr.tsx#L79-L80`); `<XROrigin/>` menempelkan kamera XR
   ke sebuah `<group>` (`adopt/pmndrs-xr/packages/react/xr/src/origin.tsx#L18-L38`).
5. Masuk sesi: tombol memanggil `store.enterAR()` → `enterXRSession(domOverlayRoot, 'immersive-ar', options, xrManager)`
   (`adopt/pmndrs-xr/packages/xr/src/store.ts#L634`, API di `#L334-L336`).
6. `buildXRSessionInit('immersive-ar', domOverlayRoot, options)` menyusun `requiredFeatures` +
   `optionalFeatures`; default: `anchors`, `handTracking`, `layers`, `meshDetection`,
   `planeDetection`, `hitTest`, `domOverlay` = `true` (masuk `optionalFeatures`),
   `depthSensing`/`bodyTracking` = `false`
   (`adopt/pmndrs-xr/packages/xr/src/init.ts#L70-L115`).
7. `domOverlay: { root: domOverlayRoot }` ditulis ke `XRSessionInit` bila root ada
   (`adopt/pmndrs-xr/packages/xr/src/init.ts#L122-L124`).
8. `XRDomOverlay` merender anak-anaknya ke `domOverlayRoot` lewat `tunnel-rat`
   (`adopt/pmndrs-xr/packages/react/xr/src/dom-overlay.tsx#L11-L27`); contoh pemakaian:
   `<XRDomOverlay><div onClick={...}>Hello World</div></XRDomOverlay>`
   (`adopt/pmndrs-xr/examples/handheld-ar/app.tsx#L17-L26`).
9. Hit-test: `session.requestHitTestSource(options)` dengan `entityTypes` default
   `['point','plane','mesh']`, hasil dipetakan ke matriks dunia lewat
   `getWorldMatrix`
   (`adopt/pmndrs-xr/packages/xr/src/hit-test.ts#L12-L65`).
10. Anchor: `requestXRAnchor` mendukung `relativeTo: 'hit-test-result'` (memakai
    `hitTestResult.createAnchor`) dan `'world'`
    (`adopt/pmndrs-xr/packages/xr/src/anchor.ts#L85-L110`).

```mermaid
sequenceDiagram
  participant B as Tombol UI
  participant S as XRStore
  participant Br as Browser WebXR
  B->>S: enterAR()
  S->>S: buildXRSessionInit (anchors, hitTest, domOverlay opsional)
  S->>Br: navigator.xr.requestSession('immersive-ar', init)
  Br-->>S: XRSession + domOverlay.root
  S->>Br: requestHitTestSource({space, entityTypes})
  Br-->>S: XRHitTestResult -> matriks
  S->>Br: hitTestResult.createAnchor()
  Note over B: XRDomOverlay merender HTML di atas feed kamera
```

### 4. Blueprint Adopsi

**Copy-Paste Ready**
- Pola masuk AR di 31 baris: `createXRStore()` + `<XR store>` + `<XROrigin/>` + `<XRDomOverlay>`
  + tombol `store.enterAR()`
  (`adopt/pmndrs-xr/examples/handheld-ar/app.tsx#L6-L29`). Ini persis bentuk "phone WebAR
  travel view": feed kamera jadi latar, HTML kita jadi overlay, klik di overlay tetap jalan
  (`onClick={() => setBool(b => !b)}` di `#L22`).
- `XRDomOverlay` untuk kartu info/CTA di atas kamera
  (`adopt/pmndrs-xr/packages/react/xr/src/dom-overlay.tsx#L11-L27`).
- Hit-test untuk menempelkan label ke meja/lantai
  (`adopt/pmndrs-xr/packages/xr/src/hit-test.ts#L56-L64`).
- Guard `IfSessionModeSupported` supaya tombol AR tidak muncul di perangkat tanpa WebXR
  (`adopt/pmndrs-xr/packages/react/xr/src/guard/session-supported.tsx#L28-L34`).
- `@vitejs/plugin-basic-ssl` di dev config karena WebXR + kamera butuh HTTPS
  (`adopt/pmndrs-xr/examples/handheld-ar/vite.config.ts#L1-L10`).

**Perlu Adaptasi**
- **Untuk Next.js**: paket ini mengasumsikan Vite + `useThree`; di Next.js App Router perlu
  `dynamic(() => import(...), { ssr: false })` untuk seluruh pohon `<Canvas>`/`<XR>`, karena
  `createXRStore` menyentuh `document.createElement('div')` saat modul dievaluasi
  (`adopt/pmndrs-xr/packages/xr/src/store.ts#L442-L447`) dan membaca `window.location.hostname`
  (`#L469-L472`). Tanpa guard itu, SSR akan gagal.
- Pasang `emulate: false` untuk produksi. Default `'metaQuest3'`
  (`adopt/pmndrs-xr/packages/xr/src/store.ts#L467`) meng-inject emulator saat hostname
  `localhost`; kalau kita develop di localhost, yang kita lihat bisa emulator iwer, bukan
  kamera ponsel.
- Kalau kita hanya butuh overlay 2D di atas `<video>` kamera (bukan WebXR), jangan pakai paket
  ini sama sekali: `<XRDomOverlay>` hanya efektif di dalam sesi `immersive-ar`.

**Jebakan / Hidden Dependency / Mismatch**
- `MISMATCH: "@react-three/xr v6"` (klaim brief/riset) → **versi tidak ada di kode**: keempat
  `package.json` menulis `"version": "0.0.0"`
  (`adopt/pmndrs-xr/packages/xr/package.json#L7`, `packages/handle/package.json#L7`,
  `packages/pointer-events/package.json#L5`, `packages/react/xr/package.json` tanpa `version`).
  Yang bisa diverifikasi hanyalah **API**-nya: `createXRStore` + `<XR>` + `enterAR()`
  (`packages/react/xr/src/xr.tsx#L62-L64`, `packages/xr/src/store.ts#L634`). Klaim "v6" harus
  dibuktikan dari registry npm, bukan dari repo ini.
- `MISMATCH: "WebXR tidak jalan di iOS Safari"` → tidak ada kode yang membantah atau mendukung
  klaim platform itu; yang terbukti di kode: **tidak ada fallback non-WebXR**. Deteksi
  dukungan hanya `navigator.xr == null → sessionSupported = false`
  (`adopt/pmndrs-xr/packages/react/xr/src/hooks.ts#L86-L98`) dan `requestSession` langsung
  `navigator.xr.requestSession(...)` (`packages/xr/src/store.ts#L786-L796`). Artinya di perangkat
  tanpa `navigator.xr`, `enterAR()` menghasilkan `undefined` dan tidak ada jalur alternatif.
  Konsekuensi untuk kita: WebAR ponsel lintas-perangkat **tetap** butuh rencana B (kamera
  `<video>` + canvas 2D seperti di Batch 1 repo lain), jadi verdict cross-check #L40 "SKIP"
  tetap benar — tapi alasannya "tanpa fallback", bukan "tidak ada fitur AR".
- Persistent anchor **dimatikan**: seluruh blok `requestXRPersistentAnchor` /
  `loadXRPersistentAnchor` / `deleteXRPersistentAnchor` dikomentari di
  `adopt/pmndrs-xr/packages/xr/src/anchor.ts#L15-L60` dan hook-nya dikomentari di
  `packages/react/xr/src/anchor.tsx#L21-L43`. Jadi label yang "menetap" antar-sesi tidak
  tersedia lewat API ini.
- Anchor/hit-test bergantung pada fitur perangkat: `anchors`, `hitTest`, `planeDetection`
  hanya masuk `optionalFeatures` (`adopt/pmndrs-xr/packages/xr/src/init.ts#L145-L148`), jadi
  sesi bisa berhasil tanpa fitur itu — kode pemanggil wajib menangani `undefined`
  (`hit-test.ts#L57-L59` mengembalikan `undefined` bila `requestHitTestSource` tidak ada).
- `emulate` menarik `iwer` + `@iwer/devui` sebagai **dependency runtime**, bukan devDependency
  (`adopt/pmndrs-xr/packages/xr/package.json#L33-L36`) — menambah bobot bundel bila tidak
  di-tree-shake.
- Test sangat tipis: 3 file spec untuk 15.751 baris `src`. Jangan menganggap perilaku
  hit-test/anchor teruji.
- Tidak ada `Dockerfile`, tidak ada server; ini library murni browser (WebGL + WebXR).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | **TIDAK DITEMUKAN** `process.env` / `import.meta.env` di seluruh `packages/*/src` |

Persyaratan eksternal (bukan env var, tapi wajib): browser dengan **WebXR Device API**
(`navigator.xr`, `packages/xr/src/store.ts#L786-L796`), konteks aman HTTPS untuk sesi AR
(`examples/handheld-ar/vite.config.ts#L1-L10` memakai `basicSsl`), `@react-three/fiber >=8` +
`react >=18` + `three` sebagai peer (`packages/react/xr/package.json#L26-L32`), dan WebGL.
Tidak ada DB, port, atau service jaringan.

VERDICT: **ADOPT WITH ADAPTATION** (hanya jika WebAR benar-benar dipilih) — API
`createXRStore`/`XR`/`XRDomOverlay`/hit-test ada dan contoh ponselnya 31 baris, tapi tidak ada
fallback untuk browser tanpa WebXR dan SSR Next.js perlu penanganan khusus.
File paling berguna: `adopt/pmndrs-xr/examples/handheld-ar/app.tsx`.

## Batch 1 — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| `google-gemini-starter-applets` | ADOPT WITH ADAPTATION | Apache-2.0 | SDK `@google/generative-ai@0.21` dipanggil dari browser; output JSON tanpa `responseSchema` (`adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L125-L149`) | `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx` |
| `google-gemini-cookbook` | REFERENCE ONLY | Apache-2.0 | tidak ada `package.json`/entry point; pin SDK berbeda-beda (2.30.0 / 1.30.0 / 1.4.0) | `adopt/google-gemini-cookbook/quickstarts-js/Get_Started.js` |
| `darknecrocities-GeminiHackathon-Crowdsense-` | DO NOT COPY (no license) | **TIDAK ADA FILE LICENSE** | hak cipta default: nol file boleh disalin; Gemini-nya juga bukan vision (teks metrik saja) | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/services/trackingService.ts` (baca saja) |
| `pmndrs-xr` | ADOPT WITH ADAPTATION | MIT | tidak ada fallback non-WebXR (`navigator.xr` wajib) + `createXRStore` menyentuh `document` saat modul dievaluasi → perlu `ssr:false` | `adopt/pmndrs-xr/examples/handheld-ar/app.tsx` |

## Uji Klaim Riset (ringkas)

| # | klaim | sumber | hasil | bukti |
|---|---|---|---|---|
| 1 | parser koordinat `box_2d` skala 0–1000 di `spatial/src/Prompt.tsx` | `docs/adopt-cross-check.md#L30` | **VERIFIED** | `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L65`, `#L150-L164` |
| 2 | "response schema dideklarasikan" (brief) | brief batch-1 | **TIDAK DITEMUKAN DI KODE** | nol `responseSchema`/`responseMimeType`; hanya `JSON.parse` (`.../spatial/src/Prompt.tsx#L146-L149`) |
| 3 | ada pemakaian kamera/WebXR | brief batch-1 | **TIDAK DITEMUKAN** (WebXR); kamera hanya `getDisplayMedia` yang tersembunyi | `.../spatial/src/ScreenshareButton.tsx#L27-L33`, `.../SideControls.tsx#L58-L69` |
| 4 | cookbook = "konsep sudah tercakup #5" | `docs/adopt-cross-check.md#L41` | **MISMATCH** | `box_3d` 9 angka (`examples/Spatial_understanding_3d.ipynb#L3159`) + `response_format` schema (`quickstarts-js/Get_Started.js#L463-L467`) tidak ada di #5 |
| 5 | `CameraFeed` + canvas overlay + EMA dari Crowdsense | `docs/open-source-adoption-research.md#L200` | **VERIFIED** | `.../components/CameraFeed.tsx#L620-L621`, `.../services/trackingService.ts#L97-L101` |
| 6 | "Gemini vision call" di Crowdsense | brief batch-1 | **MISMATCH** — tidak ada gambar dikirim; hanya string metrik | `.../services/geminiService.ts#L21-L30`, `#L132-L142` |
| 7 | "YOLO/ML pipeline" di Crowdsense | brief batch-1 | **VERIFIED (parsial)** — `yoloService.ts` ada tapi dead code; yang jalan MediaPipe tflite | `.../services/yoloService.ts#L152-L206` vs `.../components/CameraFeed.tsx#L333` |
| 8 | hardcoded keys di Crowdsense | brief batch-1 | **TIDAK DITEMUKAN** — pakai `import.meta.env`; yang hardcoded IP/URL | `.../services/geminiService.ts#L7-L11`, `.../rtsp-proxy.cjs#L6` |
| 9 | repo tanpa LICENSE → tidak boleh disalin | `docs/adopt-cross-check.md#L12` | **VERIFIED** | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/package.json#L1-L25` (tanpa `license`), tanpa file `LICENSE` di root |
| 10 | `@react-three/xr` memakai `XR`/`createXRStore` | brief batch-1 | **VERIFIED (API)**; klaim "v6" **TIDAK DITEMUKAN** (semua paket `version: 0.0.0`) | `adopt/pmndrs-xr/packages/react/xr/src/xr.tsx#L62-L64`, `packages/xr/src/store.ts#L440` |
| 11 | WebXR tidak jalan di iOS Safari | `docs/adopt-cross-check.md#L40` | **TIDAK DAPAT DIVERIFIKASI DARI KODE** (fakta platform); yang terbukti: tidak ada fallback non-WebXR | `packages/react/xr/src/hooks.ts#L90-L91`, `packages/xr/src/store.ts#L786-L796` |
