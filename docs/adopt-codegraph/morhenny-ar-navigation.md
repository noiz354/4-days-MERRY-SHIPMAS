# morhenny-ar-navigation

**Niche:** Android AR indoor/outdoor navigation demo: pengguna membuat "place" di peta (Maps) berisi rute AR, lalu kamera menuntun ke titik itu lewat ARCore Streetscape Geospatial anchor. Targetnya developer Android yang butuh contoh alur host/resolve Cloud Anchor + routing di dunia nyata, bukan library siap pakai (semua UI, logika, dan storage ada di satu app modul).

**Stack:** Kotlin + AndroidX (Fragment, ViewModel, Room, Navigation) + Google Maps + ARCore Geospatial (`Earth`, `Anchor`, `GeospatialPose`), JSON via kotlinx.serialization.

**Entry point:** `app/src/main/java/de/morhenn/ar_navigation/MyApplication.kt:19-29` → init berurutan `Utils` → `FileLog` → `AppDatabase` → `Webservice` → `PlaceRepository` + pasang `UncaughtExceptionHandler` ke FileLog.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `MyApplication.onCreate` | `MyApplication.kt:19-30` | bootstrap singleton + crash logger |
| `AppDatabase` / `placeDao` | `persistance/AppDatabase.kt:8-11` | Room 1 entity `Place`, versi 1, `exportSchema = false` |
| `MainViewModel` | `MainViewModel.kt:12` | state bersama untuk Maps/AR/Create (10 caller) |
| `AugmentedRealityFragment` | `fragments/AugmentedRealityFragment.kt:60-84` | seluruh loop AR: akurasi, host, resolve |
| `earthIsTrackingLoop` | `AugmentedRealityFragment.kt:274-298` | polling `cameraGeospatialPose`, render bar akurasi H/V/heading |
| `jsonToAr` / `ArRoute` | `AugmentedRealityFragment.kt:424-435`, `model/ArRoute.kt:5` | rute dikirim lintas layar sebagai JSON, di-decode sekali |
| `onResolve` / `resolveRoute` | `AugmentedRealityFragment.kt:580-585`, `:619` | resolve Cloud Anchor lalu gambar rute |
| `FileLog` / `LogBuffer` | `util/FileLog.kt:20-39`, `:118-138` | log ke file + buffer berjenjang (`RankedLogBuffer`) |
| `ArPoint` | `model/ArPoint.kt:8` | titik waypoint, dipakai fragment + `MyListAdapter` |

**Alur kerja singkat:**
1. `MyApplication` init Room/file-log/repository (`MyApplication.kt:19-29`).
2. `CreateFragment` memilih mode lewat `MainViewModel.NavState` (`CreateFragment.kt:54-112`): edit place, buat place, atau "try AR route".
3. Place + `ArRoute` disimpan di Room (`AppDatabase.kt:8-11`), rute dioper sebagai string JSON.
4. `AugmentedRealityFragment` host Cloud Anchor di lokasi place, atau `onResolve` → `jsonToAr` → `resolveRoute` (`:424-435`, `:580-585`).
5. `earthIsTrackingLoop` terus update akurasi horizontal/vertikal/heading ke UI (`:274-298`).

**Yang menarik / gotcha:**
- Akurasi geospasial diperlakukan sebagai first-class UI: ambang `H_ACC_*`/`V_ACC_*`/`HEAD_ACC_*` di-hardcode di companion object (`:64-78`), dan `IGNORE_GEO_ACC = true` (`:79`) mematikan gate akurasi — demo, bukan produksi.
- `RENDER_DISTANCE = 200f` dengan komentar "default is 30" (`:63`) dan `MAX_RESOLVE_DISTANCE = 10f` (`:81`): tuning manual untuk jangkauan AR.
- Database singleton melempar `IllegalStateException` kalau `init` dipanggil dua kali (`AppDatabase.kt:15-23`) — pola global mutable state yang rapuh di process restart.
- `LogBuffer` punya TODO eksplisit "limit lines to prevent overflow / heavy memory usage" (`FileLog.kt:119`) — buffered log tanpa batas.
- Tidak ada test sama sekali: semua entri blast-radius menyebut "no tests found within 3 caller hops".

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola host/resolve Cloud Anchor + `AppState` UI, dan konsep "rute = JSON kecil yang di-decode sekali"; abaikan layout akurasi hardcoded dan singleton global.
