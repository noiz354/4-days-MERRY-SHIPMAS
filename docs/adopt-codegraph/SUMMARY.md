# SUMMARY — Peta Niche 59 Repo `adopt/*` (berbasis codegraph)

Metode: tiap repo punya `.codegraph/`, dijelajahi lewat `codegraph explore` oleh 6 subagent
paralel (4–6 query/repo, output dipotong). Setiap file repo bersitasi `file:line` dari output
codegraph. README tidak dipakai sebagai bukti. Kontrak kerja: `_BRIEF.md`.

Cakupan: 59/59 repo → `docs/adopt-codegraph/<repo>.md` (31–37 baris per file, 2.140 baris total).
Temuan yang mengejutkan (dicek langsung ke filesystem): `vercel-ai-sdk-rag-starter` **tidak**
berisi kode RAG; `aadilkhalifa-virtual-try-on` bukan try-on melainkan pengukur ukuran sepatu;
`craftwork-design-mcp` tidak berisi kode sama sekali (0 node).

---

## 1. AI / LLM / Agent (paling relevan untuk target Next.js + AI SDK)

| Repo | Niche |
|---|---|
| vercel-ai-chatbot | Template chatbot produksi: `streamText` + tool Zod + resume stream + artefak |
| vercel-ai-sdk-rag-starter | **Skeletal**: hanya tabel `resources` + `createResource`, tanpa embedding/chat |
| 0xhav0c-Feed2040 | RSS reader self-host + ringkasan LLM + digest Telegram multi-tenant (Telegraf per user) |
| David-Pjs-Aide | Asisten suara pasar kerja informal: tool agen + payout Monnify dengan guard dua fase |
| buildsense-ai-sumi | Editor kolaboratif: agent mengusulkan edit per-blok → approval + layer A2UI |
| darknecrocities-GeminiHackathon-Crowdsense- | YOLO ONNX di browser → `CrowdMetrics` → Gemini structured output (prakiraan + countermeasure) |
| PankajKumardev-ai-voice-agent | Speech-to-speech realtime: Whisper-Groq STT → Groq LLM → Edge TTS via WebSocket |
| bentwnghk-speakAI | SaaS latihan speaking: skor pronunciation + feedback AI + kredit + pool 20 key Azure TTS |
| grammyjs-grammY | Framework bot Telegram: `Composer` middleware + context menyempit per filter |
| lobehub-lobe-tts | Hooks TTS multi-provider dengan pemecahan teks per segmen + stream player |
| nakasyou-ai-fallback | Library Deno: pilih model per-call lewat skor mengambang (0.7/1.5), tanpa state |
| remorses-ai-fallback | `FallbackModel` sticky: failover + reset pointer setelah 3 menit |
| OpenRouterTeam-ai-sdk-provider | Provider AI SDK untuk OpenRouter: 7 jenis model, normalisasi reasoning/usage |
| Arize-ai-openinference | Semantic conventions + instrumentor OTel untuk tracing LLM (Py/JS/Java) |
| Arize-ai-phoenix | Server observability/eval LLM self-host (FastAPI+GraphQL, OTLP, span→dataset→eksperimen) |
| google-gemini-cookbook | Galeri resep Gemini + tooling notebook sendiri (`nblint`, `nb_tester`) |
| google-gemini-starter-applets | Applet mini per fitur; pola `uploadFile`+polling dan function-calling→render peta |
| huggingface-transformers.js-examples | Galeri Transformers.js: worker singleton, dtype per submodel, `TextStreamer` |
| craftwork-design-mcp | **Tanpa kode** (README + JSON saja) |

## 2. Visi / ML di browser

| Repo | Niche |
|---|---|
| Hyuto-yolov8-seg-onnxruntime-web | YOLOv8-seg di browser, NMS di dalam model ONNX + OpenCV |
| Hyuto-yolov8-seg-tfjs | Versi TFJS: segmentasi gambar/video realtime, NMS & proto-mask di JS |
| nomi30701-yolo-multi-task-onnxruntime-web | Dispatch detect/pose/seg, jalur NMS vs end2end, dua worker |
| nomi30701-yolo-object-detection-onnxruntime-web | Versi detect-only, pipeline lebih sederhana |

## 3. AR / WebXR / 3D

