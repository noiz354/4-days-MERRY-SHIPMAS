# Sistem Draft Perjalanan Ramah ADHD (*ADHD Executive-Function Co-Pilot*)

> **Status:** Bagian resmi dari fase **`DRAFT`** sebelum `PRE_DEPARTURE` di [SPEC.md](./SPEC.md) dan [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).  
> **Prinsip Utama:** Sistem draft biasa (daftar panjang 25 baris + 10 kolom form) memicu *executive dysfunction* pada pengguna ADHD. Di **Family Travel Co-Pilot**, fase `DRAFT` dirancang khusus untuk memutus 5 hambatan utama otak ADHD sekaligus tetap *lean* untuk sprint 48 jam.

---

## 1. 6 Fitur Wajib di Sistem Draft (Anti-Bloat)

1. **Auto-Save Draft & Pintasan "Lanjutkan Draft" di `/`:**
   * Setiap perubahan langsung tersimpan ke Postgres + cache `localStorage`. User bisa mulai membuat rencana di H-3, menutup aplikasi, dan melanjutkan di H-1 tanpa kehilangan progres.
2. **Durasi Perjalanan (*Berapa Lama*) → Auto-Scale Kuantitas:**
   * Input tanggal/jam berangkat & pulang otomatis menghitung durasi (`duration_days`, mis. **`2 Hari 1 Malam`**).
   * AI otomatis menyesuaikan jumlah barang berdasarkan **durasi + profil roster** (mis. `2H1M` + Balita 3th → *3 set baju*, *8 popok*, *4 kotak susu UHT*, *obat rutin 2 hari*).
3. **Route & Intermediate Stops Map Picker (`04b`):**
   * Pencarian lokasi + GPS + peta interaktif untuk memilih & menggeser **Pin A (Titik Awal)** → **Pin B (Intermediate Stop / Rest Area)** → **Pin C (Titik Akhir)** + tombol `+ Add Stop`.
   * Otomatis menarik jarak tempuh (`km`), estimasi durasi, dan prakiraan cuaca live (Open-Meteo).
4. **Editor Daftar Bawaan Ringkas (Sebelum Hari-H):**
   * Khusus di mode `DRAFT`, user bisa meninjau dan mengubah daftar dengan 4 aksi inti saja:
     * Tambah barang (tap cepat atau *Voice Brain-Dump*).
     * Ubah jumlah (`quantity`) atau hapus item yang tidak jadi dibawa.
     * Pindah pemilik (`Ayah` / `Ibu` / `Anak`) atau zona (`Kabin` / `Bagasi` / `Kendaraan`) serta kebijakan `Wajib Turun` vs `Tinggal di Mobil`.
     * Auto-saran dari perjalanan serupa di masa lalu (LightRAG / `pgvector`) dengan badge *"Dari Trip Lalu"*.
5. **Kolaborasi Draft Keluarga (Kode 6 Digit Aktif Sejak Draft):**
   * Host membuat draft di H-3 dan membagikan kode `482 • 910` ke pasangan → pasangan dapat membuka draft yang sama dan langsung menambah kebutuhan anak/snack (sync realtime via SSE).
6. **1 Tombol Saklar: `[Mulai Packing Sekarang]` (`DRAFT` → `PRE_DEPARTURE`):**
   * 1 klik mengubah seluruh daftar draft menjadi **antrean One-Card Focus** di Layar Inti dan mengaktifkan **Online Monitor & 3-Level ADHD Escalation**.

### Out of Scope di Sistem Draft (Sengaja Dibuang untuk 48 Jam)
* Tanpa budgeting / split-bill pengeluaran.
* Tanpa itinerary wisata per-jam (ala TripIt/Wanderlog).
* Tanpa booking hotel/tiket atau kolom chat/komentar per item.

---

## 2. Bagaimana AI Agent Secara Spesifik Membantu Pengguna ADHD di Fase Draft

