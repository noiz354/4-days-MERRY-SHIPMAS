# SPEC: Family Travel Co-Pilot (Packing Bareng)

> **Event:** AGENT STACK 48 — AI Agents & Tools Hackathon (lablab.build)  
> **Track:** Track 1 — Specialized AI Agents  
> **Build Window:** Jumat, 11 Des 2026 23:00 WIB – Minggu, 13 Des 2026 22:00 WIB (target aman 1 jam sebelum penutupan 23:00 WIB)  
> **Source Context:** Diproses dari [Penjelasan Hackathon Agent Stack.md](../Penjelasan%20Hackathon%20Agent%20Stack.md), [jury-evaluation-matrix.md](./jury-evaluation-matrix.md), [adopt-cross-check.md](./adopt-cross-check.md), dan konfigurasi infrastruktur Dockerized VPS.

---

## 1. Masalah & Konsep Inti

Saat bepergian bersama keluarga (misalnya Ayah, Ibu, dan anak-anak), kekacauan bukan hanya terjadi saat check-out hotel, melainkan di seluruh titik transisi kritis: **persiapan keberangkatan** (cek kendaraan, cuaca, snack kabin vs bagasi, kebutuhan khusus anak), **perjalanan & rest area** (lupa barang saat berhenti, perubahan cuaca), **tiba di tujuan dalam kondisi lelah** (*offloading* dari mobil ke kamar/rumah keluarga), hingga **check-out** (barang tertinggal di kamar). *To-do list* biasa gagal karena memaksa user mengetik dan membaca puluhan *checkbox* secara pasif (*notification blindness*).

**Family Travel Co-Pilot** adalah **Autonomous Multimodal Physical-World Family Travel Agent** yang mendampingi perjalanan keluarga secara *end-to-end* (7 fase) dengan 6 prinsip inti:

1. **Zero-Typing, Voice-First & One-Focus Card:** Tidak ada formulir panjang atau kolom ketik di layar inti—hanya **1 kartu fokus aktif** pada satu waktu yang dioperasikan satu tangan (*Thumb Deck*), ditambah onboarding cukup 1 kalimat suara (roster anggota, kebutuhan khusus, kendaraan, snack, jadwal).
2. **Live Environment & Online Journey Monitoring:** Memantau **cuaca live** (Open-Meteo, gratis tanpa API key), kondisi kendaraan, **additional stops** (Rest Area/SPBU + mini-sweep `T-5m`), ritme istirahat anak, hingga **Hybrid Arrival Detection** (radius geolocation ≤300 m + ETA monitor) untuk langsung masuk mode **Offloading** saat tiba.
3. **Closed-Loop Physical Verification (Vision Sweep + HITL Guardrail):** Menjembatani state digital dengan dunia fisik lewat kamera—baik **Cek Bagasi/Jok Mobil** saat *offloading* maupun **Cek Sudut Kamar** saat *check-out*—lengkap dengan *confidence guardrail* (Human-in-the-Loop).
4. **Two-Tier Shared Family Memory (`pgvector` RAG):**
   * *Working Memory (`TRIP_ACTIVE`):* Mencatat & menjawab lokasi barang lintas anggota (*"Tas obat di jok tengah"*, *"Paspor di tas selempang hitam"*).
   * *Episodic Memory (`FAMILY_EPISODE`):* Menyimpan cerita & pembelajaran perjalanan masa lalu di `pgvector` sehingga saat merencanakan perjalanan serupa di masa depan (misal: sama-sama ke gunung bersama anak & istri), agen otomatis **bercerita pengalaman relevan** dan menyesuaikan daftar bawaan & prioritas.
5. **Proactive 3-Level ADHD Wake-Up Escalation → Web Audio + Telegram → Xiaomi Mi Band:** Dirancang khusus untuk memutus *hyperfocus* dan *notification blindness* (ramah ADHD). *Online Monitor & Escalation Agent* mengevaluasi kesiapan secara otonom (gate keberangkatan `T-30m`, perubahan cuaca, rest area `T-5m`, tiba di tujuan, serta check-out `T-45m`/`T-15m`/`T-5m`) dengan 3 level eskalasi — hingga **Level 3 ADHD Wake-Up Alarm** (*full-screen pulsing takeover* + ringtone darurat sintetis Web Audio API yang tidak berhenti sampai user menekan `[✋ SAYA SADAR]`) plus getaran fisik di pergelangan tangan lewat Mi Band (via Telegram).
6. **Offline-Resilient Core & Garmin-Style Trip Debrief:** Daftar kartu & aksi inti (`SUDAH`/`NANTI`) tetap bekerja lokal saat sinyal hilang di gunung/basement lalu *auto-sync* saat online kembali. Setelah perjalanan selesai, agen menyusun kartu ringkasan ala Garmin—peta rute Leaflet/OSM (dengan fallback SVG saat offline), jarak tempuh, barang *Saved by Co-Pilot*, skor & badge keluarga, serta pembelajaran otomatis ke `pgvector` untuk trip berikutnya.

