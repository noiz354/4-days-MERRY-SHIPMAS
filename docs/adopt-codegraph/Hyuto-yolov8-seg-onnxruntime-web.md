# Hyuto-yolov8-seg-onnxruntime-web

**Niche:** Demo React yang menjalankan **YOLOv8 instance segmentation di browser** lewat `onnxruntime-web` (WASM), tanpa server: gambar di-upload, model menghasilkan bounding box + mask per objek, lalu mask digambar di canvas. Masalah yang dipecahkan: memberi contoh lengkap pasca-processing YOLOv8-seg (preprocess OpenCV, NMS custom, overlay mask) yang biasanya hanya tersedia di Python. Target: developer yang ingin deteksi/segmentasi on-device; bentuknya contoh aplikasi (Vite/React), bukan library npm.

**Stack:** JavaScript + React (`src/App.js`), `onnxruntime-web` (eksekusi model + operasi NMS), `@techstark/opencv-js` (resize, padding, blob, mask), `src/utils/labels.json` (daftar kelas COCO), kanvas 2D untuk render (`src/utils/renderBox.js:6`).

**Entry point:** `src/App.js` (`App`, memanggil `detectImage` 2× untuk dua model) → UI utama; inti pemrosesan `src/utils/detect.js:19` (`detectImage`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `detectImage` | `src/utils/detect.js:19` | Pipeline penuh: preprocess → net.run → nms.run → mask |
| `preprocessing` | `src/utils/detect.js:135` | OpenCV: RGBA→BGR, `divStride`, padding, `blobFromImage` |
| `divStride` | `src/utils/detect.js:176` | Bulatkan ukuran gambar ke kelipatan stride 32 |
| `overflowBoxes` | `src/utils/detect.js:194` | Klip box agar tidak keluar batas `maxSize` |
| `numClass` | `src/utils/detect.js:7` | Jumlah kelas dari `labels.json` → dipakai sebagai konfigurasi NMS |
| `renderBoxes` | `src/utils/renderBox.js:6` | Gambar box/label ke canvas |
| `Colors` | `src/utils/renderBox.js` | Palet warna per kelas |
| `Loader` | `src/components/loader.js:4` | Indikator saat model dimuat |

**Alur kerja singkat:**
1. `App` memuat dua `InferenceSession` (model deteksi + model NMS) — modul NMS ikut diekspor ke ONNX, bukan dihitung di JS.
2. `detectImage` (`:19`) membersihkan canvas (`:29`) lalu memanggil `preprocessing` (`:135`).
3. `preprocessing` resize ke kelipatan 32 (`divStride`, `:176`), padding hitam ke persegi (`:150`), normalisasi 1/255 + swapRB (`:152-159`), mengembalikan `[blob, xRatio, yRatio]`.
4. `session.net.run({images})` menghasilkan `output0` (deteksi) dan `output1` (koefisien segmen) (`:45`); `session.nms.run({detection, config})` memfilter box (`:46`); `config` = `[numClass, topk, iouThreshold, scoreThreshold]` (`:36-44`).
5. Mask digabung jadi overlay `uint8` (`:49`) dan digambar bersama box via `renderBoxes` (`renderBox.js:6`), memakai `xRatio`/`yRatio` untuk memetakan balik ke koordinat gambar asli.

**Yang menarik / gotcha:**
- **NMS ada di dalam model ONNX**, bukan di JS — ini yang membuat demo ringkas, tapi berarti model harus diekspor khusus (dua output). Model YOLOv8 standar tidak bisa langsung dipakai.
- Padding tidak di-center: hanya kanan & bawah (`copyMakeBorder(..., 0, yPad, 0, xPad)`, `:150`), sehingga koordinat objek bergeser ke kiri-atas; kompensasinya lewat rasio, bukan offset.
- `overflowBoxes` (`:194`) memutasi array box in-place — pola rawan bila box dipakai ulang.
- Nol test, nol TypeScript: seluruh kontrak (bentuk tensor, urutan output) hanya terdokumentasi di komentar JSDoc `:9-17`.

**Relevansi untuk Family Travel Co-Pilot:** Tiru teknik "model + NMS dalam satu ONNX" bila ingin klasifikasi/segmentasi foto destinasi di klien; pipeline OpenCV-nya tidak relevan untuk backend Node.
