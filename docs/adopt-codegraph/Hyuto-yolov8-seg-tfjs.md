# Hyuto-yolov8-seg-tfjs

**Niche:** Demo React yang menjalankan **YOLOv8n-seg di browser dengan TensorFlow.js** (backend WebGL): mendukung gambar dan kamera/video realtime, menghasilkan bounding box + mask segmentasi per objek. Masalah yang dipecahkan: memberi implementasi referensi pasca-processing YOLOv8-seg murni di JS (`tf.tidy`, NMS, matmul proto-mask) tanpa ONNX runtime. Target: developer web yang ingin segmentasi on-device memakai TFJS; bentuknya contoh aplikasi (Vite/React), bukan library.

**Stack:** JavaScript + React (`src/App.jsx`), `@tensorflow/tfjs` + `@tensorflow/tfjs-backend-webgl`, model `yolov8n-seg_web_model/model.json` (`src/App.jsx:22,27`), `src/utils/labels.json`, canvas 2D (`src/utils/renderBox.js:6`), webcam helper (`src/utils/webcam`).

**Entry point:** `src/App.jsx:9` (`App`) → load model & orkestrasi; inti inferensi `src/utils/detect.js:49` (`detectFrame`), loop video `src/utils/detect.js:192` (`detectVideo`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `App` | `src/App.jsx:9` | `tf.ready()` → `tf.loadGraphModel` (`:26`) + warmup |
| `detectFrame` | `src/utils/detect.js:49` | Satu frame: preprocess → `executeAsync` → NMS → mask |
| `preprocess` | `src/utils/detect.js:15` | `tf.browser.fromPixels` → pad kanan/bawah → resizeBilinear → `/255` |
| `detectVideo` | `src/utils/detect.js:192` | Loop `requestAnimationFrame` per frame, dengan guard webcam tertutup (`:197`) |
| `detect` | `src/utils/detect.js:196` | Fungsi rekursif yang dijadwalkan ulang tiap frame |
| `renderBoxes` | `src/utils/renderBox.js:6` | Render box + label ke canvas |
| `Loader` | `src/components/loader.jsx:3` | Progress unduh model (dari `onProgress`, `App.jsx:29`) |
| `numClass` | `src/utils/detect.js:5` | Jumlah kelas dari `labels.json` |

**Alur kerja singkat:**
1. `App` (`:9`) memanggil `tf.ready()` lalu `tf.loadGraphModel(.../yolov8n-seg_web_model/model.json)` (`:26-27`), melaporkan progres, lalu **warmup** dengan tensor acak (`:36-37`).
2. `preprocess` (`:15`) ambil piksel, pad ke persegi (hanya kanan/bawah, `:24-28`), resize ke input model, normalisasi.
3. `detectFrame` (`:49`) mengambil `model.inputShape`/output shape dari graph (`:50-51`) dan menjalankan model.
4. Pasca-processing: box `[y1,x1,y2,x2]` (`:76-77`), skor & kelas via `max/argMax` (`:79-82`), `tf.image.nonMaxSuppressionAsync(boxes, scores, 500, 0.45, 0.2)` (`:84`).
5. Mask: slice koefisien (`:96`) × `transSegMask` via `matMul` (`:99`) → reshape → crop per box → overlay RGBA (`:104`), digambar dengan `renderBoxes`.
6. Mode kamera: `detectVideo` (`:192`) memanggil `detectFrame` dan menjadwalkan frame berikutnya lewat `requestAnimationFrame` (`:203-204`).

**Yang menarik / gotcha:**
- **Dua kali padding**: pad ke persegi lalu `resizeBilinear` ke bentuk model — pola sama dengan versi ONNX repo ini, tapi implementasinya murni TF ops (tidak butuh OpenCV).
- NMS dilakukan di JS dengan hardcode `maxBoxes=500, iou=0.45, score=0.2` (`:84`) — berbeda dari versi ONNX yang menaruh NMS di dalam model.
- Mask dihitung dengan `matMul` proto-mask dan crop manual dengan clamp indeks (`:124-140`) — rawan off-by-one, tidak ada test.
- Seluruh tensor dibungkus `tf.tidy` (`:18`, `:75`, `:79`, `:95`) kecuali `overlay` (`:104`) yang harus di-dispose manual — titik bocor memori yang mudah terlewat saat menambah fitur.
- Nol test dan nol TypeScript; kontrak shape (`[1,h,w,3]`, `inputShape`) diambil runtime dari model (`App.jsx:42`).

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola warmup + progress loading model (`App.jsx:29,36`) bila kelak ada fitur visi di klien; segmentasi itu sendiri tidak dibutuhkan co-pilot itinerary.