---

## 2. Alur Sistem & User Flow (7 Fase Penuh)

Referensi visual dasar: [user-flow-infographic.webp](./assets/user-flow-infographic.webp)

```mermaid
flowchart TD
    subgraph ENTRY ["0. Entry Screen / (Toggle EN/ID — Sorotan Utama: Jury Demo Mode)"]
        A(["Buka PWA /"]) --> E1{"Pilih Jalur"}
        E1 -- "Sorotan Utama (Juri)" --> DEMO["1-Click Jury Demo Mode (Default EN) -> Langsung Layar 3 + Drawer Demo Controls"]
        E1 -- "Mulai Perjalanan Baru (Host)" --> W1["4-Step Tactile Wizard (Prev/Next + Suara Opsional)"]
        E1 -- "Punya Kode 6 Digit (Join)" --> J1["Masukkan Kode 6 Digit / ?join= -> 1 Kartu 'Siapa Kamu?' -> Langsung Layar 3 (Terfilter Peran)"]
    end

    subgraph SETUP ["1. 4-Step Host Onboarding + Cross-Trip RAG"]
        W1 --> W2["Step 1: Identitas Kamu & Nama Keluarga | Step 2: Roster & Kebutuhan Anak"]
        W2 --> W3["Step 3: Asal-Tujuan, Jadwal & Kendaraan | Step 4: Snack Kabin & Review Rencana Siap"]
        W3 --> D1["RAG pgvector: Recall Trip Serupa (>=0.72 Flashback / <0.72 Badge Destinasi Baru)"]
        D1 --> D2["Open-Meteo: Cuaca Live + Geocode -> Generate Kartu per Peran (Kabin vs Bagasi)"]
        D2 --> D3["Kode 482-910 + Koneksi Telegram/Mi Band (Opsional / Lewati Dulu -> In-App Alert)"]
    end

    subgraph LIFECYCLE ["2. 7-Phase State Machine (Just-in-Time Permissions + Offline-Resilient Queue)"]
        D3 & J1 & DEMO --> P1["FASE 1: PRE_DEPARTURE (Kendaraan, Cuaca, Kabin vs Bagasi)"]
        P1 -- "Kartu Transisi 1-Tap" --> P2["FASE 2: TRANSIT (+ Additional Stops / Rest Area)"]
        P2 -- "Auto-Detect <=300m / ETA / Dewasa" --> P3["FASE 3: ARRIVAL_OFFLOADING (Prioritas Perishable + Lokasi Mobil)"]
        P3 -- "Kartu Transisi 1-Tap" --> P4["FASE 4: STAY (Mode Senyap: Catat Lokasi via Suara)"]
        P4 -- "Scheduler / Dewasa" --> P5["FASE 5: PRE_CHECKOUT (T-45m / T-15m)"]
        P5 -- "Kartu Transisi 1-Tap" --> P6["FASE 6: FINAL_SWEEP (T-5m: Vision Sweep + HITL Guardrail)"]
        P6 -- "Kartu Transisi 1-Tap" --> P7(["FASE 7: COMPLETED — Garmin-Style Trip Debrief"])

        P1 & P2 & P3 & P4 & P5 & P6 --> CORE["Thumb Deck: SUDAH (Offline-Safe + SSE) | NANTI | TAHAN BICARA | KAMERA"]
    end

    subgraph ONLINE ["3. Online Monitor & 3-Level ADHD Escalation (Cron + Web Audio + Telegram/Mi Band)"]
        M1(["Scheduler Online"]) --> M2["Cek Vehicle Gate T-30m / Cuaca / Rest Area T-5m / ETA Tiba / Check-Out T-45,15,5m"]
        M2 --> M3["Level 1 Chime | Level 2 Double-Tone | Level 3 ADHD Wake-Up Full-Screen Alarm"]
        M3 --> M4["In-App Alert + Getar HP + Kirim Telegram -> Mi Band (jika terhubung)"]
    end

    subgraph LEARNING ["4. Cross-Trip Self-Improving Loop"]
        P7 --> L1["Debrief Agent: Peta Leaflet (+ Fallback SVG), Jarak km, Barang Diselamatkan, Skor"]
        L1 --> L2["Simpan Narasi & Pembelajaran ke pgvector (scope: FAMILY_EPISODE)"]
        L2 -. "Pakai untuk Trip Berikutnya -> Lompat ke Step 3 (Roster Terisi)" .-> W3
    end
```

---