| Repo | Niche |
|---|---|
| google-xrblocks | SDK AI+XR: `Core` singleton + `Script` lifecycle, DI registry, depth/physics/UI, simulator |
| pmndrs-xr | Monorepo framework WebXR three.js (vanilla + React), satu store sesi, layer, hit-test |
| cynthiachiu-3D-WebXR-Furniture | Demo taruh furnitur GLB di lantai nyata: hit-test + reticle dalam satu `App.js` |
| AndrewHartAR-ARKit-CoreLocation | Library ARKit↔CoreLocation: node 3D pada koordinat GPS, konversi dua arah |
| BaidetskyiYurii-RoomPlanDemo | iOS RoomPlan: pindai ruangan → denah 2D SpriteKit → edit/export |
| coco3271-3DLidarScan | Scan properti LiDAR → dataset → Gaussian splat + viewer dollhouse Three.js |
| cyrildiagne-ar-cutpaste | Jembatan HP↔Photoshop: cut objek BASNet, paste via template matching `screenpoint` |
| GitUtk-AR-Menu | Menu restoran WebAR: foto → GLB (HF TRELLIS) → A-Frame/AR.js/model-viewer |
| morhenny-ar-navigation | Android: resolusi ARCore Geospatial Cloud Anchor + rute JSON dari Room |
| rcj9719-ar-indoor-navigation | Indoor wayfinding tanpa ARCore: OCR papan → zona, panah canvas + pedometer |
| taherfattahi-VebkoArRemoteAssistance | Remote assistance AR: WebRTC 1:1 + anotasi gambar di atas Vuforia image target |
| TBXark-Ruler | iOS AR meteran: ukur panjang & luas dari point cloud (plane fit) |
| jeeliz-jeelizGlassesVTOWidget | Demo integrasi widget try-on kacamata; inti di bundle pihak ketiga |
| matbeedotcom-React-3DObject-From-Image | Prototipe image→3D: ComfyUI + SAM2 (Flask/CUDA) + React Three Fiber |

## 4. UI / Design system / Registry komponen

| Repo | Niche |
|---|---|
| shadcn-ui-ui | Monorepo registry; CLI menyalin source, 4 basis paralel (radix/base/aria/ui-sdk) |
| shadcnblocks-kibo | Komponen "advanced" (kanban, color picker, cursor) via registry + route MCP |
| untitleduico-react | Port React Untitled UI: token warna semantik + react-aria (bukan cva/radix) |
| irsyadadl-intentui | Katalog React Aria + Tailwind, registry pull + validator skill agent |
| keenthemes-reui | Blok aplikasi bisnis (calendar/gantt/signature), kembaran base+radix, customizer tema |
| imskyleen-animate-ui | Registry komponen shadcn/Radix + Vue beranimasi, distribusi copy-in via CLI |
| codse-animata | Library komponen animasi copy-paste + registry docs (migrasi Next → TanStack Start) |
| audiocn-ui | Registry komponen UI audio (knob/fader/mixer/waveform) dengan semantik dB taper |
| emilkowalski-sonner | Library toast React: pub/sub singleton + replay, swipe dampening |
| lobehub-fluent-emoji | Komponen React + resolver URL CDN Fluent Emoji, aset di paket eksternal |
| microsoft-fluentui-emoji | Repo aset emoji + 2 script Python validator metadata/skintone |

## 5. PWA / Notifikasi / Web platform

| Repo | Niche |
|---|---|
| binwiederhier-ntfy | Server notifikasi pub-sub produksi (Go): topic, 4 transport, cache replay, drain mode |
| web-push-libs-web-push | Library Web Push: aes128gcm + VAPID + POST push service |
| david-randoll-push-notification-nextjs | Referensi Web Push di Next: izin→SW→subscribe VAPID, quirk iOS/Brave, 410 |
| smarts-uz-js-next-pwa-serwist | Galeri fitur PWA Next+Serwist: navigation preload, periodic sync, share target |
| jorisre-react-screen-wake-lock | Hook ~90 baris Screen Wake Lock + reacquire saat tab visible |

## 6. Skill agent

| Repo | Niche |
|---|---|
| scrolltide-ai-studio-skill | Skill: mulai dari build nyata → rebrand → cek screenshot di checkpoint scroll |
| scrolltide-components-skill | Skill: satu komponen fisik + cek semua state + tolak CSS global |
| scrolltide-shaders-skill | Skill: shader WebGL2 loop tertutup pada `u_progress`, seam diukur numerik |

## 7. Lain-lain

| Repo | Niche |
|---|---|
| kud-planning-poker | Planning poker realtime PartyKit/Durable Object + fitur game/snack/rage arena |
| sky-map-team-stardroid | Planetarium Android; v1 Java/GLSurfaceView + v2 KMP/Compose berbagi `SkyMapScreen` |
| aadilkhalifa-virtual-try-on | **Bukan try-on**: pengukur ukuran sepatu dari foto kaki di atas kertas A4 (Flutter+Flask) |

---

## Implikasi untuk Family Travel Co-Pilot

1. **Ambil pola, bukan paket**: `vercel-ai-chatbot` (stream + tools + resume), `buildsense-ai-sumi`
   (usulan edit → approval), `binwiederhier-ntfy` (topic + replay cache).
2. **Hindari**: `vercel-ai-sdk-rag-starter` (skeletal untuk RAG), `craftwork-design-mcp` (tanpa kode).
3. **Fallback model**: `remorses-ai-fallback` (sticky, sederhana) vs `nakasyou-ai-fallback` (skor
   per-call, lebih aman multi-tenant).
4. Rujukan versi/dependensi lintas repo sudah ada di `docs/adopt-audit/SUMMARY.md` — dokumen ini
   sengaja tidak mengulanginya.
