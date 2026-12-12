# Design System & UI/UX Guide — Family Travel Co-Pilot

> **Gaya Utama:** Tactile / Chunky Hardware UI + Voice-First UI (terinspirasi *walkie-talkie* & perangkat keras Teenage Engineering) + Bento Overview ringan.  
> **Tujuan UX:** Menurunkan beban kognitif hingga titik terendah (*anti-pusing*, ramah user ADHD & tangan penuh mengurus anak/koper, *zero-typing* di halaman inti, tahan offline, bilingual `EN / ID`).

---

## 1. Visual References (Mockups & Flow)

| Aset | Deskripsi |
| :--- | :--- |
| [core-screen-lampu-emergency-v1.webp](./assets/core-screen-lampu-emergency-v1.webp) | **Halaman Inti (Layout 2-Baris Thumb Deck — Rekomendasi Utama):** Pil HUD atas, kartu fokus *Lampu Emergency*, baris `NANTI`/`SUDAH`, lalu tombol bulat besar `TAHAN BICARA` + `Kamera`. |
| [core-screen-lampu-emergency-v2.webp](./assets/core-screen-lampu-emergency-v2.webp) | **Halaman Inti (Variasi Nano Banana 3 — 1-Baris Bottom Bar):** Semua kontrol thumb deck sejajar di bawah dengan gelombang oranye radial di sekitar `TAHAN BICARA`. |
| [core-screen-lampu-emergency-animated.gif](./assets/core-screen-lampu-emergency-animated.gif) | **Referensi Animasi:** Animasi denyut (*pulse*) tombol oranye `TAHAN BICARA` dan mikro-interaksi halaman inti. |
| [ui-flow-6-screens-family-copilot.webp](./assets/ui-flow-6-screens-family-copilot.webp) | **Kolase 6 Layar Lengkap:** 1) Onboarding, 2) Hubungkan Keluarga (Kode 482•910), 3) Halaman Inti Sweep Barang, 4) AI Vision Cek Ruangan, 5) Misi Keluarga (Bento Overview), 6) Pengaturan & Hardware Sync. |
| [ui-flow-4-screens-packing-bareng.webp](./assets/ui-flow-4-screens-packing-bareng.webp) | **Variasi Kolase 4 Layar (*Packing Bareng*):** Referensi kuat untuk overlay *bounding box* merah/hijau di Vision Room Sweep (layar 3) dan kartu Bento progres keluarga (layar 4). |
| [user-flow-infographic.webp](./assets/user-flow-infographic.webp) | **Infografis Alur Sistem & User Flow** lengkap (4 bagian: Setup, Core Loop, Eskalasi Proaktif, Completion). |

---

## 2. Prinsip UX Utama

1. **Zero-Typing di Halaman Inti:** Tidak ada *input field* teks atau *keyboard*. Semua aksi via **Suara (`TAHAN BICARA`)**, **Tap Besar (`SUDAH`/`NANTI`)**, atau **Kamera (`Vision Sweep`)**.
2. **One Focus per Screen:** Tidak ada daftar 20 *checkbox* di layar utama. Maksimal **1 kartu fokus aktif** di tengah layar agar mata tidak kewalahan.
3. **One-Handed Thumb Zone:** Semua kontrol aksi berada di sepertiga bawah layar dengan tinggi sentuh minimal `56px–72px`.
4. **Glanceable (<1 Detik) & Bilingual (`EN / ID`):** Informasi konteks diringkas dalam 2 pil kontras tinggi di atas layar + toggle kecil `EN / ID` (default `EN` pada Jury Demo Mode).
5. **ADHD-Safe Attention Breaking:** Alert kritis tidak boleh tenggelam sebagai banner pasif — memakai **3 level eskalasi** hingga *full-screen pulsing takeover* + bunyi darurat Web Audio API yang wajib dikonfirmasi `[✋ SAYA SADAR]`.
6. **Just-in-Time Permissions & Offline Resilience:** Izin Mic/Kamera/Geolocation hanya diminta saat aksi pertama; banner `📡 Mode Offline` muncul saat sinyal hilang tanpa menghentikan interaksi kartu lokal.