## 3. Final Tech Stack (Dockerized VPS — Existing Postgres `pgvector` + Arize Phoenix)

Dirancang agar hanya menambah **1 container `app`** ke Docker network VPS yang sudah menjalankan Postgres (`pgvector`) dan Arize Phoenix, dengan tetap hanya **2 API key eksternal** (`GEMINI_API_KEY` dan `TELEGRAM_BOT_TOKEN`):

| Layer / Fungsi | Tech Stack | Library / API Spesifik | Peran di Aplikasi |
| :--- | :--- | :--- | :--- |
| **Frontend (PWA & Offline)** | Next.js (App Router, `standalone`) + Tailwind CSS | `next`, `tailwindcss`, `lucide-react`, Serwist PWA, kamus ringan `EN/ID` | UI *Tactile Chunky* mobile-first, toggle `EN/ID` (default `EN` di Demo Mode), *haptic feedback* (`navigator.vibrate`), Just-in-Time Permissions, dan *Offline-Resilient Queue* (`localStorage` + auto-sync). |
| **Agent Orchestration** | Vercel AI SDK | `ai`, `@ai-sdk/google`, `zod` | Alur agen multi-step, *structured output*, dan *tool calling* dengan `experimental_telemetry: { isEnabled: true }`. |
| **Voice (STT & TTS)** | Gemini 2.5 Flash Native Audio + Web Speech / Edge TTS | Browser `MediaRecorder` + `@ai-sdk/google` + `window.speechSynthesis` / `@lobehub/tts` | Rekam *Push-to-Talk* (`TAHAN BICARA`), kirim audio (`webm`/`mp4`) langsung ke Gemini, otomatis membalas sesuai bahasa user (`EN` / `ID`) dengan unlock audio Safari iOS. |
| **Vision (Car & Room Sweep)** | Gemini 2.5 Flash Multimodal | `@ai-sdk/google` via Vercel AI SDK | Analisis foto bagasi/jok mobil (`ARRIVAL_OFFLOADING`) & sudut kamar (`FINAL_SWEEP`), parsing `box_2d` (skala 0–1000) + *confidence guardrail* (HITL). |
| **Weather, Geocode & Map** | Open-Meteo API + OSRM/Haversine + Leaflet | `fetch()` ke Open-Meteo (**0 API key**) + `leaflet` (OSM/Carto Positron) + fallback mini SVG offline | Cuaca live asal & tujuan, geocoding koordinat tujuan/rest area, jarak tempuh (`km`), dan peta rute interaktif ala Garmin (garis oranye `#EA580C`, auto-`fitBounds`, fallback SVG jika offline). |
| **Dynamic 3D Icons** | Microsoft Fluent 3D Emoji *(instan, 0 ms)* | `@lobehub/fluent-emoji` (`<FluentEmoji type="3d">` / CDN) | Ikon 3D *matte* seragam & instan saat menambah barang kustom via suara (misal: *Lampu Emergency*, *Snack*, *Obat Mabuk*). |
| **Database & Realtime** | **Postgres (existing)** + Server-Sent Events (SSE) | `drizzle-orm`, `postgres`, Next.js Route `/api/events` (`Last-Event-ID` replay) | Menyimpan seluruh state trip, profil keluarga/roster, stops, items, memories, vision scans, debriefs, escalation lock, serta sync realtime antar HP keluarga (<500 ms). |
| **Shared & Episodic RAG** | **Postgres `pgvector` (existing)** + Gemini Embedding | `pgvector` (`vector(768)`) + `embed()` dari `ai` (`@ai-sdk/google`) | 2 lapis memori dalam 1 tabel: `TRIP_ACTIVE` (lokasi barang) dan `FAMILY_EPISODE` (cerita & pembelajaran lintas perjalanan dengan *threshold* similarity `≥ 0.72` + cold-start jujur). |
| **ADHD Alert, Telegram & Mi Band** | Web Audio API Synthesizer + Telegram Bot REST API + Scheduler | Web Audio API (0 file MP3, jalan offline) + `fetch()` ke `api.telegram.org` + `node-cron` + Postgres lock | 3 level eskalasi (termasuk Level 3 **ADHD Wake-Up Alarm** full-screen + urgent pulse tone), fallback In-App Alert jika Telegram belum terhubung, dan push notifikasi Telegram → getar Mi Band. |
| **Observability** | **Arize Phoenix (deployed)** via OpenTelemetry | `@ai-sdk/otel` / `@arizeai/phoenix-otel` + Next.js `instrumentation.ts` | Mengirim seluruh *execution traces*, *multi-tool calls*, `pgvector` RAG retrieval, vision sweep, dan debrief ke endpoint URL Arize Phoenix yang sudah ter-deploy (`PHOENIX_COLLECTOR_ENDPOINT`, diset belakangan). |
| **Hosting & HTTPS** | Dockerized VPS (existing network & reverse proxy) | `Dockerfile`, `docker-entrypoint.sh`, `docker-compose.yml` | 1 container Next.js *always-on*, HTTPS dari reverse proxy VPS (wajib untuk Mic, Kamera & Geolocation HP), volume `./uploads` untuk foto lokal. |

