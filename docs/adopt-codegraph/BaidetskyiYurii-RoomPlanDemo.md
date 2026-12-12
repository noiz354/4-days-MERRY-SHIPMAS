# BaidetskyiYurii-RoomPlanDemo

**Niche:** Contoh aplikasi iOS yang memakai framework **RoomPlan** untuk memindai ruangan memakai kamera LiDAR menjadi `CapturedRoom`, lalu menampilkannya kembali sebagai denah 2D interaktif (SpriteKit) dan mengizinkannya diedit: menambah furnitur, anotasi teks, melihat detail permukaan/objek, serta mengekspor/membagikan hasil. Target: developer iOS yang butuh referensi alur capture → visualize → edit → share. Bentuknya demo app, bukan library.

**Stack:** Swift + SwiftUI + RoomPlan + SpriteKit (denah 2D) + QuickLook/share sheet; `UIViewRepresentable` untuk membungkus `RoomCaptureView` dan `SKView`. Tidak ada dependensi eksternal yang terlihat.

**Entry point:** `RoomPlanDemo/RoomCapture/RoomCaptureScanView.swift:13` (`RoomCaptureScanView`, dipanggil `RoomPlanDemo/WelcomeView.swift`) → layar pindai utama setelah welcome.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `RoomCaptureRepresentable` | `RoomPlanDemo/RoomCapture/RoomCaptureRepresentable.swift:11` | Bungkus `RoomCaptureView` UIKit untuk SwiftUI |
| `RoomCaptureViewModel` | `RoomPlanDemo/RoomCapture/RoomCaptureViewModel.swift` | State sesi pindai: `stopSession` (`:51`), error (`:153`) |
| `shareCapturedRoom` | `RoomCaptureViewModel.swift:76` | Ekspor/bagikan `CapturedRoom` |
| `presentShareSheet` | `RoomCaptureViewModel.swift:103` | Tampilkan share sheet |
| `FloorPlanSceneView` | `RoomPlanDemo/FloorPlan/FloorPlanSceneView.swift:12` | `UIViewRepresentable` → `SKView` berisi `FloorPlanScene` |
| `FloorPlanScene.addNewObject` | dipanggil di `FloorPlanSceneView.swift:55` | Tambah furnitur ke denah |
| `addExampleAnnotations` | dipanggil di `FloorPlanSceneView.swift:61` | Tambah anotasi teks contoh |
| `SurfaceDetailsView` | `RoomPlanDemo/CustomViews/SurfaceDetailsView/SurfaceDetailsView.swift:358` | Detail dinding/lantai dari `capturedRoom` |
| `ObjectDetailsView` | `RoomPlanDemo/CustomViews/ObjectDetailsView/ObjectDetailsView.swift:11` | Detail objek terdeteksi |
| `MockDataManager.loadCapturedRoom` | `RoomPlanDemo/MockDataManager.swift:12` | Data ruangan palsu untuk preview/demo |

**Alur kerja singkat:**
1. Welcome → `RoomCaptureScanView` (`RoomCaptureScanView.swift:13`) menampilkan `RoomCaptureRepresentable` (`:11`).
2. `RoomCaptureViewModel` mengelola sesi (`stopSession` `:51`), menangani error (`:153`).
3. Hasil `CapturedRoom` diteruskan ke `FloorPlanSceneView` (`FloorPlanSceneView.swift:12`) yang membuat `SKView` + `FloorPlanScene` (baris 34-48).
4. Edit di denah: `scene.addNewObject(with:)` untuk furnitur, `addExampleAnnotations()` untuk teks (`:55`, `:61`).
5. `shareCapturedRoom` → `presentShareSheet` (`:76`, `:103`) membagikan hasil scan; `MockDataManager` (`:12`) menyediakan ruangan contoh.

**Yang menarik / gotcha:**
- Visualisasi denah memakai **SpriteKit**, bukan SceneKit/Canvas — pilihan ringan untuk 2D dan memudahkan drag/annotasi (`FloorPlanSceneView.swift:9`).
- Ada nama method salah ketik yang dibiarkan: `cretateFloorPlanView()` (`FloorPlanSceneView.swift:34`) — indikasi demo, bukan kode produksi.
- Semua test: "no tests found" — tidak ada target test sama sekali; seluruh perilaku hanya diverifikasi manual.
- `MockDataManager` (`MockDataManager.swift:12`) memungkinkan UI denah dijalankan tanpa perangkat LiDAR — trik berguna untuk simulator.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola "mock data manager + view representable" untuk fitur ruang/denah (mis. layout homestay) tanpa butuh hardware; RoomPlan sendiri tidak relevan untuk web/backend.