---

## 3. Color Tokens (Matte & High Contrast — WCAG 2.2 AA Verified)

| Token / Peran | Warna | Hex | Shadow / Border | Kontras (WCAG 2.2) | Fungsi Visual |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `--bg-canvas` | Warm Matte Off-White | `#F7F6F2` | — | `16.38:1` (`#18181B`) | Latar utama hangat, bebas silau. |
| `--surface-card` | Pure Matte White | `#FFFFFF` | `#948F86` / `#D4CFC5` | `17.72:1` (`#18181B`) | Kartu fokus timbul di tengah layar (border `3.21:1` lolos 1.4.11). |
| `--border-input` | Warm Stone | `#8C867B` | — | `3.34:1` di `#F7F6F2` | Border input & 6 kotak OTP (lolos WCAG 1.4.11). |
| `--hud-pill` | Dark Charcoal | `#232325` | `#141416` | `15.69:1` (`#FFFFFF`) | Pil konteks atas (waktu & peran) kontras tinggi. |
| `--accent-voice` | Deep Matte Orange | `#C2410C` | `#9A3412` | `5.18:1` (`#FFFFFF`) | Tombol utama *walkie-talkie* (`HOLD TO TALK`) & teks aksen di putih. |
| `--accent-voice-soft` | Soft Orange Surface | `#FFF3EB` | teks `#9A3412` | `6.71:1` | Pill/badge aksen hangat (aman ≥12px). |
| `--action-done` | Deep Matte Green | `#157F54` | `#0E5A3B` | `5.01:1` (`#FFFFFF`) | Konfirmasi positif instan (`DONE` / `SUDAH`). |
| `--action-later` | Soft Tactile Gray | `#E6E5E0` | `#C7C5BE` | `10.88:1` (`#2D2D30`) | Tombol tunda netral (`LATER` / `NANTI`), teks `#2D2D30`. |
| `--action-camera` | Matte Dark Slate | `#2C2C2E` | `#171719` | `14.10:1` (`#FFFFFF`) | Tombol pintasan *Vision Room/Car Sweep*. |
| `--alert-missing` | Urgent Matte Coral | `#DC2626` | `#991B1B` | `4.83:1` (`#FFFFFF`) | Peringatan barang tertinggal / Level 3 ADHD Alarm (teks di `#FEE2E2` pakai `#B91C1C`, `5.30:1`). |
| `--warn-hitl` | Deep Matte Amber | `#B45309` | `#92400E` | `5.02:1` (`#FFFFFF`) | Badge konfirmasi HITL Vision (teks di `#FEF3C7` pakai `#92400E`, `6.37:1`). |
| `--info-weather` | Deep Matte Sky | `#0369A1` | `#E0F2FE` | `5.75:1` (`#FFFFFF`) | Badge cuaca & item *perishable*. |

---

## 4. Aturan Fisik Tombol, Tipografi, & Radius Konsentris (Tailwind CSS)

