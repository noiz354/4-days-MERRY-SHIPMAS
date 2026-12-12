# google-xrblocks

**Niche:** SDK JavaScript/TypeScript untuk memprototipe aplikasi **AI + XR** di web: satu engine singleton (`core`) + siklus hidup `Script` mirip `MonoBehaviour` Unity, dengan subsistem siap pakai (depth mesh, physics Rapier, deteksi objek/face/plane, UI panel spasial, Gemini). Targetnya developer yang ingin demo XR di Chrome Android XR tanpa membangun engine sendiri. Posisi: **library npm nyata** (`build/xrblocks.js` + addon), bukan contoh.

**Stack:** TypeScript strict + three.js (peer dep `^0.186`) · Rolldown bundler · Vitest (test kolokasi `*.test.ts`) · Oxlint + Prettier · `@google/genai`, `@mediapipe/*`, Rapier, `@pmndrs/uikit`, Lit sebagai deps eksternal · desktop simulator untuk jalan tanpa headset.

**Entry point:** barrel `src/xrblocks.ts` (semua simbol publik) · `src/core/Core.ts` (singleton, dipanggil `xb.init(options)`) · `src/core/Script.ts` (base class aplikasi) · `src/core/Options.ts` (chainable `enable*()`).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `Core` | src/core/Core.ts | singleton renderer/camera/XR session + frame loop + DI `Registry` |
| `Registry.register` | src/core/components/Registry.ts:14 | dependency injection; 8 pemanggil (Depth, ModelLoader, Core) |
| `WorldOptions` / `MeshDetectionOptions` | src/world/WorldOptions.ts:13; src/world/mesh/MeshDetectionOptions.ts:4 | konfigurasi subsistem world (45 pemanggil) |
| `MeshDetector` → `DetectedMesh` | src/world/mesh/MeshDetector.ts:18; src/world/mesh/DetectedMesh.ts:11 | deteksi mesh/objek nyata → objek 3D |
| `DepthMesh` + `DepthMeshRaycaster` | src/depth/DepthMesh.ts; src/depth/DepthMeshRaycast.ts:20 | depth API → mesh + raycast |
| `HitRegistry.register` | src/interaction/HitRegistry.ts:42 | pemetaan hit-test XR → handler objek |
| `UIPanel` | src/ui/components/UIPanel.ts:17 | panel UI spasial (72 pemanggil di templates/samples) |
| `SimulatorControlMode` / `SimulatorPointerLockMode` | src/simulator/controlModes/*.ts:35-44 | kontrol desktop simulator (ada `SimulatorControls.test.ts`) |
| `BrowserApiKeyPrompt` | src/ai/BrowserApiKeyPrompt.ts:286 | prompt API key Gemini di browser (test: `src/ai/Gemini.test.ts`) |

**Alur kerja singkat:**
1. App membuat subclass `xb.Script` dengan `init()`/`update()` (templates/08_scene_understanding/main.js:4-7).
2. Di `init`, susun UI dari primitif (`xb.UIText`, `xb.UIButton`, `xb.UICard`) dengan gaya flexbox (templates/08_scene_understanding/main.js:11-50).
3. Daftarkan script lewat `xb.add(new MyScript())`, lalu `xb.init(options)` membangun seluruh subsistem dan menjalankan frame loop (src/core/Core.ts, src/core/Options.ts).
4. Subsistem mengambil dependensi lewat `core.registry`/`static dependencies`, bukan global (src/core/components/Registry.ts:14).
5. Input XR masuk lewat `HitRegistry`/`Interaction`, UI lewat `UIPanel` + backend uikit (src/interaction/HitRegistry.ts:42, src/ui/internal/UIKitBackend.ts).
6. AI: `src/ai/AI.ts` memakai `getSessionApiKey`/`promptForApiKey`, ditujukan untuk prototipe (`?key=`/`keys.json`), bukan produksi.

**Yang menarik / gotcha:**
- Disiplin "**hanya panggil API yang ada**": semua simbol publik wajib lewat `src/xrblocks.ts`; komentar di AGENTS.md menyebut API halusinasi sebagai penyebab utama app rusak. Ini praktik yang layak ditiru untuk SDK apa pun yang dipakai LLM.
- Dual-target sejak awal: kode yang sama jalan di WebXR dan **desktop simulator** lewat `enableAutomationMode()`/`?xrAutomation=1` — bukan fitur tambahan, tapi jalur uji utama.
- Test sangat luas dan kolokasi (`src/depth/Depth.lifecycle.test.ts`, `src/interaction/HitRegistry.test.ts`, `src/simulator/SimulatorControls.test.ts`), kontras dengan 4 repo sebelumnya yang nol test.
- Ada tooling sendiri: `tools/check-bundle-imports.js:156` memverifikasi bundle tidak menarik import terlarang, `tools/profile.js:485` untuk profiling — tanda proyek ini dipakai produksi.

**Relevansi untuk Family Travel Co-Pilot:** abaikan untuk sekarang (XR di luar scope). Ambil dua praktik: barrel export tunggal sebagai kontrak API, dan simulator/automation mode sebagai jalur uji tanpa perangkat.