---

## 4. Feature Map & Prioritas (Scope 48 Jam)

### P0 — Entry Screen, 4-Step Wizard, Core Agentic Loop, Offline Core & Cross-Trip RAG (Wajib Berjalan 100%)
1. **Entry Screen (`/`) + Toggle `EN / ID` + 4-Step Family Onboarding Wizard (`Prev` / `Next`):**
   * Layar `/` menampilkan 3 pilihan dengan **sorotan utama ke `🧪 1-Click Jury Demo Mode`** (default bahasa `EN` untuk juri global lablab.build; toggle `EN / ID` di pojok atas), diikuti *Mulai Perjalanan Baru* dan *Gabung Kode 6 Digit*.
   * **Host (4-Step Tactile Wizard + Tombol Suara *Auto-Fill* di tiap kartu):**
     * *Step 1 — Identitas Kamu & Keluarga:* Nama keluarga (`family_key` tersimpan di Postgres + `localStorage`), nama kamu, & status (`Ayah` / `Ibu` / `Dewasa Lainnya`).
     * *Step 2 — Siapa Saja yang Ikut:* Tambah anggota lain termasuk anak kecil/balita + kebutuhan khusus (*mabuk darat*, *alergi*, jadwal susu/obat).
     * *Step 3 — Rute, Jadwal & Kendaraan:* Asal → Tujuan, jam berangkat, jam check-out, & jenis/kondisi kendaraan.
     * *Step 4 — Snack Kabin & Review "Rencana Siap!":* Snack/minum kabin (`is_perishable`), hasil cuaca live Open-Meteo, kartu *Flashback Cross-Trip RAG* (jika ada), kode 6 digit `482-910`, & opsi Telegram/Mi Band (`Lewati Dulu` tersedia).
   * **Join (Dewasa / Anak):** Masukkan kode 6 digit / link `?join=...` → 1 kartu konfirmasi *"Siapa kamu di keluarga ini?"* → langsung masuk **Layar 3 terfilter ke perannya** + sesi `{ tripId, memberId }` di `localStorage`.
   * **Hak Kontrol & Just-in-Time Permissions:** Semua `ADULT` (`Ayah` & `Ibu`) boleh mengontrol fase, Rest Area, & Vision Sweep (sync SSE); `KID`/`TODDLER` otomatis terkunci ke mode **Misi Anak**. Izin Mic/Kamera/Geolocation diminta *just-in-time* saat aksi pertama.
2. **Cross-Trip Episodic RAG (`pgvector` — `FAMILY_EPISODE`) & Cold-Start Jujur:**
   * Saat membuat trip baru, agen mencari perjalanan masa lalu keluarga di `pgvector`.
   * **Similarity ≥ 0.72:** Menampilkan **Kartu Flashback** + cerita suara singkat, lalu otomatis menerapkan pelajarannya (naikkan prioritas item yang pernah lupa, masukkan barang kustom seperti *Lampu Emergency*, dan ritme istirahat).
   * **Cold-Start (Similarity < 0.72):** Tanpa Flashback palsu — tampilkan badge *"✨ Destinasi Baru — disusun dari cuaca & profil keluarga, akan saya pelajari untuk trip berikutnya."*
3. **8-Phase State Machine (`DRAFT` → `COMPLETED`) + Kartu Transisi 1-Tap:**
   * `DRAFT` (Auto-save planner ramah ADHD, detail lengkap di [adhd-draft-system.md](./adhd-draft-system.md): *Instant 80% Draft*, *Voice Brain-Dump*, *Chunked Tabs + Core 6 Must-Have Gate*, *Reverse-Timeline H-2/H-1 Nudges*, & **Route Map Picker `04b`**) → `PRE_DEPARTURE` → `TRANSIT` (mendukung status `AT_STOP`) → `ARRIVAL_OFFLOADING` → `STAY` → `PRE_CHECKOUT` → `FINAL_SWEEP` → `COMPLETED`.
   * Agen **tidak memindah fase diam-diam**: setiap fase selesai, muncul **Kartu Transisi 1-Tap** (menawarkan Vision Car/Room Sweep atau lanjut fase berikutnya / buka Garmin Debrief).
