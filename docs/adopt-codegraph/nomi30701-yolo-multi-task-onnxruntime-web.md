# nomi30701-yolo-multi-task-onnxruntime-web

**Niche:** Versi "multi-task" dari demo YOLO onnxruntime-web milik author yang sama: satu app menangani **detect, pose, dan segmentation** (plus varian end-to-end tanpa NMS) berdasarkan `config.task`, termasuk model custom dan pemrosesan file video. Targetnya orang yang butuh satu contoh front-end untuk banyak kepala output YOLO — bukan library, seluruh kode di `src/`.

**Stack:** React + Vite, `onnxruntime-web` di dalam Web Worker (module worker), `opencv-js` untuk `cv.Mat`, Canvas 2D. Tanpa test.

**Entry point:** `src/App.jsx:33` → `App`; render subkomponen `ImageDisplay`, `ModelStatus`, `SettingsPanel`, `ResultsTable`, `ControlButtons` (dynamic-dispatch dari codegraph).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `inferencePipeline` | `src/utils/inference-pipeline.js:11-90+` | preprocess → `session.run` → dispatch postProcess per `config.task` |
| `postProcessDetect` / `postProcessDetectEnd2End` | `src/utils/inference-pipeline.js:163` (+ end2end di sekitarnya) | cabang NMS vs output end-to-end |
| `postProcessPose` / `postProcessPoseEnd2End` | `:271`, `:323` | keypoint extract, dua format output |
| `postProcessMask` | `:531` | decode mask proto → ImageData |
| `applyNMS` | `src/utils/process-util.js:161` | NMS dipakai 2 tempat |
| `renderOverlay` | `src/utils/render-overlay.js:35-66` | dispatch gambar per task (pose / seg / detect) |
| `SKELETON` | `src/utils/render-overlay.js:3-23` | 19 edge skeleton 17-keypoint (indeks ala COCO) |
| `drawPoseEstimation` | `src/utils/render-overlay.js:134` | gambar keypoint + garis skeleton |
| `SettingsPanel` | `src/components/SettingsPanel.jsx:3` | UI threshold/task/model |
| `useInferenceWorker` / `useWebcam` / `useVideoProcessWorker` | `src/hooks/useInferenceWorker.js:3`, `src/hooks/useWebcam.js:3-45`, `src/hooks/useVideoProcessWorker.js:3` | 3 hook, 2 worker |
| `handleInferenceResult` | `src/App.jsx:68-97` | render overlay + set `inferenceTime` + buka gate frame |
| `handleModelLoadError` | `src/App.jsx:109-116` | status merah saat load model gagal |

**Alur kerja singkat:**
1. `loadModel` (`src/App.jsx:161+`) kirim `LOAD_MODEL` + `DEFAULT_MODEL_CONFIG` ke inference worker.
2. Video/webcam frame → worker → `inferencePipeline` (`inference-pipeline.js:11`): `cv.Mat` → `preProcessImage` (kembalikan `xRatio`,`yRatio`, `:25-30`).
3. `session.run({images})`; nama output dibaca dinamis dari `session.outputNames` — `output1` hanya diambil kalau ada (`:37-42`), dipakai segmentation.
4. `switch (config.task)` di `:47-80`: detect→`postProcessDetect`/`End2End`, pose→`postProcessPose`/`End2End`, seg→`postProcessSegment*` (butuh `output1`).
5. Worker balas `RESULT` → `renderOverlay(results, maskImageData, ctx, DEFAULT_MODEL_CONFIG.task, classes)` (`App.jsx:81-87`) → `isProcessingRef = false` (`:96`).
6. Mode video: `onConfig` (`src/utils/video-process-worker.js:27`) menerima config, hasil diunduh sebagai `processed_video.mp4` (`App.jsx:122-130`).

**Yang menarik / gotcha:**
- Lebih matang dari versi single-task: ada `handleModelLoadError` (`App.jsx:109-116`) dan cleanup tensor eksplisit (`matsToDelete`, `inputTensor`, `outputs`, `:12-16`).
- `renderOverlay` dideklarasikan `async` (`render-overlay.js:35`) tapi dipanggil tanpa `await` di `App.jsx:81` — fire-and-forget, error render tidak tertangkap.
- Task yang dipakai untuk menggambar diambil dari `DEFAULT_MODEL_CONFIG.task` (`App.jsx:85`), bukan dari `config` model yang sedang aktif — ganti model bertask beda bisa salah gambar.
- `postProcessX` dan `postProcessXEnd2End` adalah implementasi paralel (NMS vs end-to-end); `applyNMS` dipanggil dari 2 tempat di pipeline (`process-util.js:161`), jadi logika NMS terduplikasi antar cabang.
- Nol test: semua blast-radius "no tests found within 3 caller hops".

**Relevansi untuk Family Travel Co-Pilot:** Ambil pola "satu pipeline, dispatch per `task`, dua jalur NMS/end2end, output tensor dibaca by-name"; hindari ketergantungan menggambar pada konstanta default. Bedanya dengan `nomi30701-yolo-object-detection-onnxruntime-web`: yang itu hanya detect dan lebih sedikit guard.
