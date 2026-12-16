# Alur Demo & Pengujian End-to-End (E2E) — TripPack (Family Travel Co-Pilot)

Dokumen ini merangkum alur demo yang utuh untuk presentasi jarak jauh (Zoom Remote / Jury Demo) serta cara verifikasinya memakai **MCP chrome-devtools** pada `https://v73169.tail3689cd.ts.net/trippack`.

> Salinan dari `/mnt/d/Downloads/trippack-agent-testing/trippack_e2e_demo_flow.md` — bagian rekomendasi skill Playwright/k6/CDP manual diganti tool MCP chrome-devtools (nama tool persis seperti di server MCP). Isi alur demo tidak diubah.

**Cara pakai tool di dokumen ini:** semua tool chrome-devtools butuh `pageId` (dari `list_pages` / `new_page`). Ambil `take_snapshot` dulu untuk dapat `uid` elemen sebelum `click`/`fill`, lalu `wait_for` teks yang diharapkan setelah aksi — klik sinkron sering belum flush ke React, state baru terlihat di snapshot/`evaluate_script` berikutnya.

---

## Prinsip Perbaikan Alur Demo

Pada kondisi saat ini, tombol **`Start Jury Demo Mode`** langsung melompat ke `/trippack/debrief` (halaman kesimpulan pasca-perjalanan). Untuk demo yang utuh (*proper*), alur demo harus berjalan **kronologis** mengikuti siklus perjalanan:

`Landing (/trippack)` → `Setup (/setup/1–4)` → `Kolaborasi (/join)` → `Fase Aktif (Before Departure → On the Road → Unloading)` → `Kesimpulan (/debrief & Full Analytics)`

---

## Peta Alur Demo End-to-End per Fitur

| Tahap | Halaman / Route | Fitur yang Didemokan | Aksi & Catatan Demo Zoom | Verifikasi MCP chrome-devtools |
| :--- | :--- | :--- | :--- | :--- |
| **1. Pembukaan** | `/trippack` | Landing card, pengalih bahasa **`EN` / `ID`**, tiga opsi awal | Uji switch bahasa instan (`EN` ↔ `ID`), lalu klik **`Start Jury Demo Mode`** (idealnya membuka mode setup *pre-filled*, bukan langsung `/debrief`). | `new_page` → `navigate_page` ke `/trippack`; `take_snapshot` untuk `uid` tombol bahasa & **`Start Jury Demo Mode`**; `click` switch → `wait_for` teks hasil switch; catat URL akhir di snapshot — **gagal** bila langsung `/trippack/debrief` (bukti bug alur di atas). |
| **2. Setup Perjalanan** | `/trippack/setup/1` – `4` | Input keluarga (`Family name`, `Your name`), peran (`Dad`, `Mom`, `Other adult`), **`Hold to fill by voice`** | Tunjukkan data *pre-filled* (*Budi Family*). Uji input teks dan demonstrasikan fitur suara (siapkan *fallback* preset jika mikrofon bentrok dengan Zoom). | `fill_form` sekali jalan untuk semua field dari `uid` snapshot (jangan `fill` satu-satu); `wait_for` teks step berikutnya per langkah `/setup/1`→`4`; suara: hanya bila demo punya sinyal sintetis — bila tidak, tandai `BLOCKED` (butuh izin mic), bukan lulus/gagal. |
| **3. Kolaborasi Keluarga** | `/trippack/join` | Gabung perjalanan dengan **kode 6 digit** | Buka tab/jendela kedua di Zoom (*split-screen*) untuk memasukkan kode 6 digit dari host agar audiens melihat sinkronisasi antar-anggota keluarga. | `new_page` kedua dengan `isolatedContext: "member"` (context host & member terpisah total — cookie/storage tidak bocor); `list_pages` untuk daftar `pageId`, `select_page` untuk berpindah; `fill` kode 6 digit di page member → `wait_for` teks trip yang sama muncul di kedua page. |
| **4. Eksekusi Perjalanan** | Fase *Before Departure*, *On the Road*, *Unloading* | Kartu Co-Pilot per fase, *Saved by Co-Pilot* (*Tas obat*, *Susu kotak & buah*, *Charger HP*), mode **offline** | Centang barang krusial sebelum berangkat, tampilkan rute (*Jakarta → Rest Area KM 57 → SPBU KM 88 → Lembang*), dan simulasikan mode *Offline* untuk membuktikan *"keeps working without signal"*. | Centang via `click` `uid` item → `wait_for` *"Saved by Co-Pilot"*; offline via `emulate({pageId, networkConditions: "Offline"})` (satu panggilan men-set semua emulation — sertakan viewport bila perlu sekalian) → `navigate_page` reload → `evaluate_script` cek `navigator.onLine` + teks UI tetap termuat; `list_network_requests` untuk request yang gagal. |
| **5. Debrief & Analitik** | `/trippack/debrief` | Peta Leaflet, *Readiness Score* (`87/100`, Grade A), *Timeline*, *Saved learnings*, *Telegram Share*, *Full Analytics* | Tambahkan catatan di **"Add a learning for next time…"** → **"Save learning"**, tunjukkan pratinjau **"Share summary to Telegram"**, klik **"Use these learnings for next trip"**, lalu tutup dengan tab **`Full Analytics`** (*Phase durations*, *Per-Member breakdown*, *30-day heatmap*). | `fill` catatan + `click` **"Save learning"** → `wait_for` catatan tampil; `take_screenshot` tab *Full Analytics*; `lighthouse_audit` untuk cek a11y/SEO halaman ini. Jangan benar-benar menekan kirim Telegram saat verifikasi — cukup pratinjau. |

