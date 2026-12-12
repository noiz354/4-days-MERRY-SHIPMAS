# 11b — WebAR 3D Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `components/vision/WebArSpatialOverlay.tsx` dari probe-only menjadi scene three.js nyata (pola `pmndrs-xr/examples/handheld-ar`): bounding box 3D untuk deteksi terakhir + pin memori spasial, tetap di balik lazy boundary `dynamic(ssr:false)` + Power Feature `webar3d`, fallback Canvas 2D tanpa error.

**Architecture:** `WebArSpatialOverlay` (client, sudah ada) memuat chunk scene via `next/dynamic` hanya saat mode `webar` aktif, Power Feature ON, **dan** `navigator.xr.isSessionSupported("immersive-ar") === true`. Chunk scene (`WebArScene.tsx`) membuat `createXRStore()` dari `@react-three/xr`, me-render `<Canvas>` tiga.js dengan `<XR store>` berisi box hologram per deteksi + pin memori dari `getTripMemories`. Tombol "Enter AR" memanggil `store.enterAR()`. Di desktop tanpa WebXR komponen me-render `null` — Canvas 2D overlay di `CameraViewport` tidak pernah terganggu.

**Tech Stack:** `@react-three/xr` 6.6.32, `three` 0.187.0, `@react-three/fiber` 9.8.2 (sudah terinstall), `next/dynamic` ssr:false. Sumber adopt: `adopt/pmndrs-xr` (checkout utama, untracked — dibaca, tidak diimpor), referensi `adopt/google-xrblocks`, `adopt/cynthiachiu-3D-WebXR-Furniture`.

**Spec:** `docs/prompts/pages/11-trip-vision.md` §4–§5, `docs/architecture-critique-webar.md` §2/§5, `docs/prompts/STACK-CONTRACT.md` §4/§8.0, ADR-0001/0002/0004. Server verifikasi unik task11: app `:3918`, mock `:4011`.

## Revisions (wajib, sebelum coding)

1. **Proyeksi perspektif nyata di modul terpisah.** `lib/vision-geometry.ts` sudah 169 baris — jangan didorong melewati 180. Buat `lib/webar-projection.ts` (≤60 baris) + `tests/webar-projection.test.mjs`:
   - `fovDeg = 50`, `aspect` dari `frameSize` (default `4/3`).
   - `viewH = 2 * depth * tan((fovDeg/2) * π/180)`, `viewW = viewH * aspect`.
   - `centerX = (xmin+xmax)/2000`, `centerY = (ymin+ymax)/2000`.
   - `x = (centerX−0.5) * viewW`, `y = (0.5−centerY) * viewH`, `z = −depth`.
   - `size = [((xmax−xmin)/1000) * viewW, ((ymax−ymin)/1000) * viewH, 0.06]`.
   - Nilai uji eksak untuk `[180,300,420,610]` pada depth 2, fov 50°, aspect 4/3: `viewH = 4·tan25° ≈ 1.8652`, `viewW ≈ 2.4869`, `centerX = 0.455` (< 0.5 → `x` **negatif** ≈ `−0.1119`), `centerY = 0.30` → `y ≈ 0.3730`, `size ≈ [0.7710, 0.4477, 0.06]`.
2. **Propagasi `handled` ke 3D.** `VisionSweepScreen → WebArSpatialOverlay → WebArScene → WebArBoxes` meneruskan `handled: ReadonlySet<number>` + `frameSize`. Deteksi handled berpindah ke `--action-done #157F54` di 3D seperti Canvas 2D.
3. **Fetch memori hanya setelah supported.** `api.getTripMemories(tripId)` dipanggil **hanya setelah** `isSessionSupported("immersive-ar")` resolve `true` (0 request memori di desktop unsupported). Cap `slice(0, 8)`.
4. **Lifecycle store per-mount.** Bukan singleton module. `useState(() => createXRStore())` + cleanup effect: `void store.getState().session?.end().catch(() => undefined)` lalu `store.destroy()`. `store.enterAR()` **hanya** dari `onClick`, rejection ditangkap → `sonner` toast, nol unhandled rejection.
5. **Canvas transparan + XRDomOverlay + material basic + hindari double-boxing.**
   - `<Canvas gl={{ alpha: true, antialias: true }} style={{ background: "transparent" }} className="pointer-events-none absolute inset-0">` — video/still asli tetap terlihat di bawahnya sebelum masuk AR.
   - Tombol "Enter AR"/"Masuk AR" `pointer-events-auto`, ≥44px, kontras ≥4.5:1; adopsi `<XRDomOverlay>` (dari `handheld-ar/app.tsx` L17–26) untuk tombol "Exit AR"/"Keluar AR" + pill memori yang terbaca **selama** sesi immersive aktif.
   - `meshBasicMaterial` (wireframe + fill translusen) untuk box & pin — tidak pernah pitch black tanpa lampu; geometry/material dibagi & di-dispose bersih (R3F auto-dispose default).
   - Sembunyikan `<DetectionBoxes />` 2D saat `<WebArScene />` aktif terpasang (callback `hide2dBoxes` / state di screen) — 2D dan 3D tidak pernah dobel.
