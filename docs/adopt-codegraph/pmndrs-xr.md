# pmndrs-xr

**Niche:** Framework WebXR untuk three.js dengan dua permukaan API: vanilla (`@pmndrs/xr`) dan React (`@react-three/xr` v6), disatukan oleh satu store. Menyediakan sesi AR/VR, input (hand/controller/gaze/screen/transient-pointer), hit-test, anchor, WebXR layers (quad/cylinder/equirect), plus paket interaksi `@pmndrs/handle` (drag/pivot/scale). Targetnya developer three.js yang ingin menambah XR tanpa menulis plumbing `XRSession`/`XRFrame` sendiri. Ini monorepo library, bukan app.

**Stack:** TypeScript, three.js, zustand (`StoreApi<XRState<T>>`), React + `@react-three/fiber`; paket: `packages/xr`, `packages/react/xr`, `packages/handle`, `packages/react/handle`; contoh di `examples/`.

**Entry point:** `packages/xr/src/store.ts:440` → `createXRStore(...)` (vanilla); `packages/react/xr/src/xr.tsx:62` → `createXRStore(...)` versi React yang dipakai 29 tempat (termasuk semua contoh).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `XRStore` (type) | `packages/xr/src/store.ts:309-342` | kontrak store: `enterXR/enterAR/enterVR`, `onSessionEnd`, `setHand/setController/setGaze/setScreenInput/setTransientPointer`, `setFrameRate`, `addLayerEntry` |
| `createXRStore` | `packages/xr/src/store.ts:440` / `packages/react/xr/src/xr.tsx:62` | pabrik store; versi React menambah hook/guard |
| `IfInSessionMode` | `packages/react/xr/src/guard/session-mode.tsx:47-50` | guard render: `children` atau `null` menurut `state.mode` |
| `ShowIfInSessionMode` | `packages/react/xr/src/guard/session-mode.tsx:33-36` | guard visibilitas: bungkus `<group visible={...}>` |
| `useIsInSessionMode` | `packages/react/xr/src/guard/session-mode.tsx:4-16` | logika `allow`/`deny`; default: `mode !== null` |
| `XRLayer` | `packages/react/xr/src/layer.tsx:83-111` | render children ke `WebGLRenderTarget` lalu jadi WebXR layer (shape quad/cylinder) |
| `useXRHitTestSource` / `useXRHitTest` / `XRHitTest` | `packages/react/xr/src/hit-test.tsx:42`, `:92`, `:242` | hit-test React: source, callback, komponen |
| `requestXRHitTest` | `packages/xr/src/hit-test.ts:67` | versi vanilla (2 caller, salah satunya test React) |
| `XRAnchorHitTestResultOptions` | `packages/xr/src/anchor.ts:71` | opsi konversi hasil hit-test → anchor |
| `HandleStore` | `packages/handle/src/store.ts:93` | state manipulasi objek (20 caller di paket handle) |
| `PivotHandles` | `packages/handle/src/handles/pivot/index.ts:135` | handle rotasi/scale ala gizmo |

**Alur kerja singkat:**
1. `const store = createXRStore({ hand, controller, ... })` (`store.ts:440`); di React dipakai lewat provider + `useXRStore`.
2. Masuk sesi: `store.getState().enterAR()` / `enterVR()` / `enterXR(mode)` (`store.ts:334-336`) → `mode` store berubah.
3. Guard React membaca `mode` untuk memilih apa yang dirender (`session-mode.tsx:4-16`).
4. Konten 3D berjalan seperti biasa; `onBeforeFrame`/`onBeforeRender` (`store.ts:325-329`) menyuntik update XR tiap frame.
5. Untuk objek interaktif: `new HandleStore(obj).bind(obj)` atau `PivotHandles`/`TransformHandles`/`OrbitHandles` (dipakai di `examples/handle-vanilla/index.ts:11-51`).
6. Layer (teks/UI resolusi tinggi) lewat `<XRLayer src={...} shape="quad">`, yang menunggu ukuran `src` sebelum menampilkan (`layer.tsx:91-96`).

**Yang menarik / gotcha:**
- `createXRStore` ada dua, bukan satu wrapper tipis: versi React (`xr.tsx:62`) punya 29 caller vs vanilla (`store.ts:440`) 6 caller — hampir semua user lewat React.
- Dua guard yang mirip tapi beda semantik: `IfInSessionMode` meng-unmount (render `null`, `:49`) sedangkan `ShowIfInSessionMode` hanya `visible={false}` (`:35`) — objek tetap ada di scene graph.
- `XRLayer` mengalokasikan render target + `WebGLRenderTarget` per layer dan mengosongkan `hasSize` setiap `src` berubah (`layer.tsx:87-96`) — banyak layer = banyak target GPU.
- `HandleStore` (paket handle) tidak bergantung pada XR: contoh vanilla memakainya dengan pointer events HTML biasa (`examples/handle-vanilla/index.ts:40-51`), jadi lapisan interaksi bisa dipakai non-XR.
- Cakupan test tidak merata: hit-test React punya test di file yang sama (`hit-test.tsx`), handle punya `tests/store.spec.ts` + `tests/uniform-scale.spec.ts`, tapi `getModel`-style util di paket lain hanya diuji lewat contoh.

**Relevansi untuk Family Travel Co-Pilot:** Kalau butuh WebXR (preview hotel/POI 3D), pakai `@react-three/xr` langsung — jangan menulis plumbing session sendiri. `HandleStore` bisa dipakai untuk interaksi drag objek non-XR. Untuk app travel biasa: abaikan.