4. **One-Card Focus Queue + Realtime SSE Sync + Offline-Resilient Core (PWA):**
   * Tap `SUDAH` → `PACKED`, progres naik, kartu meluncur keluar, seluruh HP keluarga ter-update via SSE (<500 ms, `Last-Event-ID` replay).
   * Tap `NANTI` → `PENDING`, `remind_count + 1`, pindah ke antrean belakang.
   * **Mode Offline (Gunung / Basement):** State trip & antrean selalu di-cache di `localStorage` + Service Worker. Saat sinyal hilang total, muncul banner `📡 Mode Offline — tersimpan lokal`; `SUDAH`/`NANTI` & daftar tetap jalan 100% lokal lalu **auto-sync saat sinyal kembali**, sementara fitur online (Voice AI, Vision, Cuaca) menampilkan toast informatif + fallback *quick-tap*.
5. **Walkie-Talkie Voice Agent (`TAHAN BICARA` — Multi-Tool Chain):**
   * 1 kalimat natural berantakan mengeksekusi beberapa tool dalam 1 turn (`update_item_status`, `add_custom_item` + Fluent 3D icon instan, `save_memory`, `ask_memory`, `log_trip_stop`, `trigger_arrival_offloading`).
   * Membalas otomatis sesuai bahasa user (`EN` / `ID`) via TTS + pembaruan UI otomatis.
6. **Bento Overview & Role Switching:**
   * Switcher peran (`Semua`, `Ayah`, `Ibu`, `Anak`) + layar Bento progres total keluarga (termasuk misi mini seru untuk Anak).

### P1 — Online Monitor, Arrival Offloading, Vision Guardrail, Telegram/Mi Band & Garmin Debrief
7. **Online Trip Monitor Agent (Cuaca, Kendaraan & Additional Stops):**
   * **Pre-Departure Vehicle Gate (`T-30m`):** Pastikan cek kendaraan (BBM, e-Toll, ban, STNK) & item kritis siap sebelum jalan.
   * **Weather Shift Monitor:** Pantau perubahan cuaca di rute/tujuan → jika hujan/ekstrem, alert Telegram/Mi Band + dorong kartu rekomendasi kabin.
   * **Additional Stops (`trip_stops`):** Tambah Rest Area/SPBU via suara (*"Mampir Rest Area KM 57 25 menit"*) → tampil HUD timer stop → **`T-5m` sebelum lanjut**, getar Mi Band + *mini-sweep* cepat (dompet, HP, botol minum anak). Juga ingatkan ritme istirahat & snack anak bila perjalanan >1j 45m.
8. **Hybrid Arrival Detection & Mode `ARRIVAL_OFFLOADING` (Low-Energy):**
   * Deteksi tiba lewat **Geolocation proximity ≤300 m** (foreground) + **ETA Online Monitor** (alert Telegram/Mi Band saat layar mati) + **konfirmasi 1-tap / suara** (*"Udah sampai hotel"*).
   * Otomatis menyaring barang `MUST_OFFLOAD` vs `STAY_IN_VEHICLE`, menempatkan item `is_perishable` (susu/buah/snack) paling atas, menampilkan **lokasi di mobil dari `pgvector`** (*"Tas obat di jok tengah"*), dan menutup dengan kartu **Cabin Clean Check** (sampah/botol kosong).
9. **Vision-Assisted Sweep (`AMBIL FOTO CEK`) + Confidence Guardrail:**
   * Berfungsi di 2 konteks: **Cek Bagasi/Jok Mobil** (`ARRIVAL_OFFLOADING`) dan **Cek Sudut Kamar** (`FINAL_SWEEP`).
   * **Confidence ≥ 0.8:** Kartu peringatan merah + *bounding box* (*"Charger HP milik Ayah masih di kasur!"*).
   * **Confidence 0.5–0.79 (HITL Guardrail):** Minta konfirmasi user (*"Ada benda mirip kacamata di dekat TV — milik Ibu?"*) dengan tombol `[Masukkan ke Daftar]` / `[Sudah Aman / Abaikan]`.
10. **3-Level ADHD Wake-Up Escalation + Telegram → Mi Band Bridge:**
    * Scheduler dengan **Postgres idempotency lock** (`UNIQUE(trip_id, alert_key)`) di `T-45m`, `T-15m`, `T-5m` (plus event vehicle/weather/stop/arrival) memicu 3 level alert memakai **Web Audio API synthesizer** (jalan offline, 0 MP3) + Telegram/Mi Band (atau *In-App Simulated Mi Band Banner* jika Telegram belum dihubungkan):
      * **Level 1 (Santai — `T-45m` / cuaca ringan / ritme snack):** Toast + 1 *warm chime* + getar `[40, 60, 40]`.
      * **Level 2 (Fokus — `T-15m` / Rest Area `T-5m` / tiba):** *Double-tone* berulang + getar `[150, 80, 150]` + Telegram/Mi Band.
      * **Level 3 (ADHD Wake-Up Alarm — `T-5m` kritis / barang kritis tertinggal / Vision alert):** Layar *full-screen takeover* merah-oranye berdenyut + **ringtone darurat berpola ritmis pembangun kesadaran** + getar `[250, 100, 250, 100, 400]` yang **terus aktif sampai user menekan `[✋ SAYA SADAR — CEK SEKARANG]`** (dengan tombol *Test Alarm* & *Mute* di Pengaturan & Demo Controls).
