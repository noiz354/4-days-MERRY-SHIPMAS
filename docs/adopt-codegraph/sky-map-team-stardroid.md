# sky-map-team-stardroid

**Niche:** Sky Map — planetarium Android: kamera melihat langit, objek astronomi (bintang, planet, deep-sky, komet) dirender pada posisi langit nyata dan dikendalikan sensor. Target pengguna umum/amatir astronomi. Repo adalah aplikasi penuh (bukan library), berisi **dua generasi**: `stardroid-v1` (Java/OpenGL legacy) dan `stardroid-v2` (Kotlin Multiplatform + Compose, berbagi UI Android/iOS).

**Stack:** Kotlin + Java; v1: Android + `GLSurfaceView`/OpenGL ES + Dagger/Hilt; v2: Kotlin Multiplatform (commonMain), Jetpack Compose Multiplatform, Room (catalog), Hilt, WorkManager/notifications, SwiftUI interop di `ios/`.

**Entry point:** `stardroid-v1/.../MainApplication.kt:19` `onCreate` → `performHiltInitialization` lalu startup analytics/announcement. v2 UI: `stardroid-v2/app-ios/src/iosMain/.../SkyMapScreen.kt:147` (composable yang juga dipakai Android).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `MainApplication.onCreate` | `stardroid-v1/app/src/main/java/com/google/android/stardroid/MainApplication.kt:19` | bootstrap DI + analytics + penjadwalan |
| `SkyRenderer` | `stardroid-v1/.../renderer/SkyRenderer.java:42-105` | renderer OpenGL; layer diurutkan `TreeMap<Integer,Set<RendererObjectManager>>` (z-order) |
| `Layer` → `AbstractLayer`/`AbstractRenderablesLayer`/`AbstractFileBasedLayer` | `.../layers/*.kt` | hierarki layer (Stars, Constellations, Comets, Grid, Horizon, dll) |
| `provideLayerManager` | `stardroid-v1/.../ApplicationModule.kt` | merakit semua layer jadi `LayerManager` (Hilt) |
| `RoomCatalogRepository` / `CatalogDao.layerObjectRows` | `stardroid-v2/data/src/commonMain/kotlin/.../CatalogDao.kt:30` | katalog objek v2 via Room, ada test commonTest |
| `GallerySearchIndex` | `stardroid-v2/shared/viewmodels/.../GalleryViewModel.kt:73` | indeks pencarian galeri (7 caller di GalleryUi) |
| `NotificationScheduler` | `stardroid-v2/app/.../notifications/NotificationScheduler.kt:46` | pengingat gerhana/hujan meteor |
| `MoonWidget` | `stardroid-v2/app/.../widget/MoonWidget.kt:76` | widget home screen, 20 caller |

**Alur kerja singkat:**
1. App start → Hilt membangun `LayerManager` (`ApplicationModule.kt`) berisi semua layer.
2. `SkyRenderer.onDrawFrame` (`SkyRenderer.java:107`) menggambar layer sesuai urutan prioritas dari `mLayersToManagersMap` (`:86`).
3. Sensor/gesture mengubah `RenderState` (camera pos, look dir, radius of view) → matrix proyeksi/view dihitung ulang.
4. `LabelCollisionResolver` (`SkyRenderer.java:47`) menata label agar tidak tumpang tindih per frame.
5. v2 mengganti pipeline dengan ViewModel per fitur (`MapViewModel`, `SearchViewModel`, `TonightViewModel`, `GalleryViewModel`, …) yang di-inject ke satu `SkyMapScreen`.

**Yang menarik / gotcha:**
- **Dua arsitektur hidup berdampingan** — v1 Java/GLSurfaceView dan v2 KMP/Compose; perbaikan fitur harus diputuskan ada di generasi mana.
- `RenderState` diakui sebagai "grab-bag of general state" dengan TODO ganti nama (`SkyRenderer.java:449-451`) — coupling tinggi antara renderer dan manager.
- v2 memakai satu composable besar `SkyMapScreen` dengan **13 ViewModel** sebagai parameter (`SkyMapScreen.kt:147-168`); navigasi halaman ditiru manual dengan stack `pages` (`:177-189`), bukan NavHost.
- Test tersebar di commonTest (Room catalog, NotificationPlanAhead, GalleryViewModel) — layer rendering sendiri praktis tanpa test.

**Relevansi untuk Family Travel Co-Pilot:** Abaikan rendering langit; tiru pemisahan `LayerManager` + renderer priority dan pola ViewModel-per-fitur v2 untuk peta/POI; jangan tiru composable monolitik 13-VM.