* **Tipografi (`Outfit`, 7-Step Integer Scale — min `12px`):** `32px/1.15` (display), `24px/1.2` (h1), `20px/1.25` (h2), `16px/1.3` (title), `15px/1.5` (body), `13px/1.35` (label), `12px/1.3` (micro badge). Wajib `tabular-nums` pada seluruh timer, counter, skor, & kode OTP; gunakan `→` & kutip tipografis, tanpa jargon teknis (`SSE`, `pgvector`, `HITL`, nama fungsi) di UI keluarga.
* **Radius Konsentris (5-Step):** Kartu fokus `rounded-[28px]` (padding `12px` → *icon plate* `rounded-[16px]`, padding `16px` → elemen dalam `rounded-[12px]`), tombol aksi `rounded-[16px]`, pill `rounded-full`.
* **Equal Edges & Touch Targets:** Margin horizontal seragam **`24px`** dari HUD hingga kartu bawah; seluruh kontrol interaktif minimal **`44×44px`** (Thumb Deck `58–74px`); ikon+label pada tombol full-width terpusat optis (`gap-2`, *nudge* `-2px` sisi ikon).
* **Unpressed vs Pressed State:** *Hard bottom shadow* solid `5–6px` turun fisik `active:translate-y-[4px]` hanya pada `:not(:disabled):active` dengan **`transition-[transform,box-shadow] duration-75 ease-out`** (dilarang `transition-all`). Wajib `:focus-visible` ring `2px` kontras ≥3:1.
* **Focus Card Surface:** `bg-white border border-[#948F86]/40 rounded-[28px] shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]`.
* **Icons:** Vektor SVG Lucide (`stroke-width: 2.0px` untuk teks 500–600, `2.5px` untuk tombol bold; tanpa emoji sebagai ikon kontrol) + ilustrasi barang 3D matte (`128px–160px`).

---

## 5. Bedah 7 Layar Utama (+ Entry Screen & Overlay Alarm)

0. **Entry Screen (`/`) — 3 Jalur dengan Sorotan Jury Demo Mode:**
   * Toggle bahasa `EN / ID` di pojok kanan atas.
   * **Kartu Utama (Hero Spotlight):** `🧪 1-Click Jury Demo Mode` (langsung masuk Layar 3 + membuka drawer `🎬 Demo Controls`).
   * **2 Jalur Sekunder:** `[🚗 Mulai Perjalanan Baru]` (masuk 4-Step Wizard) dan `[🔗 Gabung Kode 6 Digit]` (masuk Join 1-Step).
1. **Layar 1 — Onboarding Host (4-Step Tactile Wizard `Prev` / `Next`) & Join 1-Step:**
   * **Host:** 4 kartu bertahap dengan tombol `Prev` / `Next` + tombol oranye `🎙️ Isi via Suara` di tiap kartu (1 kalimat langsung *auto-fill* semua step):
     * *Step 1:* Identitas Kamu & Nama Keluarga (`Ayah` / `Ibu` / `Dewasa Lainnya`).
     * *Step 2:* Siapa Saja yang Ikut (pasangan, anak kecil/balita + kebutuhan khusus seperti *mabuk darat* / *alergi*).
     * *Step 3:* Asal → Tujuan, Jam Berangkat & Check-Out, serta chip Kendaraan — dilengkapi tombol **`Map Picker`** yang membuka sub-layar **Route & Stops Map Picker (`04b`)** (pencarian lokasi + GPS + peta interaktif untuk memilih & menggeser **Pin A: Titik Awal**, **Pin B: Intermediate Stop / Rest Area**, **Pin C: Titik Akhir**, tombol `+ Add Stop`, estimasi jarak/durasi, dan `Confirm Route`).
     * *Step 4 — "Rencana Siap!":* Snack kabin, cuaca live Open-Meteo, **Kartu Flashback Cross-Trip RAG** (jika *similarity* ≥ 0.72) atau **Badge Destinasi Baru** (jika cold-start < 0.72), kode `482 • 910`, & tombol `MULAI PACKING`.
   * **Join (Anggota Dewasa/Anak):** Masukkan kode 6 digit / `?join=...` → 1 kartu *"Siapa kamu di keluarga ini?"* → langsung masuk Layar 3 terfilter peran.
2. **Layar 2 — Hubungkan Keluarga (Sync 6-Digit & Hardware Opsional):**
   * Display kode besar berjarak (`482 • 910`) + tombol salin/bagikan link.
   * *Tactile toggle switches* untuk **Notifikasi Getar Mi Band** dan **Grup Telegram**, status anggota bergabung, plus tombol jelas **`Lewati Dulu (Pakai In-App Alert)`**.