11. **Garmin-Style Trip Debrief (`COMPLETED`) + Auto-Save Episodic Learning:**
    * **Peta Rute Interaktif Leaflet + OSM/Carto Positron** (garis rute **Warm Matte Orange `#EA580C`**, pin Asal → Rest Area → Tujuan, zoom & auto-`fitBounds`), dengan **fallback mini SVG route map** otomatis saat offline.
    * **Jarak Tempuh (`km`)**, Durasi, Total Stop, Ringkasan Cuaca, kartu **"Diselamatkan Co-Pilot"**, **Family Readiness Score (0–100)** + badge peran (*Ayah, Ibu, Anak*), timeline fase, dan catatan kendaraan pasca-trip.
    * **AI Trip Retrospective:** Menyusun 3–4 pembelajaran konkret & otomatis menyimpannya ke `memories` (`scope = 'FAMILY_EPISODE'`) + tombol kirim ringkasan ke Telegram + **`[✨ Pakai Pembelajaran Ini untuk Trip Berikutnya]`** (langsung melompat ke **Onboarding Step 3** dengan Step 1–2 identitas & roster keluarga terisi otomatis).
12. **Arize Phoenix Tracing:**
    * Seluruh call LLM, multi-tool execution, `pgvector` working & episodic RAG, vision check, escalation, dan debrief tercatat otomatis di Arize Phoenix.

### P2 — Jury Winning Accelerators (Wajib Ada untuk Penjurian!)
13. **1-Click "Jury Demo Mode" (Sorotan Utama di `/` — Default `EN`):**
    * Klik 1 tombol langsung membuka **Layar 3 (Halaman Inti Tactile)** terisi skenario keluarga lengkap (`family_key = "demo-family"`, sudah berisi pre-seeded *Trip Gunung Lembang — Nov 2026* di `pgvector`), disertai **drawer `🎬 Demo Controls`** berisi 6 pintasan lompat momen + link Arize Phoenix:
      1. *Test Cross-Trip RAG* (buat trip gunung baru → Flashback Trip Lembang)
      2. *Trigger Rain + Rest Area `T-5m`*
      3. *Trigger Arrival Offloading + Sample Car Trunk Photo*
      4. *Trigger `T-5m` ADHD Wake-Up Alarm* (Web Audio pulse + full-screen takeover + Telegram demo)
      5. *Sample Hotel Room Vision Sweep (HITL Guardrail)*
      6. *Open Garmin Trip Debrief + Link Arize Phoenix Traces*
14. **Bonus Sponsor (Opsional jika ada waktu luang di jam ke-40):**
    * Tambah endpoint MCP tipis (`get_trip_readiness`, `query_family_memory`, `recall_past_trips`) dan daftarkan di **Wellknown** untuk peluang *Wellknown Prize*.

---

## 5. Skema Database (PostgreSQL + `pgvector`) & Kontrak Tool Agen