Sesudah tiap tahap: `list_console_messages` dengan `types: ["error", "warn"]` — halaman yang tampak normal tapi console error = belum lulus.

---

## Verifikasi dengan MCP chrome-devtools (pengganti Playwright/k6/CDP manual)

### 1. Browser E2E — `new_page` / `navigate_page` / `take_snapshot` / `fill_form` / `wait_for`
- **Fungsi:** menjalankan skenario pengguna nyata dari awal sampai akhir di browser yang dikontrol agent (bukan headless terpisah seperti Playwright).
- **Cakupan di TripPack:**
  - Navigasi berantai `/trippack` → `/setup/1` hingga `/setup/4` → fase perjalanan → `/debrief`, dengan `take_snapshot` sebelum setiap klik untuk mendapat `uid` yang valid.
  - Skenario host + anggota: dua `new_page` dengan `isolatedContext` berbeda (`"host"` vs `"member"`), kode 6 digit dimasukkan di page member; `list_pages`/`select_page` untuk berpindah antar-page.
  - Verifikasi state form lewat `fill_form` (satu panggilan untuk semua field), lalu `wait_for` teks yang membuktikan state tersimpan (mis. isi *Per-Member breakdown*, catatan *"Save learning"*).

### 2. Network & Offline — `emulate` + `list_network_requests`
- **Fungsi:** emulasi kondisi jaringan di level browser (`networkConditions: "Offline" | "Slow 3G" | "Fast 3G" | "Slow 4G" | "Fast 4G"`, plus `cpuThrottlingRate`, viewport, geolocation, user agent) tanpa memutus internet mesin agent.
- **Cakupan di TripPack:** klaim *"After the trip starts, this screen keeps working without signal"* — `emulate` Offline → reload → `evaluate_script` baca `navigator.onLine` dan teks UI; `list_network_requests`/`get_network_request` untuk melihat request mana yang gagal/pending. Layout mobile mati juga bisa diuji dengan throttling `Slow 3G` + `cpuThrottlingRate` sekaligus dalam panggilan `emulate` yang sama.

