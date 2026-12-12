# cynthiachiu-3D-WebXR-Furniture

**Niche:** Demo WebXR "coba furnitur di ruanganmu": pengguna membuka halaman di HP, menekan tombol AR, lalu menempatkan model GLB furnitur di lantai nyata lewat hit-test. Targetnya demo portofolio/e-commerce furniture, tetapi kodenya satu file sehingga posisinya jelas **contoh**, bukan library — tidak ada paket, API, atau abstraksi yang bisa dipakai ulang.

**Stack:** React (JSX) + three.js r1xx lewat `three/examples/jsm` (ARButton, GLTFLoader, XREstimatedLight); tidak ada backend, semua aset `.glb` lokal.

**Entry point:** `src/App.js:7` `function App()` → seluruh aplikasi; langsung menjalankan `init(); setupFurnitureSelection(); animate();` di `src/App.js:28-30`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `App` | src/App.js:7-199 | komponen tunggal, seluruh state XR ada di closure |
| `init` | src/App.js:32-104 | scene, kamera, renderer XR, XREstimatedLight, ARButton, preload GLB, controller, reticle |
| `onSelect` | src/App.js:106-124 | clone model terpilih, tempel ke matrix reticle |
| `onClicked` | src/App.js:126-136 | set `itemSelectedIndex` + kelas `.clicked` di thumbnail |
| `setupFurnitureSelection` | src/App.js:138-151 | listener per thumbnail, termasuk `beforexrselect` |
| `render` | src/App.js:157-196 | hit-test source request + update matrix reticle + render |

**Alur kerja singkat:**
1. `init` membuat scene, `HemisphereLight`, dan `WebGLRenderer` dengan `alpha:true` (src/App.js:42-53).
2. `XREstimatedLight` dipasang lewat event `estimationstart`/`estimationend` untuk menukar lampu default dengan estimasi cahaya ruangan (src/App.js:57-75).
3. `ARButton.createButton` meminta `requiredFeatures: ["hit-test"]` + `optionalFeatures: ["dom-overlay","light-estimation"]` (src/App.js:77-83).
4. Semua GLB di-preload ke array `items` dengan indeks paralel ke `models` dan `modelScaleFactor` (src/App.js:14-22, 85-91).
5. User memilih thumbnail (DOM overlay) → `onClicked` menyimpan indeks (src/App.js:126-136).
6. Tiap frame `render` meminta hit-test source sekali, menaruh `RingGeometry` reticle di hit pertama (src/App.js:162-192); `select` pada controller meng-clone model ke posisi itu (src/App.js:106-123).

**Yang menarik / gotcha:**
- Thumbnail memakai `beforexrselect` + `preventDefault/stopPropagation` supaya tap di overlay tidak ikut menembak `select` XR — detail yang biasanya dilupakan (src/App.js:141-144).
- Penskalaan model hardcoded per indeks array (`modelScaleFactor`, src/App.js:22, 119-120), jadi menambah model ke-7 akan menghasilkan `scale` `undefined` → model tak terlihat. Coupling implisit antara 3 array paralel.
- `items[i]` bisa `undefined` bila user menekan `select` sebelum GLB selesai dimuat; `onSelect` langsung `.clone()` tanpa guard (src/App.js:108).
- `myCanvas.innerWidth` dipakai padahal canvas tidak punya properti itu (src/App.js:37, 52) — nilainya `undefined`, tertutupi hanya karena renderer di-resize kemudian. Tidak ada test sama sekali.

**Relevansi untuk Family Travel Co-Pilot:** abaikan. AR furnitur tidak relevan; satu-satunya pola yang bisa ditiru adalah `hit-test` + reticle + preload aset, dan itu pun hanya jika nanti ada fitur preview lokasi 3D.
