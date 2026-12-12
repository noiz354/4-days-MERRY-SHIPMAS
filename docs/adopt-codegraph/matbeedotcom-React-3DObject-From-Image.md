# matbeedotcom-React-3DObject-From-Image

**Niche:** Prototipe "image → 3D object" end-to-end: teks → gambar (ComfyUI lokal) → segmentasi objek (SAM2 di Flask + CUDA) → klik mask → layanan menghasilkan model 3D (GLB) → render di React Three Fiber. Ini demo eksperimental yang merangkai tiga backend AI, bukan library atau produk. Target: eksperimen pipeline generatif 3D.

**Stack:** TypeScript/React (Vite-style), `@react-three/fiber` + `drei` + `three`, `axios`, `lodash/debounce`, klien ComfyUI; backend Python: Flask, SAM2 (`sam2_hiera_large`), OpenCV, NumPy, SciPy, CUDA.

**Entry point:** `src/App.tsx:20` → `App` (state gambar/mask/parameter URL), merender `Scene3D` (`src/Scene3D.tsx:60`). Backend: `service/sam_segmentation_service.py:15` Flask `app`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `App` | `src/App.tsx:20-63` | Orkestrasi UI; baca `minScore/maxMasks/iouThreshold/minAreaRatio` dari query string (`:33-44`) |
| `handleImageGeneration` | `src/App.tsx:46-63` | `generateImage(prompt)` → fetch blob → data URL → `ImageData` |
| `drawPointsOnCanvas` | `src/App.tsx:122` | Menampilkan titik prompt segmentasi di canvas |
| `generateImage` | `src/comfyUIService.ts:7-56` | Workflow ComfyUI hardcoded (KSampler, checkpoint `realcartoonXL_v6`) |
| `segmentImage` | `src/segmentationClient.ts:10-32` | POST `/segment` dengan `point_coords`, label foreground |
| `sam2_model`/`predictor` | `service/sam_segmentation_service.py:19-23` | Load SAM2 dari path absolut + `cuda` |
| `segment_image` / `generate_model` | `service/sam_segmentation_service.py:25-33` | Endpoint Flask `/segment`, `/generate-model` |
| `generateModelFromImage` | `src/imageToModelService.ts:3-23` | POST `/generate-model`, balikan `ArrayBuffer`, deteksi error JSON |
| `Scene3D` / `Model` | `src/Scene3D.tsx:13-17,19-58,60` | Canvas R3F; auto-fit kamera, normalisasi material `MeshStandardMaterial` |

**Alur kerja singkat:**
1. `App` membaca hyperparameter dari URL (`App.tsx:33-44`).
2. `handleImageGeneration` memanggil ComfyUI (`comfyUIService.ts:7`), mengambil URL gambar terakhir.
3. Gambar dikonversi ke `ImageData` di canvas, user klik titik → `points`.
4. `segmentImage` mengirim base64 + titik ke Flask; SAM2 mengembalikan `masks` (float + binary 2D array).
5. `Scene3D` menampilkan mask; klik mask memilih objek (`Scene3D.tsx:61`).
6. `generateModelFromImage` meminta GLB; `Model` memuat via `useGLTF`, memusatkan scene, menyeragamkan material (`:23-55`).

**Yang menarik / gotcha:**
- Path checkpoint absolut milik developer (`sam_segmentation_service.py:19`: `/home/acidhax/dev/Grounded-SAM-2/...`) dan `device="cuda"` hardcoded — tidak bisa jalan di mesin lain tanpa edit.
- ComfyUI dipanggil ke `http://localhost:5173/ComfyBackendDirect` dengan workflow node hardcoded (`comfyUIService.ts:5-51`); model & prompt negatif spesifik satu setup.
- Mask dikirim sebagai array 2D penuh lewat JSON — boros bandwidth/memori untuk gambar besar.
- CORS ditangani manual per-endpoint (`sam_segmentation_service.py:27-31`), hanya `Content-Type`; mudah patah untuk header lain.
- Nol test; error handling hanya `console.error` + rethrow, dan `alert`/UI error tidak konsisten.
- `Model` menimpa semua material menjadi `MeshStandardMaterial` (`Scene3D.tsx:44-54`) — tekstur asli sebagian hilang.

**Relevansi untuk Family Travel Co-Pilot:** Abaikan untuk produksi; terlalu banyak dependensi GPU/AI lokal dan hardcoded. Yang bisa ditiru hanya pola UI "klik objek → detail 3D" (R3F + auto-fit kamera) bila suatu saat perlu preview destinasi 3D.
