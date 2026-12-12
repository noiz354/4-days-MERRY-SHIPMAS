# TBXark-Ruler

**Niche:** Aplikasi iOS AR "meteran virtual" (ARKit + SceneKit): pengguna menandai titik di ruang nyata lalu aplikasi menghitung panjang garis dan luas poligon 3D. Masalah yang dipecahkan: mengukur benda nyata tanpa alat ukur fisik, termasuk benda yang tidak sejajar kamera (makanya butuh plane fitting, bukan proyeksi 2D). Ini app jadi, bukan library — meski folder `Modules/Ruler` dipisah rapi seperti modul yang bisa dipakai ulang.

**Stack:** Swift + SwiftUI (`@MainActor final class ... ObservableObject`, `Ruler/App/MeasurementModel.swift:32-33`), ARKit + SceneKit. Tanpa dependency eksternal yang terlihat; UI lokal via `Ruler/Source/Localization.swift:11`.

**Entry point:** `Ruler/App/RulerApp.swift` → `App` + `ARViewContainer`; `Ruler/App/MeasurementModel.swift:32` → satu `ObservableObject` yang memegang seluruh state sesi AR.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `MeasurementModel` | `Ruler/App/MeasurementModel.swift:32` | State utama: mode `.length`/`.area`, sesi AR, alert, line aktif |
| `MeasurementModel.startSession/pauseSession` | `Ruler/App/MeasurementModel.swift:91-107` | Hidup/matikan `ARSession` |
| `MeasurementModel.handleTrackingState` | `Ruler/App/MeasurementModel.swift:131-147` | Terjemahkan `ARCamera.TrackingState` jadi alert lokal |
| `LineNode.updatePosition` | `Ruler/Modules/Ruler/Views/LineNode.swift:70-95` | Hitung jarak antar titik, tulis label, gambar garis |
| `CylinderLine` | `Ruler/Modules/Ruler/Views/CylinderLine.swift:47` | Geometri garis 3D (silinder) antar dua node |
| `PlaneDetector.fitPlane` | `Ruler/Modules/Ruler/Classes/PlaneDetector.swift:17-33` | Least-squares plane fit dari point cloud |
| `planeDetectWithFeatureCloud` | `Ruler/General/Utilities.swift:17-28` | Bungkus `fitPlane` jadi (normal, point) |
| `area3DPolygonFormPointCloud` | `Ruler/General/Utilities.swift:54` | Luas poligon setelah diproyeksikan ke bidang |
| `planeLineIntersectPoint` | `Ruler/General/Utilities.swift:37-47` | Ray-plane intersect, tolak titik > 5 unit |

**Alur kerja singkat:**
1. `ARViewContainer` menyerahkan `ARSCNView` ke model lewat `attach(sceneView:)` (`MeasurementModel.swift:87`).
2. `startSession` menjalankan `ARSession`, `handleTrackingState` menampilkan peringatan kalau tracking terbatas (`:131`).
3. Tap menaruh node awal; tap berikutnya membuat `LineNode` dan `updatePosition` menghitung jarak (`LineNode.swift:70`).
4. Garis digambar sebagai `CylinderLine` antar dua node (`LineNode.swift:106-112`).
5. Mode area mengumpulkan titik → `planeDetectWithFeatureCloud` → `area3DPolygonFormPointCloud` (`Utilities.swift:17,54`).
6. App masuk background → `cleanActiveLines` + `pauseSession`, foreground → `startSessionIfNeeded` (`MeasurementModel.swift:115-129`).

**Yang menarik / gotcha:**
- `planeLineIntersectPoint` punya filter jarak keras `< 5` (`Utilities.swift:42`) — sisa asumsi skala meter ARKit; salah satu magic number yang tidak dijelaskan.
- Model memegang `ARSCNView` langsung dan memanipulasi `scene.rootNode` dari view classes; satu-satunya "arsitektur" adalah `MeasurementModel` sebagai god-object.
- Siklus hidup sesi ditangani lewat `NotificationCenter` UIApplication, bukan `scenePhase` SwiftUI — pola lama yang masih jalan.
- Tidak ada satu pun test: seluruh simbol inti melaporkan "no tests found within 3 caller hops". Matematika 3D (least-squares, eigenvector) sepenuhnya tanpa jaring pengaman.

**Relevansi untuk Family Travel Co-Pilot:** Tidak relevan secara domain (AR pengukuran). Yang bisa ditiru hanya disiplin memisahkan `Modules/` (geometri reusable: `PlaneDetector`, `CylinderLine`) dari `App/` (state UI) — cocok kalau Co-Pilot butuh modul kalkulasi terpisah. Sisanya abaikan.
