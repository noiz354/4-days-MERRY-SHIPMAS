# GitUtk-AR-Menu

**Niche:** Menu restoran AR berbasis web: setiap hidangan punya foto, dan dari satu foto admin bisa **membangkitkan model 3D (GLB)** lalu pelanggan melihat hidangan itu sebagai objek 3D di kamera (WebAR) atau di viewer 3D. Masalah yang dipecahkan: restoran tidak punya aset 3D — alur foto → hapus background → generate GLB → simpan di menu membuat AR menu bisa dibuat tanpa 3D artist. Target: pemilik restoran/kafe; bentuknya aplikasi Next.js + panel admin.

**Stack:** TypeScript + Next.js App Router (`app/api/**`), React + Tailwind/shadcn (`components/ui/*`), Cloudinary (upload gambar, `lib/cloudinary.ts:4`), A-Frame 1.4.2 + AR.js (dimuat dari CDN), Google `<model-viewer>` (`components/ModelViewer.tsx:13`), Python + `gradio_client` ke HuggingFace Space TRELLIS (`scripts/generate3d.py:41-44`).

**Entry point:** `app/api/dishes/route.ts` (`Dish` dari `lib/dishes.ts:1`, 21 pemanggil) → API menu; UI publik `components/HomePageClient.tsx` → `DishCard` (`components/DishCard.tsx:15`); halaman detail `components/DishPageClient.tsx` → `ModelViewer` / `ArCameraOverlay`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `Dish` | `lib/dishes.ts:1` | Tipe/model hidangan (21 pemanggil) |
| `DishCard` | `components/DishCard.tsx:15` | Kartu hidangan di beranda |
| `ModelViewer` | `components/ModelViewer.tsx:13` | Viewer 3D `<model-viewer>` + fullscreen (`:115`), reset kamera (`:105`) |
| `ArCameraOverlay` | `components/ArCameraOverlay.tsx:15` | Overlay kamera WebAR (A-Frame + AR.js) |
| `loadScript` | `components/ArCameraOverlay.tsx:30` | Inject script CDN A-Frame/AR.js saat overlay dibuka |
| `AiModelGeneratorSection` | `components/AiModelGeneratorSection.tsx:85` | Panel admin generate model dari foto |
| `removeImageBackground` | `components/AiModelGeneratorSection.tsx:35` | Hapus background via canvas di browser |
| `uploadImageToCloudinary` | `app/api/admin/generate-3d/route.ts:24` | Simpan gambar sumber ke Cloudinary |
| `generate_glb` | `scripts/generate3d.py:56` | Foto → GLB memakai Space TRELLIS |

**Alur kerja singkat:**
1. Admin buka `AiModelGeneratorSection` (`:85`), pilih foto hidangan.
2. `removeImageBackground` (`:35`) memotong background di canvas klien → `POST /api/admin/generate-3d`.
3. Route meng-upload gambar (`uploadImageToCloudinary`, `:24`) dan memanggil `scripts/generate3d.py` → `generate_glb` (`:56`) yang mengirim gambar ke HF Space `trellis-community/TRELLIS` (`:43`).
4. GLB disimpan dan dihubungkan ke `Dish` (`lib/dishes.ts:1`) lewat `POST /api/dishes` (dipanggil `AiModelGeneratorSection.tsx`).
5. Pelanggan melihat `ModelViewer` (`:13`) atau membuka `ArCameraOverlay` (`:15`) yang memuat A-Frame + AR.js dari CDN (`:46-50`) untuk menempatkan model di kamera.

**Yang menarik / gotcha:**
- Pipeline 3D bergantung pada **HuggingFace Space publik** (`scripts/generate3d.py:43`) lewat `gradio_client`; kode harus menangani output yang bisa berupa string path atau dict FileData (`_extract_path`, `:47-53`) — bukti API Gradio tidak stabil antar versi.
- AR.js dan A-Frame dimuat runtime dari CDN di dalam `useEffect` (`ArCameraOverlay.tsx:46-50`), bukan dependensi npm — tidak ada lockfile versioning, rawan break.
- `loadScript` sengaja me-resolve walau `onerror` (`:40`) — kegagalan CDN tidak terlihat sebagai error.
- Tidak ada satu pun test ("no tests found" di semua simbol) untuk alur generate 3D maupun AR.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola "foto → aset 3D via API eksternal + fallback viewer" hanya jika butuh preview destinasi 3D; untuk co-pilot itinerary, AR-nya bisa diabaikan total.
