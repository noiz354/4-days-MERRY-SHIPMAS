# jeeliz-jeelizGlassesVTOWidget

**Niche:** Widget *virtual try-on* kacamata di browser: webcam → deteksi wajah → render model kacamata 3D di atas wajah, termasuk mode penyesuaian posisi. Di repo ini yang tampak sebagai kode hanyalah demo integrasi React/Vite; inti pelacakan wajah + renderer dikirim sebagai bundle `jeelizvtowidget` (tidak terindeks codegraph), sehingga repo praktis berfungsi sebagai contoh pakai dan dokumentasi API.

**Stack:** JavaScript/JSX, React, Vite (demo `reactViteIntegrationDemo`), dependency `jeelizvtowidget` (WebGL + deteksi wajah, diimpor sebagai paket). Tidak ada TypeScript.

**Entry point:** `reactViteIntegrationDemo/src/App.jsx` → merender `AppCanvas`; `reactViteIntegrationDemo/src/components/AppCanvas.jsx:11` → `init_VTOWidget`, titik integrasi seluruh widget.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `init_VTOWidget` | `AppCanvas.jsx:11-53` | Memanggil `JEELIZVTOWIDGET.start({...})` dengan canvas, placeholder, SKU, callback |
| `AppCanvas` | `AppCanvas.jsx:56-75` | Komponen React; refs placeholder/canvas/tombol; memasang widget saat mount |
| `set_glassesModel` | `AppCanvas.jsx` (dalam file yang sama) | Ganti model kacamata berdasarkan SKU |
| `enter_adjustMode` | `AppCanvas.jsx:68-73` | Masuk mode geser/scale kacamata; menyembunyikan tombol lain |
| `exit_adjustMode` | `AppCanvas.jsx:75` | Keluar mode adjust |
| `toggle_loading` | `AppCanvas.jsx:64-66` | Callback `LOADING_START/END` → show/hide overlay |
| `onError` switch | `AppCanvas.jsx:29-51` | Menangani `WEBCAM_UNAVAILABLE`, `INVALID_SKU`, `PLACEHOLDER_NULL_*`, `FATAL` |

**Alur kerja singkat:**
1. `AppCanvas` membuat `refPlaceHolder` + `refCanvas` dan memanggil `init_VTOWidget` (`AppCanvas.jsx:11`).
2. `JEELIZVTOWIDGET.start` diberi `sku: 'empty'` dan `searchImageMask` untuk tampilan "wajah belum ketemu" (`:21-25`).
3. Saat kamera siap, `callbackReady` jalan (`:26-28`); saat loading, `toggle_loading` menampilkan overlay.
4. User memilih model → `set_glassesModel` mengganti SKU.
5. User menekan adjust → `enter_adjustMode`/`exit_adjustMode` mengubah state UI tombol (`:68-75`).
6. Error dilaporkan sebagai label string, bukan exception, dan harus dipetakan sendiri ke pesan UI (`:29-51`).

**Yang menarik / gotcha:**
- API berbentuk **imperatif global** (`JEELIZVTOWIDGET.start/enter_adjustMode`), bukan React hooks; state React dan state widget harus disinkronkan manual lewat ref.
- Kontrak error berupa string label; `onError` default di demo hanya `alert()` dan `break` kosong — tidak ada penanganan nyata, mudah tertinggal saat produksi.
- Loading indicator bergantung pada callback widget (`LOADING_START/END`), bukan state React; kalau callback tidak terpanggil, overlay bisa nyangkut.
- Hanya satu file komponen yang terindeks; mesin inti (deteksi wajah, morphing kacamata) adalah black box pihak ketiga — tidak bisa dipelajari dari repo ini.
- Tidak ada test sama sekali ("no tests found" pada semua simbol).

**Relevansi untuk Family Travel Co-Pilot:** Abaikan untuk fitur inti travel; baru relevan jika ada kebutuhan try-on produk (kacamata/aksesori) untuk partner. Kalau diadopsi, tiru pola callback loading/error-nya, jangan tiru `alert()`.