6. **ErrorBoundary tipis + `webglcontextlost`.** `WebArErrorBoundary` (≤50 baris) membungkus `<WebArScene />`; listener `webglcontextlost` pada canvas → fallback senyap ke Canvas 2D, 0 crash ke `/trip/vision`.
7. **Verifikasi Task 5 dieksekusi nyata.** Desktop murni (probe false → null, 0 chunk three, 0 request memori, 0 console error) **plus** simulasi WebXR via init-script stub (`isSessionSupported → true`, `requestSession → reject NotAllowedError`): chunk three hanya terunduh setelah mode WebAR + supported; `<Canvas>`+`<WebArBoxes>` mount tanpa error; klik Enter AR memanggil `requestSession` (tidak saat mount) dan rejection ditangani bersih; balik ke mode canvas unmount bersih. Screenshot `12-webar-fallback-desktop.png` + `13-webar-scene-mocked-xr.png` (360×740 DPR2 >5KB, diinspeksi visual). Sesi ARCore fisik tetap MANUAL-TEST-REQUIRED.

## Global Constraints

- Lazy boundary keras: tiga.js/@react-three/xr hanya lewat `dynamic(..., { ssr: false })`; tidak ada import statis ke bundle utama Vision screen.
- Gate ganda: mount hanya bila `mode === "webar"` **dan** `webarEnabled` **dan** probe `immersive-ar` true. Selain itu `null` — 0 console error, Canvas 2D tetap tampil.
- `enterAR()` hanya dari gestur user (klik tombol) — tidak saat mount.
- Pin memori hanya dari `api.getTripMemories` (`lib/api.ts` satu-satunya pintu network); tanpa `fetch(` baru di komponen.
- Token warna dari kontrak: box peringatan `--alert-missing`, HITL `--warn-hitl`, aman `--action-done` (dikonversi ke hex untuk material three).
- 1 file = 1 tanggung jawab, komponen ≤180 baris, `import type`, return type eksplisit, nol `any`/`as unknown as`/`transition-all`.
- Verifikasi browser: Chrome DevTools MCP, origin `:3918`, viewport 360×740.

## Adopt Reuse Table

| Sumber `adopt/*` | Path | Adaptasi |
|---|---|---|
| `pmndrs-xr/examples/handheld-ar/app.tsx` (31 baris) | `components/vision/WebArScene.tsx` | Copy pattern: `createXRStore()` + `<Canvas><XR store><XROrigin/></XR></Canvas>` + tombol `store.enterAR()` |
| `pmndrs-xr/packages/react/xr/src/xr.tsx` L62 | `components/vision/WebArScene.tsx` | `createXRStore` sebagai satu-satunya jalur masuk XR (store dibuat sekali per mount scene) |
| `pmndrs-xr/examples/hit-testing/` (reticle + placement) | `components/vision/WebArScene.tsx` | Referensi penempatan box di depan kamera (posisi dari `box_2d`, tanpa hit-test permukaan untuk v1) |
| `google-xrblocks` (demos: `anchors`, `objects_3d`, `interactive-ml`) | — (referensi saja) | Tidak diadopsi sebagai dependensi — paradigm `xrblocks` berbeda (imperative blocks); dibaca untuk pola anchor/pin bila v1 berjalan |
| `cynthiachiu-3D-WebXR-Furniture` (`src/App.js`) | — (referensi saja) | Placement furniture sederhana — nilai adopsi rendah; tidak dicopy |