### Tabel Utama (`drizzle-orm`)
* **`trips`**: `id`, `family_key`, `code` (6 digit unik), `origin_name`, `origin_lat`, `origin_lng`, `destination`, `dest_lat`, `dest_lng`, `phase` (`DRAFT` | `PRE_DEPARTURE` | `TRANSIT` | `ARRIVAL_OFFLOADING` | `STAY` | `PRE_CHECKOUT` | `FINAL_SWEEP` | `COMPLETED`), `duration_days`, `departure_at`, `estimated_arrival_at`, `checkout_at`, `completed_at`, `vehicle_type`, `vehicle_checklist_json`, `last_weather_json`, `distance_km`, `telegram_chat_id`, `miband_enabled`, `created_at`
* **`members`**: `id`, `trip_id`, `role` (`ayah` | `ibu` | `anak` | `lainnya`), `display_name`, `age_group` (`ADULT` | `KID` | `TODDLER` | `SENIOR`), `role_tag` (`DRIVER` | `COPILOT` | `PASSENGER`), `special_needs`, `focus_area`
* **`items`**: `id`, `trip_id`, `assigned_to`, `name`, `quantity`, `is_core_must_have` (bool), `from_past_trip` (bool), `icon_key` (Fluent 3D), `category` (`ESSENTIAL` | `SNACK_DRINK` | `HEALTH_MEDICINE` | `VEHICLE` | `KID_GEAR` | `WEATHER` | `DOCUMENT`), `storage_zone` (`CABIN` | `TRUNK` | `PERSONAL_BAG` | `ROOM`), `offload_policy` (`MUST_OFFLOAD` | `STAY_IN_VEHICLE` | `CHECKOUT_ONLY`), `is_perishable` (bool), `zone`, `phase`, `priority` (`CRITICAL` | `HIGH` | `NORMAL`), `status` (`ACTIVE` | `PACKED` | `PENDING` | `MISSING`), `added_via_voice` (bool), `location_note`, `remind_count`, `updated_at`
* **`trip_stops`**: `id`, `trip_id`, `name`, `stop_type` (`REST_AREA` | `FUEL` | `FOOD` | `OTHER`), `lat`, `lng`, `planned_duration_min`, `started_at`, `planned_depart_at`, `completed_at`, `status` (`PLANNED` | `ACTIVE` | `COMPLETED`)
* **`memories`**: `id`, `family_key`, `trip_id` (nullable), `member_id`, `scope` (`TRIP_ACTIVE` | `FAMILY_EPISODE`), `tags_json`, `content`, `embedding` (`vector(768)` via Gemini embedding), `created_at`
* **`vision_scans`**: `id`, `trip_id`, `scan_context` (`VEHICLE_OFFLOAD` | `ROOM_CHECKOUT`), `image_path`, `detections_json`, `status` (`CLEAN` | `WARNING` | `NEEDS_CONFIRMATION`), `created_at`
* **`trip_debriefs`**: `id`, `trip_id`, `distance_km`, `duration_min`, `stops_count`, `readiness_score`, `saved_items_json`, `learnings_json`, `route_geojson`, `created_at`
* **`escalation_logs`**: `id`, `trip_id`, `alert_key` (`UNIQUE(trip_id, alert_key)` untuk idempotency lock), `sent_at`, `payload_json`

### Agent Tool Contracts (Vercel AI SDK + Zod)
1. `get_live_weather_and_geocode({ origin, destination })` → Open-Meteo geocoding + cuaca live (0 API key)
2. `recall_past_trips({ familyKey, query, tags? })` → hybrid SQL + cosine similarity search di `memories` (`scope = 'FAMILY_EPISODE'`)
3. `update_item_status({ itemNameOrId, status, locationNote?, storageZone? })`
4. `add_custom_item({ name, assignedTo, priority, category, storageZone, offloadPolicy, isPerishable?, zone, emojiKey })`
5. `save_memory({ content, scope?, tags?, relatedItem? })` → simpan teks + `vector(768)` ke `pgvector`
6. `ask_memory({ query })` → cosine similarity search di `pgvector` (`TRIP_ACTIVE` + fallback konteks trip)
7. `log_trip_stop({ name, stopType, plannedDurationMin, lat?, lng? })` → buat/aktifkan stop di `trip_stops` & jadwalkan `T-5m` mini-sweep
8. `trigger_arrival_offloading({ tripId, detectedBy })` → pindah fase ke `ARRIVAL_OFFLOADING`, filter `MUST_OFFLOAD` & `is_perishable`, tarik posisi barang di mobil dari `pgvector`
9. `analyze_room_or_car_photo({ imageBase64, scanContext, unpackedItems, memories })` → output terstruktur `{ detections: [{ label, box_2d, matchedItemId?, owner?, confidence, area, action }] }`
10. `dispatch_escalation_alert({ tripId, alertKey, thresholdLabel, context })` → cek Postgres lock, susun pesan kontekstual & kirim via Telegram REST API
11. `generate_trip_debrief({ tripId })` → hitung jarak/durasi/skor/barang terselamatkan, buat retrospective, simpan ke `trip_debriefs` + auto-embed ke `memories` (`FAMILY_EPISODE`)

---

## 6. Acceptance Criteria