| # | Hambatan Eksekutif ADHD | Masalah di Aplikasi Biasa | Solusi AI Agent di *Packing Bareng* |
| :-: | :--- | :--- | :--- |
| **1** | **Blank-Page Paralysis** *(Initiation Freeze)* | Melihat form kosong + 10 kolom bikin otak *freeze* lalu menunda sampai H-1 malam. | **Instant 80% Draft + 1 Pertanyaan Mikro:** User cukup *brain-dump* 1 kalimat suara → AI langsung mengisi 80% draft (kuantitas durasi, cuaca, kendaraan, trip lalu). Kekurangan ditanyakan **maks 1 kartu 1-tap per waktu** (*"Adik bawa stroller atau gendongan?"* `[Stroller]` `[Gendongan]` `[Tidak perlu]`). |
| **2** | **Working Memory Drop** *(Ingat Acak → Cepat Lupa)* | Tiba-tiba ingat barang (*"colokan T & obat tetes mata!"*), tapi malas buka form/dropdown sehingga keburu lupa lagi. | **Zero-Friction Voice Brain-Dump:** Tombol `🎙️ Brain-Dump` selalu siap di layar Draft. Ucapkan semua yang terlintas dalam 5 detik → AI memecah menjadi beberapa item, memilih ikon 3D, kuantitas, pemilik, & zona otomatis tanpa dropdown. |
| **3** | **Wall of Text & Perfeksionisme** *(Choice Overload)* | Daftar 25 item sekaligus memicu *overwhelm* atau *hyperfocus* mengutak-atik daftar tanpa pernah merasa siap. | **Chunked Tabs + "Core 6 Must-Have" Gate:** Draft dipecah ke tab kecil (`Wajib 6` \| `Kabin 5` \| `Bagasi 6` \| `Kendaraan 4` \| `Dari Trip Lalu 3`). Begitu 6 item *Must-Have* beres, AI menampilkan validasi positif: *"Inti perjalanan 100% aman — sisanya opsional, siap dikunci kapan saja."* |
| **4** | **Time Blindness** *("Masih Lama" → Panik H-1)* | Otak ADHD hanya membedakan *"sekarang"* vs *"bukan sekarang"*, sehingga persiapan H-3 selalu menumpuk di menit akhir. | **Reverse-Timeline Micro-Nudges (Otonom):** Scheduler memecah persiapan Draft menjadi 3 sesi mikro 3–5 menit via Telegram/Mi Band + In-App:<br>• **H-2 (Cek Belanja & Kendaraan — 3 kartu):** *"Popok, obat mabuk, & saldo e-Toll aman?"*<br>• **H-1 Malam (`T-12j`):** *"Beresin **Bagasi** dulu malam ini (~5 menit), besok pagi tinggal **Kabin & Perishable**."*<br>• **Hari-H (`T-1j`):** Peringatan tegas untuk menekan **`[Mulai Packing Sekarang]`**. |
| **5** | **Ambiguitas Pasangan** *("Kira Kamu yang Bawa")* | Merasa sudah memberi tahu pasangan padahal baru dipikirkan di kepala → dobel barang atau barang tertinggal. | **Single-Owner Enforcement & Handoff Toast:** Setiap item wajib punya **1 pemilik tunggal**. Jika ada item tak bertuan, AI proaktif bertanya (*"Payung & Obat Demam belum ada yang pegang — tugas Ayah atau Ibu?"*). Setiap edit pasangan memicu toast halus via SSE. |

---

## 3. Penyesuaian Ringan Skema Data & Agent Tools

* **`trips`:** Tambah fase awal `DRAFT` di enum `phase` (`DRAFT` → `PRE_DEPARTURE` → `TRANSIT` → `ARRIVAL_OFFLOADING` → `STAY` → `PRE_CHECKOUT` → `FINAL_SWEEP` → `COMPLETED`) + kolom `duration_days` (integer, auto-hitung dari `departure_at` & `checkout_at`).
* **`items`:** Tambah kolom `quantity` (integer, default `1`), `is_core_must_have` (boolean untuk *Core 6 Gate*), dan `from_past_trip` (boolean untuk badge *"Dari Trip Lalu"*).
* **Agent Tools (Re-use Existing Stack):**
  * `brain_dump_draft_items({ tripId, audioOrText })` → ekstrak multi-item + auto-scale `quantity` + assign pemilik/zona/ikon 3D.
  * `get_next_micro_question({ tripId })` → kembalikan maks 1 pertanyaan 1-tap jika masih ada gap kritis (mis. kebutuhan balita / item tanpa pemilik).
  * `lock_draft_and_start_packing({ tripId })` → transisi `DRAFT` → `PRE_DEPARTURE` + aktifkan Online Monitor & Reverse-Timeline schedule.