## File Map

| File | Aksi | Tanggung jawab |
|---|---|---|
| `components/vision/WebArSpatialOverlay.tsx` | edit (≤180) | Probe `immersive-ar` + fetch memori **hanya setelah** supported (cap 8); gerbang lazy `dynamic(ssr:false)` ke chunk scene |
| `components/vision/WebArScene.tsx` | baru (≤180) | Scene tiga.js per-mount (`createXRStore` via `useState`) + dispose bersih; Canvas transparan pointer-events-none; tombol Enter AR |
| `components/vision/WebArBoxes.tsx` | baru (≤120) | Mesh box hologram (`meshBasicMaterial`) + pin memori; warna per bucket + `handled` → `--action-done` |
| `components/vision/WebArErrorBoundary.tsx` | baru (≤50) | Fallback senyap ke Canvas 2D bila WebGL/R3F gagal |
| `components/vision/VisionSweepScreen.tsx` | edit kecil | Teruskan `detections`, `handled`, `frameSize` ke overlay; sembunyikan 2D boxes saat scene aktif |
| `lib/webar-projection.ts` | baru (≤60) | `box2dToScene(box_2d, { depth, fovDeg, aspect })` proyeksi frustum perspektif murni |
| `tests/webar-projection.test.mjs` | baru | Uji nilai eksak proyeksi (termasuk `x` negatif untuk centerX < 0.5) |

## Review Focus

- `store.enterAR()` tanpa gestur (dilarang browser) — harus dari onClick, bukan effect.
- Chrome desktop: `navigator.xr` ada tapi `immersive-ar` false → overlay wajib `null`, nol error console (diverifikasi MCP).
- Scene di-unmount saat mode diganti → `store` harus dibuang (`sessionend`/dispose), tidak ada listener/cache bocor.
- Pin memori > 3 (batasan UI saat ini) — scene v1 batasi 8 pin, sisanya diabaikan diam-diam.
- Bundle: chunk three (~600KB+) tidak boleh masuk first-load `/trip/vision` — dicek via `build` output + network saat mode canvas.

---

### Task 1: Modul `lib/webar-projection.ts` + test

**Files:**
- Create: `lib/webar-projection.ts`, `tests/webar-projection.test.mjs`

**Interfaces:**
- Produces: `box2dToScene(box: Box2d, opts?: { depth?: number; fovDeg?: number; aspect?: number }): { position: [number, number, number]; size: [number, number, number] }` — proyeksi frustum perspektif (fov 50°, aspect dari frame/default 4:3, depth default 2).
- Consumes: `Box2d` tuple `[ymin, xmin, ymax, xmax]` 0–1000 (definisi lokal, tanpa impor three).

- [ ] **Step 1: Test gagal** — `[180,300,420,610]` depth 2 fov 50 aspect 4/3 → `x ≈ −0.1119` (**negatif**, centerX 45.5% < 50%), `y ≈ 0.3730`, `z = −2`, `size ≈ [0.7710, 0.4477, 0.06]` (toleransi 1e-3). Tambah kasus aspect dari `frameSize 1024×576`.
  Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/webar-projection.test.mjs` → FAIL.
- [ ] **Step 2: Implement** helper murni ≤60 baris (tanpa three).
- [ ] **Step 3: Run test + `npm run typecheck:fast`** → PASS, 0 error.

### Task 2: `WebArBoxes.tsx` + `WebArScene.tsx` + `WebArErrorBoundary.tsx`

**Files:**
- Create: `components/vision/WebArBoxes.tsx`, `components/vision/WebArScene.tsx`, `components/vision/WebArErrorBoundary.tsx`

**Interfaces:**
- Produces: `WebArScene({ detections, handled, memories, frameSize, t }: {...}): JSX.Element` — store per-mount `useState(() => createXRStore())`, cleanup `session?.end()` + `destroy()`, `<Canvas gl={{ alpha: true, antialias: true }}>` transparan `pointer-events-none absolute inset-0`, tombol Enter AR (`pointer-events-auto`, ≥44px) → `store.enterAR()` dengan `.catch` → toast; `<XRDomOverlay>` berisi tombol Keluar AR + pill memori (≤8) selama sesi aktif.
- Consumes: `box2dToScene`, `detectionBucket`, token hex (`#DC2626`/`#B45309`/`#157F54`/`#0369A1`).