3. **Layar 3 — Halaman Inti (Sweep Barang — 3 Zona Kaku, Adaptif 6 Fase Aktif):**
   * **Zona Atas (HUD):**
     * Kiri berubah otomatis mengikuti fase: `🚗 Berangkat • 🌧️ 26°C` (*PRE_DEPARTURE*) → `☕ Rest Area KM 57 • 25m` (*TRANSIT/AT_STOP*) → `🧳 Offloading • 6 barang` (*ARRIVAL_OFFLOADING*) → `● Check-Out • 30m` (*PRE_CHECKOUT*).
     * Kanan: `👤 Ayah 3/5` (tap untuk ganti peran / buka Bento Overview; terkunci di mode Misi Anak jika profil `KID`/`TODDLER`).
     * Opsional di bawah HUD: banner `📡 Mode Offline — tersimpan lokal` saat tanpa sinyal, dan tombol `🎬 Demo` saat Jury Demo Mode.
   * **Zona Tengah (55% layar):** Kartu fokus tunggal berisi Ikon 3D Matte besar, Nama Barang (maks 2–3 kata), badge kontekstual (`✨ Via Suara`, `🌧️ Cuaca Hujan`, `🚗 Cek Kendaraan`, `❄️ Perishable`, atau `📍 Posisi: Jok Tengah`), dan pil suara kontekstual. Saat semua kartu wajib di 1 fase selesai, muncul **Kartu Transisi 1-Tap** menuju fase berikutnya (dengan pintasan Vision Sweep).
   * **Zona Bawah (Thumb Deck):** Baris 1 `[🕒 NANTI]` (50%) + `[✅ SUDAH]` (50%); Baris 2 tombol bulat raksasa `[🎙️ TAHAN BICARA]` di tengah + tombol bulat kecil `[📷]` di kanan (disembunyikan/disederhanakan untuk profil `KID`).
4. **Layar 4 — AI Vision (Cek Mobil & Cek Ruangan):**
   * *Viewfinder* kamera bersih dengan bingkai sudut + header adaptif (**"Cek Bagasi & Jok Mobil"** saat `ARRIVAL_OFFLOADING`, **"Cek Sudut Kamar"** saat `FINAL_SWEEP`) + tombol `[📷 AMBIL FOTO CEK]` (dan sample photo di Demo Mode, serta fallback upload file jika izin kamera ditolak).
   * Setelah diproses, tampilkan *bounding box* hijau (`[✓] Area Aman`) atau merah (`[!] Charger HP Tertinggal — Milik Ayah`) + tombol konfirmasi HITL (`Masukkan ke Daftar` / `Sudah Aman`).
5. **Layar 5 — Misi Keluarga (Bento Overview):**
   * Ringkasan persentase total (`72% Beres`) + kartu Bento tegas per peran (**Ayah — Logistik & Kendaraan**, **Ibu — Anak, Snack & Obat**, **Anak — Misi Seru**) beserta progress bar, ringkasan zona (`Kabin` vs `Bagasi`), dan daftar stop/rest area.
6. **Layar 6 — Pengaturan & Hardware Sync:**
   * Daftar *tactile toggle* besar: **ADHD Wake-Up Alarm** (dengan tombol `Test Alarm` & `Mute`), Getar Mi Band, Bot Grup Telegram (`Test Getar Sekarang`), Respons Suara AI (TTS), Bahasa (`EN / ID`), Online Weather & Stop Monitor, dan jadwal eskalasi (`T-45m`, `T-15m`, `T-5m`).
