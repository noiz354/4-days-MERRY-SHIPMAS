# AndrewHartAR-ARKit-CoreLocation

**Niche:** Library iOS (Swift Package, `Sources/ARKit-CoreLocation/`) yang menjembatani ARKit dengan CoreLocation: menempatkan node 3D pada posisi GPS nyata sehingga kamera AR bisa "melihat" POI yang jauhnya ratusan meter. Masalah yang dipecahkan: ARKit hanya tahu koordinat relatif terhadap titik start, CoreLocation hanya tahu lat/lon — repo ini menerjemahkan keduanya bolak-balik. Ada juga app demo (`ARKit+CoreLocation/`, `Node Demos/`) sebagai contoh pemakaian.

**Stack:** Swift + ARKit + SceneKit + CoreLocation + CoreMotion; struktur SwiftPM (`Sources/`, `ARCLTests/`) plus dua target demo Xcode.

**Entry point:** `Sources/ARKit-CoreLocation/SceneLocationView.swift` (subclass `ARSCNView` yang memegang `sceneLimit` dan `locationOfLocationNode`) → API publik utama; demo memakainya lewat `ARKit+CoreLocation/POIViewController.swift` (baris belum terverifikasi).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `SceneLocationView` | `Sources/ARKit-CoreLocation/SceneLocationView.swift` | View AR yang menyimpan node berkoordinat GPS |
| `locationOfLocationNode` | `SceneLocationView.swift:173` | Ambil lokasi dunia sebuah node (5 pemanggil internal) |
| `LocationNode` | `Sources/ARKit-CoreLocation/Nodes/LocationNode.swift:37` | Node dengan `location` (`:98`) + `adjustedDistance` (`:111`) |
| `LocationAnnotationNode` | `Nodes/LocationAnnotationNode.swift:13` | Node berisi gambar/plane untuk POI (10 pemanggil demo) |
| `PolylineNode` | `Sources/ARKit-CoreLocation/Nodes/PolylineNode.swift` | Garis rute antar lokasi |
| `SceneLocationEstimate` | `Location Manager/SceneLocationEstimate.swift:13` | Estimasi posisi user hasil fusi AR + GPS |
| `SceneLocationManager` | `Location Manager/SceneLocationManager.swift:142` | Jembatan delegate lokasi → update scene |
| `bearing` / `coordinateWithBearing` | `Extensions/CLLocation+Extensions.swift:81` / `:121` | Matematika arah & offset koordinat |
| `LocationTranslation` | `Extensions/CLLocation+Extensions.swift:13` | Delta meter lat/lon/alt antar dua lokasi |

**Alur kerja singkat:**
1. `LocationManager` menerima update GPS/heading dan meneruskannya ke delegate (`Location Manager/LocationManager.swift:21`, `:24`).
2. `SceneLocationManager.locationManagerDidUpdateLocation` (`SceneLocationManager.swift:142`) menghitung `SceneLocationEstimate`.
3. `CLLocation.translation(toLocation:)` (`CLLocation+Extensions.swift`) mengubah delta lat/lon jadi meter, akurat ~50 km (komentar di `:34`).
4. `LocationNode` meng-onboard `location` (`LocationNode.swift:98`) → posisi SceneKit; `adjustedDistance` (`:111`) menskalakan jarak.
5. `SceneLocationView.locationOfLocationNode` (`:173`) membalik arah: posisi kamera → koordinat GPS.

**Yang menarik / gotcha:**
- Arah konversi dua arah (scene→GPS dan GPS→scene) adalah inti repo; kebanyakan proyek AR hanya satu arah.
- Dokumentasi di kode mengakui batas akurasi: "reasonable accuracy out to a radius of 50 km except at high latitudes" (`CLLocation+Extensions.swift:34`) — bukan untuk skala benua.
- Ada `TODO: rewrite .translation(toLocation:)` (`CLLocation+Extensions.swift:35`) — bagian matematika inti belum dirapikan.
- Satu-satunya test yang terlihat: `ARCLTests/CLLocationExtensionsTests.swift` (menutup `bearing`, `coordinateWithBearing`, `distance`); sisanya "no tests found".

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola `LocationNode` + test unit untuk matematika bearing/jarak bila butuh kompas arah destinasi; jangan bawa ARKit-nya (iOS-only, butuh kamera).
