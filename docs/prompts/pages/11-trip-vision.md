# 11 — AI Vision Sweep + On-Device YOLO + WebAR 3D + HITL (`/trip/vision`)

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1/§3/§6, `docs/SPEC.md` §4 P1 butir 9, `docs/architecture-critique-webar.md` §2/§5, `docs/DESIGN-SYSTEM.md` §3–§5 butir 4, `docs/adr/0001`–`0003`.

## 1. Tujuan

**Screen** **Vision Sweep** (Artboard 09) khusus **Member** `ADULT` (`KID` dialihkan ke `/kid`) untuk dua konteks fisik: **Cek Bagasi & Jok Mobil** (`VEHICLE_OFFLOAD` saat `ARRIVAL_OFFLOADING`) dan **Cek Sudut Kamar** (`ROOM_CHECKOUT` saat `FINAL_SWEEP`). Menggabungkan 4 lapisan teknologi nyata dari `adopt/*`:
1. **Kamera Live & Fallback Upload:** `CameraFeed` + tombol `[AMBIL FOTO CEK]`, `Dropzone` upload file bila kamera ditolak/desktop, dan tombol `Foto Contoh Demo` untuk penjurian.
2. **Power Feature `onDeviceYolo` (default `ON`, lazy-loaded):** deteksi objek real-time lokal di browser (ONNX Runtime Web / Web Worker dari `nomi30701-yolo-*` / `Hyuto-yolov8-*`) sebagai *pre-scan* instan dan fallback saat offline.
3. **Power Feature `webar3d` (default `ON`, lazy-loaded):** overlay bounding box spasial 3D + pin hologram memori `pgvector` (`pmndrs-xr` / `google-xrblocks` / `cynthiachiu`), otomatis jatuh ke **Canvas 2D Overlay** (`box_2d` skala `0–1000`) bila perangkat tidak mendukung WebXR.
4. **Cloud Vision + HITL Guardrail:** mengirim foto terkompresi ke `POST /api/trips/:tripId/vision` lewat `lib/api.ts`; deteksi `confidence >= 0.8` memunculkan kartu peringatan merah (`--alert-missing`), sedangkan `0.5–0.79` memunculkan **Overlay** HITL Guardrail (`--warn-hitl`) dengan pilihan **`[Masukkan ke Daftar]`** (`POST /items` + SSE broadcast) atau **`[Sudah Aman / Abaikan]`**.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/trip/vision/page.tsx` | Server Component tipis yang me-render `<VisionSweepScreen />` |
| `components/vision/VisionSweepScreen.tsx` | header adaptif konteks mobil/kamar, viewfinder kamera + switch mode `Canvas 2D / WebAR 3D / YOLO Live`, tombol jepret/upload/sample, hasil deteksi |
| `components/vision/CameraViewport.tsx` | stream kamera (`getUserMedia` rear camera) + overlay Canvas 2D `box_2d` (diadaptasi dari `Crowdsense/CameraFeed.tsx`) |
| `components/vision/YoloLiveWorker.tsx` | **Power Feature** `onDeviceYolo` (lazy-loaded Web Worker ONNX Runtime Web + `isProcessingRef` gate) |
| `components/vision/WebArSpatialOverlay.tsx` | **Power Feature** `webar3d` (lazy-loaded `@react-three/xr` + hologram pin memori `pgvector`, fallback otomatis ke Canvas 2D) |
| `components/vision/HitlGuardrailOverlay.tsx` | **Overlay** konfirmasi HITL untuk deteksi `0.5–0.79` (`[Masukkan ke Daftar]` / `[Sudah Aman]`) |

Endpoint di **Screen** ini: `POST /api/trips/:tripId/vision` (selalu sertakan `:tripId`), `POST /api/trips/:tripId/items`, dan `GET /api/trips/:tripId/memories` — semuanya lewat `lib/api.ts`.

Kontrak guard, koordinat `box_2d`, privasi & closed-loop HITL yang mengikat:
- **Guard mount, peran & fase:** tanpa `pb.session` → `router.replace("/")` (0 request); `401`/`404` → `clearSession()` + `/`; `KID`/`TODDLER` atau `403 ROLE_LOCKED` → `router.replace("/kid")` tanpa toast. Tanpa override Demo (`?context=...&sample=1`), konteks otomatis mengikuti **Phase** (`ARRIVAL_OFFLOADING` → `VEHICLE_OFFLOAD`, `FINAL_SWEEP` → `ROOM_CHECKOUT`; **Phase** lain dialihkan ke `/trip` dengan 0 request vision).
- **Pemetaan `box_2d` `[ymin, xmin, ymax, xmax]` (0–1000) & rasio pratinjau:** `left = xmin / 10 %`, `top = ymin / 10 %`, `width = (xmax - xmin) / 10 %`, `height = (ymax - ymin) / 10 %`. Kunci `aspectRatio` wadah pratinjau persis sama dengan dimensi frame nyata (`videoWidth/videoHeight` atau `naturalWidth/naturalHeight`) agar kotak sejajar 1:1 tanpa crop/letterbox.
- **Payload `POST /api/trips/:tripId/items` (tepat 5 kunci, jangan pernah ikutkan `imageBase64`):** `{ name: d.label, assignedTo: me.id, category: "ESSENTIAL", storageZone, offloadPolicy }` — untuk `VEHICLE_OFFLOAD`: `CABIN` / `MUST_OFFLOAD`; untuk `ROOM_CHECKOUT`: `ROOM` / `CHECKOUT_ONLY`. Tidak perlu `GET /trips/:id` lanjutan (SSE menyiarkan `item.created`).
- **Closed-loop `handled` gate pada tombol `Selesai` (`Finish`):**
  - Deteksi `WARNING_FOUND` (`>= 0.8`): 1 tombol **`Saya sudah cek`** → menandai `handled` lokal & mengubah kotak menjadi hijau `--action-done` (**0 API request**).
  - Deteksi `NEEDS_CONFIRMATION` (`0.5–0.79`): 2 tombol **`Masukkan ke Daftar`** (baru ditandai `handled` setelah `POST /items` sukses) dan **`Sudah Aman`** (lokal hijau, **0 API request**).
  - Tombol **`Selesai`** tetap `disabled` sampai **seluruh** deteksi (`>= 0.5`) berstatus `handled` (langsung aktif bila 0 deteksi); klik `Selesai` kembali ke `/trip` (**0 API request**, tidak mengubah **Phase**).
  - Tombol **`Ulangi Foto`** mereset `result`, `handled`, `imageBase64`, `scanId`, menghapus semua kotak, dan menghentikan track kamera (**0 API request**).
- **Privasi, batas 2 MB & stream kamera:** kompres JPEG kualitas `0.8` (sisi terpanjang ≤ `1024px`); tangani `413 PAYLOAD_TOO_LARGE` secara spesifik (`"Foto terlalu besar, coba lagi."`, tanpa auto-retry). Simpan `imageBase64` & `scanId` di memori saja (jangan pernah tulis ke `localStorage`/`IndexedDB`), dan selalu hentikan semua `MediaStream` track (`track.stop()`, `video.srcObject = null`) pasca-jepret, saat `Ulangi Foto`, dan saat unmount.

## 2. Screen & state

Kanvas: satu kolom penuh, `min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`, padding bawah `24px` + `env(safe-area-inset-bottom)`.

| # | Elemen | Posisi & ukuran | Jarak |
|---|---|---|---|
| 1 | Header adaptif | tombol kembali ke `/trip` (`44×44 px`) + judul (`Cek Bagasi & Jok Mobil` atau `Cek Sudut Kamar`, `18px` 600) + pill switcher konteks | atas `12px`, bawah `12px` |
| 2 | Strip status **Power Feature** | badge status aktif `YOLO On-Device` & `WebAR 3D` (dengan tautan cepat ke `/settings` untuk mematikan) | bawah `12px` |
| 3 | Viewfinder / Hasil Foto | rasio `4:3` (min `280px`), radius `24px`, bingkai sudut; melapiskan `<YoloLiveWorker />` / `<WebArSpatialOverlay />` / Canvas 2D `box_2d` (merah `--alert-missing` untuk `>= 0.8`, amber `--warn-hitl` untuk `0.5–0.79`, hijau `--action-done` untuk aman) | bawah `16px` |
| 4 | Baris aksi jepret & fallback | CTA utama **`[AMBIL FOTO CEK]`** (`60px`, `--action-camera` teks putih) + baris sekunder `Upload Foto` (`Dropzone`, `48px`) & `Pakai Foto Contoh` (`48px`) | bawah `16px` |
| 5 | Daftar kartu deteksi & tombol `Ulangi Foto` / `Selesai` | kartu tiap temuan (`label`, `{owner} · {area}`, `Math.round(confidence*100)%` `tabular-nums`, tombol `Saya sudah cek` untuk `>= 0.8` atau `Masukkan ke Daftar` / `Sudah Aman` untuk `0.5–0.79`) + baris bawah `Ulangi Foto` (`48px`) & `Selesai` (`56px`, aktif setelah semua deteksi `handled`) | bawah `24px` |

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal (Live / Siap) | Kamera aktif atau Dropzone siap | Viewfinder + bingkai sudut; bila `onDeviceYolo` `ON`, kotak pra-deteksi live tampil mulus | Tap `AMBIL FOTO CEK` atau `Pakai Foto Contoh` |
| Loading | Foto sedang dianalisis `POST /vision` | Overlay processing ringan di atas foto + progress bar, tombol jepret `aria-busy="true"` | Menunggu respons JSON terstruktur |
| Warning (`>= 0.8`) & HITL (`0.5–0.79`) | Respons `status: "WARNING"` / `"NEEDS_CONFIRMATION"` | Kotak bounding box merah & amber tergambar persis sesuai `box_2d`; untuk item `0.5–0.79`, `HitlGuardrailOverlay` muncul meminta konfirmasi | Klik `Masukkan ke Daftar` (`POST /items` + SSE) atau `Sudah Aman` |
| Clean (Empty temuan) | `detections.length === 0` atau semua sudah ditangani | Kartu hijau `--action-done` `"Area Aman — tidak ada barang tertinggal"` + tombol `Kembali ke Trip` | Lanjut ke `/trip` |
| Error | Izin kamera ditolak atau `POST /vision` gagal (`413`/`500`) | Bila kamera ditolak → `Dropzone` upload & `Pakai Foto Contoh` langsung menonjol; bila API gagal → toast `sonner` + tombol `Ulangi Foto` | Tidak pernah buntu tanpa kamera |
| Offline | `navigator.onLine === false` | Banner offline; bila `onDeviceYolo` `ON`, deteksi lokal tetap bekerja di browser; analisis cloud menampilkan toast butuh internet | Hasil temuan lokal tetap bisa dimasukkan ke antrean |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Judul Mobil / Kamar | `Check Car Trunk & Seats` / `Check Room Corners` | `Cek Bagasi & Jok Mobil` / `Cek Sudut Kamar` |
| CTA Jepret | `CAPTURE & CHECK` | `AMBIL FOTO CEK` |
| Fallback Upload / Contoh | `Upload photo` / `Use sample photo` | `Unggah foto` / `Pakai foto contoh` |
| Status Analisis | `Scanning for forgotten items…` | `Memeriksa barang tertinggal…` |
| HITL Judul | `Is this item yours?` | `Apakah benda ini milik keluarga?` |
| HITL Isi | `Detected "{label}" near {area} ({pct}% confidence).` | `Terdeteksi "{label}" di {area} (keyakinan {pct}%).` |
| HITL CTA 1 / 2 | `Add to Trip List` / `All Clear / Ignore` | `Masukkan ke Daftar` / `Sudah Aman / Abaikan` |
| Warning CTA & Kontrol bawah | `I've Checked` · `Retake Photo` · `Finish` | `Saya sudah cek` · `Ulangi Foto` · `Selesai` |
| Error ukuran 413 | `Photo is too large, try again.` | `Foto terlalu besar, coba lagi.` |
| Status Bersih | `Area clear — nothing left behind!` | `Area aman — tidak ada barang tertinggal!` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Card`, `Badge`, `AlertDialog`) **bebas dipilih coding agent** (ADR-0003). Seluruh teknologi kamera, vision, YOLO, dan WebAR berasal dari `adopt/*`:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Kamera live + overlay Canvas 2D `strokeRect` | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L287-L341`, `#L485-L530` | Boleh disalin/diadaptasi langsung (ADR-0001); ganti koordinat ke skala `0–1000` (`[ymin, xmin, ymax, xmax]`) |
| Pemetaan koordinat `box_2d` & downscale | `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx#L71-L90`, `#L150-L164` | Kompres sisi terpanjang ≤ 1024px sebelum kirim ke `/api/trips/:id/vision` |
| Upload / drag-drop foto fallback | `adopt/shadcnblocks-kibo/packages/dropzone/index.tsx#L36-L202` | Mendukung `capture="environment"` di HP & drag-drop di desktop |
| On-Device YOLO (`onDeviceYolo`) | `adopt/nomi30701-yolo-object-detection-onnxruntime-web/src/hooks/useInferenceWorker.js#L3-L39`, `src/utils/inference-pipeline.js#L22-L65`, `adopt/Hyuto-yolov8-seg-onnxruntime-web` | **Power Feature** default `ON`, lazy-loaded di Web Worker dengan `isProcessingRef` gate; jangan telan error diam-diam (lihat temuan codegraph) |
| WebAR 3D Overlay (`webar3d`) | `adopt/pmndrs-xr/packages/react/xr/src/xr.tsx#L62`, `adopt/google-xrblocks`, `adopt/cynthiachiu-3D-WebXR-Furniture` | **Power Feature** default `ON`, lazy-loaded via `dynamic(..., { ssr: false })`; cek `navigator.xr?.isSessionSupported('immersive-ar')` → fallback otomatis ke Canvas 2D |
| HITL Guardrail **Overlay** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/alert-dialog.tsx#L183-L196` | Aksen `--warn-hitl` untuk confidence `0.5–0.79` |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `VisionSweepScreen.tsx` & `HitlGuardrailOverlay.tsx` | Alur dua konteks (`VEHICLE_OFFLOAD` / `ROOM_CHECKOUT`), pembagian ambang `>= 0.8` vs `0.5–0.79`, dan sinkronisasi keputusan ke `POST /items` + SSE. |
| Preset `sample=1` untuk Demo Juri | Memungkinkan pengujian penuh **Vision Sweep** & HITL dari desktop tanpa kamera fisik. |

## 6. Acceptance Criteria

1. **Given** `ADULT` membuka `/trip/vision?context=VEHICLE_OFFLOAD&sample=1` dengan mock aktif, **When** `CAPTURE & CHECK` (atau `Use sample photo`) diklik, **Then** `POST /api/trips/:tripId/vision` dipanggil lewat `lib/api.ts`, kotak `box_2d` tergambar presisi di dalam rasio pratinjau (`Charger HP` `30%/18%/31%/24%` merah `86%`, `Botol susu anak` `9%/51%/25%/19%` amber `62%`), `Selesai` masih `disabled`, dan `HitlGuardrailOverlay` / kartu konfirmasi tampil untuk `62%`.
2. **Given** deteksi `WARNING_FOUND` (`Charger HP`, `86%`) tampil, **When** tombol `Saya sudah cek` diklik, **Then** 0 API request dikirim, border kotak berubah ke `--action-done` hijau, dan `Selesai` tetap `disabled` sampai `Botol susu anak` (`62%`) juga ditangani.
3. **Given** `NEEDS_CONFIRMATION` (`Botol susu anak`) tampil, **When** `Add to Trip List` diklik, **Then** `POST /api/trips/:tripId/items` mengirim tepat 5 kunci (`CABIN`/`MUST_OFFLOAD` untuk mobil; `ROOM`/`CHECKOUT_ONLY` untuk kamar; tanpa `imageBase64`), toast `sonner` muncul, dan begitu semua deteksi `handled` tombol `Selesai` menjadi aktif dan membawa kembali ke `/trip` (0 request).
4. **Given** `All Clear / Ignore` diklik pada deteksi `62%`, **Then** kotak berubah hijau (`data-handled="true"`, 0 request); **When** `Ulangi Foto` diklik, **Then** semua kotak/hasil/scanId terhapus dan track kamera berhenti (0 request).
5. **Given** unggahan melebihi `2 MB` atau server membalas `413 PAYLOAD_TOO_LARGE`, **Then** toast `"Foto terlalu besar, coba lagi."` tampil, 0 kotak dirender, kontrol aktif kembali tanpa auto-retry; `imageBase64` tidak pernah tersimpan di `localStorage`.
6. **Given** izin kamera ditolak, desktop tanpa WebXR (`immersive-ar: false`), atau `pb.powerFeatures.onDeviceYolo === false`, **When** `/trip/vision` dibuka, **Then** masing-masing otomatis jatuh mulus ke `Dropzone`+foto contoh, Canvas 2D overlay, atau langsung cloud/mock vision tanpa error console.
7. **Given** tanpa `pb.session` → `/` (0 request); `KID` → `/kid`; **Phase** non-vision tanpa override demo → `/trip` (0 request).
8. **Given** viewport `360×740`, **When** `/trip/vision` dibuka, **Then** `scrollWidth <= 360`, tombol jepret ≥ `56px`, dan seluruh kontrol HITL ≥ `44px`.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3 (`--alert-missing` untuk `>= 0.8`, `--warn-hitl` untuk `0.5–0.79`, `--action-done` untuk aman), setiap deteksi di canvas juga dirender sebagai daftar teks yang dapat dibaca screen reader.
- **Satu Pintu Data:** analisis foto, tambah item, dan baca memori hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** kamera ditolak → `Dropzone` & foto contoh; WebXR tak didukung → Canvas 2D; model ONNX gagal/dimatikan → langsung cloud/mock vision.
- **Kosakata Kanonik:** gunakan `Vision Sweep`, `Trip`, `Member`, `Zone`, `Overlay`, `Power Feature`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/11-trip-vision/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` (cek guard sesi/`KID`/fase non-vision, `POST /api/trips/:tripId/vision` dengan `sample=1`, presisi kotak `box_2d` `30%/18%/31%/24%` & `9%/51%/25%/19%` di dalam rasio pratinjau, `Saya sudah cek` ubah kotak jadi hijau `--action-done` dengan 0 request, `Masukkan ke Daftar` kirim tepat 5 kunci tanpa `imageBase64`, gate `Selesai` baru aktif setelah seluruh deteksi `handled`, `Ulangi Foto` reset bersih 0 request, error `413 PAYLOAD_TOO_LARGE`, fallback `Dropzone` saat kamera ditolak, fallback Canvas 2D saat `immersive-ar` false, `onDeviceYolo: false` tidak memuat worker, dan `imageBase64` tidak pernah tertulis ke `localStorage`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` (daftar deteksi terbaca screen reader, kontras `--alert-missing`/`--warn-hitl` ≥ 4.5:1, tombol ≥ `44px`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Sesi WebXR `immersive-ar` (`webar3d`) nyata & penempatan pin hologram 3D:** butuh HP Android ARCore / iOS WebXR — uji otomatis hanya memverifikasi deteksi kapabilitas & fallback mulus ke Canvas 2D; sesi AR nyata wajib dieskalasikan ke user.
- **Kamera belakang fisik (`facingMode: "environment"`) & FPS/akurasi model ONNX YOLO (`onDeviceYolo`) pada objek bagasi/kamar asli:** wajib uji manual oleh user di HP nyata (HTTPS).
