# coco3271-3DLidarScan

**Niche:** Alat "scan properti jadi tur 3D": aplikasi iOS memakai LiDAR + RoomPlan untuk memindai rumah kamar-per-kamar (multi-room, dengan relokalisasi agar kamar menyambung), mengekspor *bundle* foto/depth, lalu toolchain Python mengubahnya jadi **Gaussian splat / model 3D + viewer web** (tur dollhouse, potong langit-langit). Targetnya agen properti / jasa tur real-estate. Ini suite end-to-end: app Swift + pipeline Python + viewer Three.js, bukan library.

**Stack:** Swift/SwiftUI + ARKit (`ARWorldTrackingConfiguration`, `RoomCaptureSession`, `sceneDepth`, `meshWithClassification`) di `ios/LidarWalkthrough/`; Python (numpy, argparse) di `ai-kit/` untuk ekspor dataset & model; JavaScript + Three.js `SparkRenderer`/`SplatMesh` untuk viewer (`ai-kit/splat/viewer/viewer.js`). Tanpa test ("no tests found within 3 caller hops" di semua simbol inti).

**Entry point:** `ios/LidarWalkthrough/PropertyScreens.swift:6` → daftar properti/scan; `ai-kit/splat/export_dataset.py:200` (`export`) → konversi bundle ke dataset; `ai-kit/make_model.py:669` → `main` pelatihan model.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `CaptureController` | `ios/LidarWalkthrough/CaptureController.swift:15` | State machine scanning: `requestStart:187`, `startRoom:195`, `finishScanning:271`, `resumeScanning:280` |
| `CaptureController.isSupported` | `CaptureController.swift:191` | Gerbang `RoomCaptureSession.isSupported` (hanya iPhone/iPad Pro LiDAR) |
| `RoomSessionDelegate` | `CaptureController.swift` | Jembatan delegate RoomPlan → state |
| `writeDepth` | `ios/LidarWalkthrough/MediaWriter.swift:95` | Simpan frame depth ke disk |
| `PropertyListScreen` | `ios/LidarWalkthrough/PropertyScreens.swift:6` | UI daftar scan, buat nama properti, hapus |
| `export` | `ai-kit/splat/export_dataset.py:200` | Validasi `format: house-capture/*`, pilih frame video/foto, tulis dataset |
| `model_transform` | `ai-kit/make_model.py:83` | Transformasi model dunia |
| `decode_frames` | `ai-kit/splat/export_dataset.py:168` | Dekode frame video scan |
| `photoHold` | `ai-kit/splat/viewer/viewer.js:20-23` | Pulihkan orientasi kamera dari pose (portrait/landscape) |
| `startSplat` | `ai-kit/splat/viewer/viewer.js:25` | Muat splat + dollhouse, atur `cut` ceiling |

**Alur kerja singkat:**
1. `PropertyListScreen` membuat scan baru → `CaptureController(folder:...)` (`PropertyScreens.swift:49`).
2. `requestStart` menunggu orientasi landscape lalu `startRoom` (`CaptureController.swift:187-195`); bila ada peta lama, ARKit relokalisasi dulu (`:197-207`).
3. Tiap kamar selesai → `finishScanning`, `resumeScanning` untuk kamar berikutnya; `writeDepth` menulis frame (`MediaWriter.swift:95`).
4. Bundle (`manifest.json`, `photos.json`, `depth/frames.json`) diekspor; `export` memvalidasi prefix format dan menyusun dataset (`export_dataset.py:200-220`).
5. `make_model.py` mengubah dataset jadi model/splat.
6. `viewer.js` memuat `scene.sog`/`.splat`/`.ply`, membuat dollhouse tanpa langit-langit (`viewer.js:40-58`).

**Yang menarik / gotcha:**
- Alur multi-kamar bergantung pada **relokalisasi ARKit** (`initialWorldMap`, `:201-207`) — bagian tersulit dan paling rapuh; tidak ada test maupun fallback kalau relokalisasi gagal.
- Ada pengecekan perangkat eksplisit dengan pesan ramah (`PropertyScreens.swift:15-19`), tapi `requestStart` masih memaksakan landscape (`:188`) — asumsi UX yang tidak terdokumentasi.
- Viewer memulihkan orientasi foto dari pose kamera, bukan EXIF (`viewer.js:17-23`) — duplikasi logika dengan app, sumber drift.
- Pipeline Python memakai `sys.exit` di tengah library (`export_dataset.py:204`) dan banyak `print` progres — tool CLI, bukan API.
- Kualitas bergantung pada "cut" tinggi langit-langit otomatis (`viewer.js:51-52`, `max(1.2, ceiling-0.45)`), angka hardcod yang menentukan dollhouse terlihat benar.

**Relevansi untuk Family Travel Co-Pilot:** Terlalu berat untuk diadopsi. Ide yang bisa ditiru: **kontrak bundle berbasis manifest berversi** (`format: house-capture/*`, `manifest.json`) untuk pertukaran data antar tahap pipeline — berguna kalau Co-Pilot mengolah aset perjalanan (foto/GPX) lintas layanan. Sisanya abaikan.