7. **Layar 7 — Garmin-Style Trip Debrief (`COMPLETED`):**
   * **Peta Rute Interaktif Leaflet + OSM/Carto Positron** di bagian atas dengan garis **Warm Matte Orange (`#EA580C`)**, pin *Titik Awal → Rest Area → Tujuan*, zoom & auto-`fitBounds` (otomatis jatuh ke **mini SVG route map** saat offline).
   * **Bento Metrik Perjalanan:** Jarak tempuh (`154 km`), Total Durasi (`3j 40m`), Total Stop, & Ringkasan Cuaca.
   * **Kartu "Diselamatkan Co-Pilot":** Daftar barang yang sempat hampir tertinggal (tertangkap Vision Sweep / Rest Area mini-sweep / sering ditunda).
   * **Family Readiness Score (0–100)** + badge per peran (*Ayah, Ibu, Anak: ⭐ Misi Selesai*) + timeline fase + catatan kendaraan pasca-trip.
   * **Kartu Pembelajaran AI (Tersimpan ke `pgvector`):** 3–4 insight yang otomatis dipakai di trip berikutnya + tombol `[📤 Bagikan ke Telegram]` dan `[✨ Pakai Pembelajaran Ini untuk Trip Berikutnya]` (langsung membuka Onboarding Step 3 dengan Step 1–2 terisi otomatis).
8. **Overlay Khusus — Level 3 ADHD Wake-Up Alarm & Drawer `🎬 Demo Controls`:**
   * **ADHD Wake-Up Takeover:** Layar penuh merah-oranye berdenyut (`#DC2626` / `#EA580C`), menampilkan item kritis + pemilik + lokasi dari `pgvector`, bunyi pulse darurat Web Audio API terus aktif hingga user menekan tombol raksasa **`[✋ SAYA SADAR — CEK SEKARANG]`**.
   * **Drawer `🎬 Demo Controls`:** Panel lipat di Jury Demo Mode berisi 6 pintasan instan (Cross-Trip RAG, Hujan + Rest Area `T-5m`, Arrival Offloading + Sample Car Photo, Test Level 3 ADHD Alarm, Sample Room Vision HITL, Garmin Debrief + Link Arize Phoenix).

---

## 6. Mikro-Interaksi, Haptic, Audio Alert & Animated Toast

* **Haptic Feedback (`navigator.vibrate`) & Web Audio Escalation:**
  * `SUDAH`: `[30]` (pendek, tegas).
  * `NANTI`: `[15, 40, 15]` (ganda, lembut).
  * `TAHAN BICARA` mulai rekam: `[20]` + *radial pulse rings* oranye di sekitar tombol.
  * **Level 1 Alert (Santai):** `[40, 60, 40]` + 1 *warm chime* Web Audio.
  * **Level 2 Alert (Fokus — `T-15m` / Rest Area `T-5m` / Tiba):** `[150, 80, 150]` + *double-tone* berulang + In-App Banner / Telegram → Mi Band.
  * **Level 3 ADHD Wake-Up Alarm (`T-5m` Kritis / Vision Tertinggal):** `[250, 100, 250, 100, 400]` berulang + ringtone darurat sintetis Web Audio + *full-screen pulsing takeover* hingga tombol `[✋ SAYA SADAR — CEK SEKARANG]` ditekan.
* **Transisi Kartu Fokus & Reduced Motion:**
  * `DONE`/`SUDAH` → kartu meluncur keluar ke kanan (`150ms ease-out`) + kartu berikutnya *scale-up* halus `0.98 → 1.0` (`spring duration 0.3, bounce 0`) dalam `<AnimatePresence mode="popLayout" initial={false}>`.
  * `LATER`/`NANTI` → kartu meluncur ke kiri bawah (`150ms`) masuk ke belakang tumpukan.
  * Radial pulse `HOLD TO TALK` memakai timing `linear` (`1200ms`); bungkus seluruh animasi dalam `<MotionConfig reducedMotion="user">` + fallback statis & tombol `[Pause / Mute]` pada Level 3 ADHD Alarm (WCAG 2.2.2).
* **Animated Toast (Feedback, Offline & Error Handling):**
  * Melayang di bagian atas layar di bawah HUD (`150ms` enter/exit), kontras tinggi.
  * **Status toast** memakai `<div role="status">` persisten berdurasi **≥5 detik** (jeda saat hover/focus); **error/action toast** tidak auto-dismiss (wajib manual dismiss) agar tidak hilang sebelum dibaca.
