# aadilkhalifa-virtual-try-on

**Niche:** Bukan "virtual try-on" pakaian seperti namanya — ini **pengukur ukuran sepatu dari foto kaki**. Pengguna menaruh kaki di atas kertas A4 sebagai referensi skala, memotret dari atas lewat app Flutter, lalu server Python melakukan segmentasi kaki dan mengembalikan panjang kaki dalam cm, yang dikonversi ke ukuran US/UK/EU. Targetnya toko sepatu online / pengguna belanja yang ingin tahu ukuran tanpa mencoba. Bentuknya app demo end-to-end (Flutter + Flask), bukan library.

**Stack:** Python 3 (Flask, OpenCV, scikit-learn `KMeans`, scikit-image `imread`, matplotlib, numpy) di `server/`; Flutter/Dart (`camera`, `http_parser`) di `lib/`.

**Entry point:** `server/app.py:7` → instance Flask; `lib/main.dart:9` → `main()` Flutter yang membuka kamera lalu `runApp(CameraApp())`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `app` (Flask) | `server/app.py:7` | Server; 3 route: `GET/POST /`, `POST /image`, `POST /form` |
| `get_image` | `server/app.py:18-24` | Terima file `img`, simpan `new.jpeg`, panggil `main()` |
| `main` | `server/main.py:34` | Pipeline: preprocess → cluster → edge → bbox → crop → overlay → hitung |
| `preprocess` | `server/utils.py:12-19` | RGB→HSV, Gaussian blur 9×9, normalisasi `/255` |
| `kMeans_cluster` | `server/utils.py:73-88` | `KMeans(n_clusters=2)` memisahkan kaki dari latar |
| `getBoundingBox` | `server/utils.py:98` | Kontur + polygon pembatas |
| `calcFeetSize` | `server/utils.py:136` | Panjang kaki → cm memakai skala kertas A4 |
| `CheckSizePage` | `lib/checkSizePage.dart:11` | Layar instruksi "taruh kertas A4", ambil foto, upload |
| `getUS` / `getEURO` / `getUK` | `lib/checkSizePage.dart:257,277,297` | Tabel konversi ukuran di klien |

**Alur kerja singkat:**
1. `CheckSizePage` menampilkan dialog instruksi kertas A4 (`checkSizePage.dart:22-39`) lalu memotret via `camera`.
2. Foto di-upload multipart ke `POST /image` (`app.py:18-24`), server menyimpannya sebagai `new.jpeg`.
3. `main` menjalankan `preprocess` → `kMeans_cluster` → `edgeDetection` → `getBoundingBox`, menyimpan tiap tahap ke folder `output/` (`main.py:48-72`).
4. `cropOrig` + `overlayImage` membuat kanvas pembanding berwarna, lalu edge+bbox diulang untuk hasil akhir (`main.py:66-72`).
5. `calcFeetSize(pcropedImg, fboundRect)/10` dikembalikan sebagai string `"feet size (cm): ..."` (`main.py:74`).
6. Klien memetakan cm → `getUS`/`getEURO`/`getUK`.

**Yang menarik / gotcha:**
- Nama repo menyesatkan: **tidak ada try-on pakaian sama sekali**; seluruh kode adalah pengukuran kaki 2D. Verifikasi lewat `main.py:34-75` dan `checkSizePage.dart:22-39`.
- `POST /form` (`app.py:26-50`) hanya menulis 5 field form ke `data.csv` — jalur data collection yang tidak berhubungan dengan pengukuran.
- `main.py` menyimpan ~7 gambar debug ke `output/` setiap request dan memuat `matplotlib` yang tidak dipakai — biaya per-request besar untuk endpoint publik.
- Nol test, nol validasi input: `request.files["img"]` langsung di-`save` dan `main` langsung `imread` (`app.py:22-24`, `main.py:36`). File non-gambar = 500.
- Bergantung pada asumsi A4 selalu terlihat penuh & tegak lurus; tidak ada deteksi paper/perspektif di kode yang terlihat.

**Relevansi untuk Family Travel Co-Pilot:** Abaikan implementasinya. Yang bisa ditiru hanya idenya: **objek referensi berskala (A4) sebagai kalibrasi** kalau Co-Pilot perlu mengukur sesuatu dari foto user. Pipeline KMeans-untuk-segmentasi terlalu rapuh untuk produksi.