- [ ] **Step 1: Implement** `WebArErrorBoundary` (class component, `getDerivedStateFromError` → render null) + listener `webglcontextlost` diteruskan sebagai fallback senyap.
- [ ] **Step 2: Implement** scene mengikuti `handheld-ar/app.tsx` + procedural box: `meshBasicMaterial` wireframe + fill translusen tipis (dua mesh berbagi geometry `args`), pin memori = bola kecil `--info-weather`; warna handled → `#157F54`.
- [ ] **Step 3: `npm run typecheck:fast`** → 0 error; `wc -l` ketiga file ≤180 (boundary ≤50).

### Task 3: Gerbang lazy + propagasi props + sembunyikan 2D saat scene aktif

**Files:**
- Modify: `components/vision/WebArSpatialOverlay.tsx`, `components/vision/VisionSweepScreen.tsx`, `components/vision/CameraViewport.tsx` (prop `hideBoxes` opsional)

**Interfaces:**
- Produces: overlay menerima `{ tripId, detections, handled, frameSize, enabled, t, onSceneActive }`; fetch memori **setelah** supported=true saja (`slice(0, 8)`); chunk scene via `dynamic(ssr:false)`.

- [ ] **Step 1: Edit** `VisionSweepScreen` meneruskan `detections/handled/frameSize`; state `webArActive` dari callback overlay → teruskan `hideBoxes` ke `CameraViewport` (2D boxes disembunyikan saat scene 3D terpasang).
- [ ] **Step 2: Edit** overlay: urutan probe → (true) → fetch memori → render scene di dalam `WebArErrorBoundary`.
- [ ] **Step 3: `npm run typecheck:fast` + `wc -l`** → 0 / ≤180.

### Task 4: Gates + build

- [ ] **Step 1: `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`** — exit 0 semua.
- [ ] **Step 2: Hygiene scan** (`rg` untuk `\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`) → 0 hit kecuali pengecualian terjustifikasi 1 baris.
- [ ] **Step 3: Cek bundle** — chunk three tidak di first-load `/trip/vision` (output build + network list).

### Task 5: Verifikasi browser (Chrome DevTools MCP)

- [ ] **Step 1:** Prod `:3918` + mock `:4011` (restart setelah build; cek BUILD_ID).
- [ ] **Step 2 (desktop nyata):** mode WebAR 3D → overlay `null`, Canvas 2D tampil, **0 console error**, 0 request chunk three/wasm, 0 request `GET /memories`. Screenshot `12-webar-fallback-desktop.png`.
- [ ] **Step 3 (WebXR tersimulasi):** init-script stub `navigator.xr = { isSessionSupported: async () => true, requestSession: async () => { throw new DOMException("NotAllowedError") } }`:
  1. Chunk three/WebArScene **tidak** terunduh pada load awal mode canvas; hanya setelah switch ke WebAR + supported.
  2. `<Canvas>` + `<WebArBoxes>` mount 0 error; tombol "Enter AR" + pin memori terlihat.
  3. Klik Enter AR → `requestSession` terpicu (bukan saat mount), rejection ditangani bersih (toast), 0 uncaught error.
  4. Balik ke mode canvas → unmount bersih tanpa error.
  Screenshot `13-webar-scene-mocked-xr.png`.
- [ ] **Step 4:** Sesi `immersive-ar` nyata di HP ARCore = **MANUAL-TEST-REQUIRED** (langkah di laporan akhir).

## Risks & Manual Escalation

1. **Sesi AR nyata** — butuh HP Android ARCore / iOS WebXR; otomatis hanya memverifikasi probe + fallback mulus.
2. **Posisi box tanpa hit-test** — v1 menaruh box pada bidang tetap di depan kamera (mengikuti pola `handheld-ar`), bukan menempel ke permukaan fisik; hit-test permukaan (`examples/hit-testing`) adalah kandidat v2 bila sesi nyata berjalan.
3. **Ukuran bundle** — three.js menambah ±600KB terkompresi, hanya di chunk lazy; bila first-load terpengaruh, pertimbangkan `three` minimal via `@react-three/xr` saja (sudah lazy).