* **Entry `/` & Jury Demo Mode:** Layar pertama menonjolkan `🧪 1-Click Jury Demo Mode` (default `EN`, toggle `EN/ID` aktif); 1 klik langsung membuka Layar 3 + drawer `🎬 Demo Controls` dengan 6 pintasan momen & link Arize Phoenix.
* **4-Step Onboarding + Cross-Trip RAG / Cold-Start:** Host bisa melewati Step 1–4 (`Prev`/`Next`) atau auto-fill via suara; jika `pgvector` similarity ≥ 0.72 tampil kartu Flashback, jika < 0.72 tampil badge Destinasi Baru (tanpa Flashback palsu). Join 6-digit kode langsung masuk Layar 3 terfilter peran & tersimpan di `localStorage`.
* **Just-in-Time Permissions & Hak Kontrol:** Mic/Kamera/Geolocation hanya diminta saat aksi pertama; `ADULT` bisa menggeser fase & catat stop (sync SSE), `KID`/`TODDLER` terkunci di mode Misi Anak. Setiap akhir fase memunculkan **Kartu Transisi 1-Tap**.
* **Konfirmasi (`SUDAH`), Tunda (`NANTI`) & Offline Queue:** Efek tombol fisik tertekan + getar → sync SSE (<500 ms) saat online; saat sinyal hilang total, muncul banner `📡 Mode Offline`, aksi tetap berjalan lokal di `localStorage`, dan otomatis tersinkron saat online kembali.
* **Suara (`TAHAN BICARA`):** Menahan tombol memunculkan gelombang oranye aktif; saat dilepas, Gemini 2.5 Flash mengeksekusi multi-tool dan membalas suara sesuai bahasa user (`EN`/`ID`).
* **3-Level ADHD Wake-Up Alarm & Telegram/Mi Band:** Level 3 menampilkan *full-screen pulsing takeover* + bunyi Web Audio darurat + getar kuat yang hanya berhenti saat user tap `[✋ SAYA SADAR — CEK SEKARANG]` (plus fallback *In-App Banner* jika Telegram belum dihubungkan).
* **Cek Kamera (Mobil & Kamar):** Upload/jepret foto → *bounding box* + HITL guardrail konfirmasi untuk confidence `0.5–0.79`.
* **Garmin Trip Debrief & Next-Trip Loop:** Menampilkan peta Leaflet/OSM interaktif (fallback SVG saat offline), jarak tempuh, barang terselamatkan, skor keluarga, auto-save ke `FAMILY_EPISODE`, dan tombol *"Pakai untuk Trip Berikutnya"* langsung melompat ke Onboarding Step 3 dengan Step 1–2 terisi otomatis.
* **Error Handling & Observability:** Semua error tampil lewat *animated toast* tanpa macet; setiap aksi agen terekam utuh di **Arize Phoenix**.

---

## 7. Sprint Plan 48 Jam

1. **Fase 1 — Foundation & Core Queue (Jumat 23:00 – Sabtu 04:00 WIB):**
   * Scaffold Next.js standalone PWA + Dockerfile (`bentwnghk-speakAI`) + Tactile Design System + kamus ringan `EN/ID`.
   * Skema Drizzle Postgres + `pgvector` (8 tabel) + konfigurasi `instrumentation.ts` ke Arize Phoenix.
   * Implementasi Entry Screen `/` (sorotan Jury Demo Mode) + 4-Step Host Wizard (`Prev`/`Next`) & Join 1-Step + Open-Meteo weather/geocode + Halaman Inti 3 zona + 7-Phase State Machine + Kartu Transisi 1-Tap + `SUDAH`/`NANTI` + SSE realtime sync (`buildsense-ai-sumi`) + Offline-Resilient `localStorage` queue.
2. **Fase 2 — Voice Multi-Tool, Two-Tier RAG, Online Monitor & ADHD Alarm (Sabtu 09:00 – 21:00 WIB):**
   * Push-to-Talk `MediaRecorder` → `/api/voice` (Gemini 2.5 Flash native audio + multi-tool chain + `pgvector` working & episodic RAG + cold-start fallback + `@lobehub/fluent-emoji` + TTS bilingual).
   * Online Monitor (`node-cron` + Postgres lock): weather shift, vehicle gate, Additional Stops (`trip_stops` + `T-5m` mini-sweep), & Hybrid Arrival Detection → `ARRIVAL_OFFLOADING`.
   * **3-Level ADHD Wake-Up Alarm** (Web Audio API + full-screen takeover + fallback In-App Banner) + Halaman Bento Overview & Pengaturan + integrasi Telegram Bot → uji getar nyata Mi Band.
3. **Fase 3 — Vision Sweep, Garmin Debrief, Demo Controls & Video (Minggu 08:00 – 20:00 WIB):**
   * Vision Sweep (`/api/vision-check`) untuk bagasi mobil & kamar hotel + `box_2d` overlay + HITL guardrail.
   * Layar 7 **Garmin-Style Trip Debrief** (peta **Leaflet + OSM/Carto** + fallback SVG offline, metrik, *Saved by Co-Pilot*, AI retrospective auto-save ke `FAMILY_EPISODE`, loop *"Pakai untuk Trip Berikutnya"* → Step 3).
   * **1-Click Jury Demo Mode** (langsung Layar 3 + drawer `🎬 Demo Controls` dengan 6 pintasan momen, pre-seed trip gunung lama, & sample photos).
   * Rekam video demo 2,5 menit (Cross-Trip RAG → 2 HP sync → Rest Area/Offloading → Level 3 ADHD Alarm & Mi Band → Vision → Garmin Debrief → trace Arize Phoenix) & submit sebelum **22:00 WIB**.