### 3. Accessibility & Semantic DOM — `take_snapshot` + `evaluate_script` + `lighthouse_audit`
- **Fungsi:** snapshot adalah accessibility tree halaman (role + accessible name + `uid`); kelengkapan `aria-label`/`role`/`data-testid`/heading dicek deterministik via `evaluate_script` (query DOM, hasil JSON); `lighthouse_audit` memberi skor a11y/SEO/best-practices — **bukan** performance.
- **Cakupan di TripPack:** peta Leaflet, grafik *Phase durations*, dan *heatmap* 30 hari harus punya label teks yang muncul di snapshot — bukan hanya visual.

### 4. Visual & Screenshot — `take_screenshot` / `screencast_start` / `resize_page`
- **Fungsi:** `take_screenshot` per tahap (viewport, `fullPage`, atau per-`uid`), `screencast_start`/`screencast_stop` untuk rekaman demo, `resize_page`/`emulate` viewport mobile-first (mis. 390×844 touch) untuk share-screen Zoom.
- **Cakupan di TripPack:** kartu, badge `Grade A`, tabel analitik, dan peta tidak terpotong/bertumpuk di layar ponsel.
- `shortcut: MCP chrome-devtools tidak punya pixel-diff baseline seperti visual-regression Playwright — verifikasi = artefak screenshot + teks snapshot per tahap, dibandingkan manual. Upgrade ke tool diff hanya bila baseline visual resmi dibutuhkan.`

### 5. Reset State — `new_page` isolatedContext + `evaluate_script`
- **Fungsi:** konteks `isolatedContext` baru = storage bersih sejak awal; untuk page yang sudah terlanjur dipakai, `evaluate_script` menjalankan `localStorage.clear()` + `sessionStorage.clear()` lalu `navigate_page` reload.
- **Cakupan di TripPack:** menghilangkan kondisi `Checking your last trip...` agar sesi demo/E2E selalu mulai dari awal yang bisa diprediksi.
- `shortcut: pembersihan IndexedDB butuh script khusus per-store — bila state demo ternyata di IndexedDB, tambahkan penghapusan per-store di evaluate_script yang sama.`

### 6. Performance — `performance_start_trace` / `performance_stop_trace` + `lighthouse_audit`
- **Fungsi:** trace Web Vitals (LCP/INP/CLS) dan insight per-trace via `performance_analyze_insight`; `lighthouse_audit` untuk a11y/SEO/best-practices.
- **Cakupan di TripPack:** keterlambatan sinkronisasi kode 6 digit dan penyimpanan *learning* terlihat di trace + `list_network_requests`.
- **Di luar MCP:** load test API konkuren (k6 dan sejenisnya) **tidak** digantikan chrome-devtools MCP — tetap tool eksternal bila dibutuhkan, dan tidak wajib untuk memvalidasi alur UI di dokumen ini.

### Catatan hasil `evaluate_script`
Hasilnya string terfence (`Script ran on page and returned:` + blok JSON) — parse blok JSON-nya dulu sebelum membaca field. Nilai yang dikembalikan harus JSON-serializable.

---

## Checklist Persiapan Demo Zoom Remote

- [ ] **Reset state** sebelum mulai agar halaman awal tidak langsung melompat ke sisa sesi perjalanan sebelumnya — context `isolatedContext` baru, atau `evaluate_script` clear storage + reload.
- [ ] **Siapkan dua tab browser** (Host & Anggota Keluarga) untuk langsung mempraktikkan `/trippack/join` — dua `new_page` dengan `isolatedContext` berbeda.
- [ ] **Siapkan *fallback* suara** untuk tombol `Hold to fill by voice` (hindari bentrok izin mikrofon saat audio Zoom aktif).
- [ ] **Siapkan emulasi Offline** untuk demonstrasi singkat fitur tahan sinyal — `emulate` dengan `networkConditions: "Offline"`, bukan checkbox tab Network manual.
- [ ] **Gunakan akun/pratinjau aman** saat menunjukkan tombol *Share summary to Telegram* agar data pribadi tidak terekspos di layar.
