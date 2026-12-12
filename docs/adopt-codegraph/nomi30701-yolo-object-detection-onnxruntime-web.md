# nomi30701-yolo-object-detection-onnxruntime-web

**Niche:** Demo web (Vite + React) yang menjalankan YOLO object detection sepenuhnya di browser lewat ONNX Runtime Web, dari webcam maupun file video, dengan overlay canvas dan panel deteksi. Targetnya orang yang mau contoh "upload model `.onnx` sendiri lalu deteksi langsung tanpa server". Ini contoh/demo app, bukan library — tidak ada API publik, semua di `src/`.

**Stack:** React (JSX, hooks) + Vite; `onnxruntime-web` (via worker), `@techstark/opencv-js` untuk `cv.Mat`, Canvas 2D untuk overlay; NMS+IoU ditulis sendiri.

**Entry point:** `src/App.jsx:31` → komponen `App`; memuat model otomatis saat mount (`src/App.jsx:186-188`).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `inferencePipeline` | `src/utils/inference-pipeline.js:22-65` | ImageData → cv.Mat → preprocess → `session.run({images})` → postProcess → NMS |
| `postProcess` | `src/utils/inference-pipeline.js:71+` | ubah tensor output mentah jadi `{bbox, class_idx, score}` (+keypoint/mask) |
| `calculateIOU` / `applyNMS` | `src/utils/inference-pipeline.js:116`, `:143` | NMS manual, filter bbox bertumpuk |
| `renderOverlay` / `draw_object_detection` | `src/utils/render-overlay.js:9`, `:24` | gambar bbox+label ke canvas overlay |
| `useInferenceWorker` | `src/hooks/useInferenceWorker.js:3-39` | Worker module, routing `MODEL_LOADED` / `RESULT`, `terminate` saat unmount |
| `useWebcam` | `src/hooks/useWebcam.js:3-63` | `enumerateDevices`, trik minta izin untuk dapat label kamera, `openCamera` |
| `useVideoProcessWorker` / `processVideo` | `src/hooks/useVideoProcessWorker.js:3`, `:33` | pemrosesan file video di worker kedua |
| `loadModel` | `src/App.jsx:140-162` | pilih model custom atau path bawaan, kirim `LOAD_MODEL` ke worker |
| `handleInferenceResult` | `src/App.jsx:65-87` | clear overlay → `renderOverlay` → update `details` + `inferenceTime` → buka gate frame berikutnya |
| `processNextFrame` | `src/utils/video_process_worker.js:102` | loop per-frame untuk mode file video |

**Alur kerja singkat:**
1. `App` mount → `loadModel()` (`src/App.jsx:186-188`) menyusun `modelPath` dari `customModels` atau `${window.location.href}/models/<model>-<task>.onnx` (`:148-156`) lalu `postInferenceMessage({type:'LOAD_MODEL'})`.
2. `runInferenceLoop` memakai `requestAnimationFrame`, dijaga `isProcessingRef` agar tidak menumpuk frame (`src/App.jsx:191-236`).
3. Frame dikirim ke worker → `inferencePipeline` (`inference-pipeline.js:22-65`) memakai `preProcessImage` (xRatio/yRatio) lalu `session.run`.
4. Hasil difilter `postProcess` + `applyNMS` (`:44-58`), worker balas `RESULT`.
5. `handleInferenceResult` menggambar overlay dan set `isProcessingRef.current = false` (`App.jsx:65-87`), loop lanjut.

**Yang menarik / gotcha:**
- Error inference ditelan: `catch` hanya `console.error` dan return `[[], "0.00"]` (`inference-pipeline.js:61-63`) — UI menampilkan "0.00 ms" seolah sukses.
- Waktu inference dikembalikan sebagai **string** hasil `toFixed(2)` (`:60`), bukan number.
- `modelPath` dibangun dari `window.location.href` (`App.jsx:154`) — rapuh di bawah sub-path/router.
- Dua worker terpisah (inference vs video processing) berbagi `inferencePipeline` yang sama (`inference-pipeline.js:22` punya 3 caller di kedua worker) — satu pipeline, dua konteks.
- Tidak ada test sama sekali; semua entri blast-radius "no tests found within 3 caller hops".

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola "Worker + `isProcessingRef` gate + overlay Canvas" kalau butuh deteksi on-device ringan (mis. scan dokumen/tiket); jangan tiru penanganan error diam dan string timing.
