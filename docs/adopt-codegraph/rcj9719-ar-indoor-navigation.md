# rcj9719-ar-indoor-navigation

**Niche:** Eksperimen skripsi "AR indoor navigation" tanpa ARCore: pengguna memfoto papan petunjuk, teksnya dibaca ML Kit untuk menentukan zona asal/tujuan, lalu aplikasi menampilkan panah arah di atas preview kamera sambil menghitung langkah kaki (pedometer) sebagai dead reckoning. Targetnya mahasiswa/prototipe indoor wayfinding di gedung kampus. Repo berisi 3 app Android terpisah (`ARIN_Phase1`, `ARIN_Phase2`, `MLKitText`), bukan library.

**Stack:** Java Android lama (masih `android.support.annotation`, `BottomNavigationView`); ML Kit text recognition; SensorManager (accelerometer); Canvas `Drawable` custom untuk panah; tanpa ARCore, tanpa test.

**Entry point:** `ARIN_Phase2/app/src/main/java/com/example/rcjoshi/arinphase2/MainActivity.java:23` → daftar user-guide (`ExpandableListView`, `prepareListData` `:138-142`); navigasi Prev/Next lewat bottom nav (`:31-52`).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `MainActivity` | `ARIN_Phase2/.../MainActivity.java:23-52` | layar panduan, tombol Next → `Destination` |
| `SourceDetection` | `ARIN_Phase2/.../SourceDetection.java:53` | activity kamera/galeri + tombol capture/detect/gallery (`:123-135`) |
| `detectText` / `detectSource` | `SourceDetection.java:256`, `:317` | OCR papan → cocokkan ke daftar zona asal |
| `SourceIdentification` | `SourceIdentification.java:169`, `:224` | varian kedua alur OCR + identifikasi asal |
| `NavigateBasic` | `ARIN_Phase2/.../NavigateBasic.java:26` | layar navigasi (4 caller internal) |
| `PointerDrawable` | `ARIN_Phase2/.../PointerDrawable.java:12` | panah/pointer digambar di canvas (dipakai `ARNavigation` & `SourceDetection`) |
| `StepDetector` | `ARIN_Phase2/.../StepDetector.java:5`, `:29` | deteksi langkah dari accelerometer; `STEP_DELAY_NS`/`STEP_THRESHOLD` |
| `SensorFilter` | `ARIN_Phase2/.../SensorFilter.java:8-44` | `sum/norm/normalize/cross/dot` — matematika orientasi |
| `detectText` (sample) | `MLKitText/app/src/main/java/com/example/rcjoshi/mlkittext/MainActivity.java:121` | app contoh ML Kit terpisah |

**Alur kerja singkat:**
1. `MainActivity` menampilkan panduan; Next → `Destination` → `SourceDetection` (`MainActivity.java:45-47`).
2. User `takePhoto()` atau pilih galeri (`SourceDetection.java:123-150`); tombol Detect hanya jalan kalau ada gambar (`:128-135`).
3. `detectText` (ML Kit) mengekstrak teks papan → `detectSource` mencocokkan ke zona (`:256`, `:317`).
4. `NavigateBasic` membuka preview kamera; `PointerDrawable` menggambar panah arah tujuan (`PointerDrawable.java:12`).
5. `StepDetector.updateAccelerometer` menghitung langkah untuk memperkirakan jarak tempuh (`StepDetector.java:29`, dipanggil `ARNavigation` dan `NavigateBasic`); `SensorFilter` menyediakan vektor ternormalisasi untuk bearing.

**Yang menarik / gotcha:**
- "AR"-nya bukan world tracking: tidak ada ARCore/pose 3D — hanya kamera + `PointerDrawable` 2D. Klaim AR harus dibaca sebagai overlay panah.
- Empat implementasi `detectText` nyaris identik: `ARIN_Phase1/.../SourceDestination.java:200`, `ARIN_Phase2/SourceDetection.java:256`, `ARIN_Phase2/SourceIdentification.java:169`, `MLKitText/.../MainActivity.java:121` — copy-paste antar app, bukan modul bersama.
- `Navigate.java:1-15` di Phase1 masih boilerplate template Android "An example full-screen activity" dengan `AUTO_HIDE_DELAY_MILLIS`/`UI_ANIMATION_DELAY` (`:20-32`), bukan logika navigasi.
- `StepDetector` memakai konstanta keras (`STEP_THRESHOLD`, `STEP_DELAY_NS`) dan state `static` (`mProceedFlag`, `SourceDetection.java:67`) — perilaku langkah bergantung device, tanpa kalibrasi.
- Tidak ada test di seluruh repo; semua entri blast-radius menyebut "no tests found within 3 caller hops".

**Relevansi untuk Family Travel Co-Pilot:** Abaikan sebagai arsitektur (duplikasi app, AR palsu). Yang bisa ditiru hanya idenya: OCR papan/teks lokasi sebagai input "di mana saya" — persis kebutuhan onboarding traveler, tapi implementasikan sekali sebagai modul, bukan 4 salinan.
