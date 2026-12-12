# darknecrocities-GeminiHackathon-Crowdsense-

**Niche:** "CrowdSense" — dashboard keselamatan kerumunan: kamera (webcam / file / IP cam / simulasi) dijalankan melalui YOLO ONNX di browser, dihitung jadi metrik kerumunan (kepadatan, flow, agitation, panic index), lalu Gemini diminta **prakiraan 90 detik ke depan + countermeasure** lewat structured output. Targetnya operator keamanan venue/event. Posisinya **aplikasi hackathon** (satu halaman React), bukan library.

**Stack:** React 19 + Vite + TypeScript · `@google/genai` (Gemini, model `gemini-3-flash-preview`) · `onnxruntime-web` 1.20.1 (WASM, dimuat CDN) untuk YOLO · `JSMpeg` untuk IP cam MPEG-TS · Web Audio API untuk level suara.

**Entry point:** `App.tsx` (komponen root, merender `CameraFeed`, `AnalyticsPanel`, `Sidebar`, `ChatInterface`, `ModelManager`, `GeoMap`, `CountermeasureChecklist`) · service `services/geminiService.ts:5` `GeminiService` · `services/yoloService.ts` `yoloService` (singleton).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `CrowdMetrics` | types.ts:23-35 | kontrak metrik: peopleCount, density, flowRate, avgVelocity, stampedeProbability, agitationLevel, panicIndex |
| `Detection` | types.ts:16-21 | `box_2d: [ymin,xmin,ymax,xmax]` + label + confidence |
| `AudioService` | services/audioService.ts:7-... | analyser node mikrofon/element → dB ternormalisasi |
| `loadModelFromUrl` / `loadModel` | services/yoloService.ts:40-83 | fetch ONNX → `ort.InferenceSession.create` WASM |
| `runInference` | services/yoloService.ts:85-110 | canvas → Float32 tensor CHW → `session.run` |
| `getStrategicFeedback` | services/geminiService.ts:15-... | prompt + `responseSchema` JSON → AIReasoning |
| `generateShiftReport` | services/geminiService.ts:96 | laporan agregat per shift |
| `CameraFeed` | components/CameraFeed.tsx | ambil frame, capture+analyze, overlay, deteksi zona terlarang |

**Alur kerja singkat:**
1. User memilih sumber (`webcam`/`file`/`ipcam`/`simulation`) di `CameraFeedProps.sourceType` (components/CameraFeed.tsx:15-20); webcam lewat `getUserMedia` dan langsung menyalakan `audioService.startFromMicrophone()` (components/CameraFeed.tsx:98-122).
2. Tiap interval, `captureAndAnalyze` menarik frame ke canvas dan (kecuali mode simulasi) memanggil YOLO (components/CameraFeed.tsx:286-298).
3. `runInference` letterbox ke ukuran model, normalisasi /255, membuat `ort.Tensor([1,3,w,h])`, lalu `processOutput` + `nonMaxSuppression` (services/yoloService.ts:85-110).
4. Deteksi diagregasi jadi `CrowdMetrics` (termasuk `agitationLevel`, `panicIndex`, `stampedeProbability`) dan di-`onMetricsUpdate` ke App.
5. `getStrategicFeedback(metrics, detections)` mengirim ringkasan teks + skema JSON ke Gemini dan mengembalikan prediction/scenario/countermeasures/alerts (services/geminiService.ts:15-43).

**Yang menarik / gotcha:**
- Dua model AI dengan peran tegas: YOLO **hanya** menghasilkan kotak+label, semua penalaran/risk scoring diserahkan ke LLM dengan prompt peran "Crowd Dynamics Safety Commander" (services/geminiService.ts:21-30). Pola murah untuk prototipe, tapi berbahaya untuk keputusan keselamatan nyata.
- Ada **mode simulasi** yang melewati model sepenuhnya (`runSimulation`, components/CameraFeed.tsx:289-292) dan `mockDetections` di services/yoloService.ts:208 — demo bisa jalan tanpa model.
- Model dimuat dari URL manual (`loadModelFromUrl`) lewat UI `ModelManager`, bukan bundel; `ort.env.wasm.wasmPaths` menunjuk CDN jsdelivr dan `simd=false, numThreads=1` (services/yoloService.ts:64-69) → jalan lambat tapi stabil di browser apa pun.
- Tidak ada test sama sekali; API key dari `import.meta.env.VITE_GEMINI_API_KEY` dan hanya `console.warn` bila kosong (services/geminiService.ts:6-10).

**Relevansi untuk Family Travel Co-Pilot:** tiru pola **"detektor murah + LLM untuk narasi/risk scoring dengan responseSchema"** — persis yang dibutuhkan untuk ringkasan kondisi perjalanan (mis. cuaca/keramaian → saran). Abaikan pipeline crowd-safety-nya.
