# Peta Definisi Aplikasi End-to-End

Untuk mengubah ide menjadi aplikasi utuh secara *end-to-end*—baik dikerjakan tim maupun dieksekusi oleh AI coding agent—semua asumsi implisit harus diubah menjadi definisi eksplisit. Berikut adalah peta lengkap elemen yang perlu didefinisikan dari hulu ke hilir.

---

## 1. Fondasi Produk & Domain

Bagian ini mencegah aplikasi melebar ke mana-mana (*scope creep*) dan memastikan istilah bisnis konsisten dari UI hingga database.

* **Problem Statement & Target Persona:** Siapa pengguna utamanya, konteks pemakaiannya (misal: dipakai sambil berdiri di kasir dengan satu tangan), dan masalah spesifik yang diselesaikan.
* **Scope & Non-Goals (Out of Scope):** Daftar eksplisit fitur yang **tidak** dibangun pada versi ini. Ini sama pentingnya dengan daftar fitur utama.
* **Domain Glossary (Ubiquitous Language):** Kamus istilah bisnis agar penamaan di tombol UI, dokumen, dan kode seragam (misal: bedakan jelas antara *Order*, *Invoice*, dan *Receipt*).
* **Business Rules & Invariants:** Aturan mutlak yang tidak boleh dilanggar sistem (misal: stok tidak boleh minus, diskon maksimal 50%, pembatalan hanya bisa sebelum status *shipped*).

---

## 2. Pengalaman Pengguna, UI & Micro-interactions

Bagian ini memastikan tidak ada layar yang "bolong" atau membingungkan saat aplikasi benar-benar dipakai.

* **Information Architecture (IA) & Sitemap:** Daftar seluruh halaman, struktur navigasi (sidebar, bottom nav, modal, drawer), dan hierarki menu.
* **End-to-End User Journeys:** Alur langkah demi langkah dari titik awal sampai tujuan selesai, mencakup:
  * *Happy Path* (skenario normal sampai selesai).
  * *Branching Path* (pilihan alternatif, misal bayar tunai vs QRIS).
  * *Recovery Path* (apa yang dilakukan user saat salah input, batal di tengah jalan, atau sesi habis).
* **5 UI States untuk Setiap Halaman & Komponen:** Jangan hanya mendesain kondisi ideal. Definisikan semua kondisi layar:
  1. **Ideal/Populated:** Data terisi normal.
  2. **Empty State:** Belum ada data (beserta *call-to-action* untuk mulai mengisi).
  3. **Loading State:** Skeleton, spinner, atau *disabled button* saat proses berjalan.
  4. **Error State:** Tampilan saat validasi gagal, data tidak ditemukan, atau koneksi putus.
  5. **Edge/Extreme State:** Nama produk 3 baris, angka jutaan, layar sempit (mobile), atau ribuan baris data (*pagination*/*virtual scroll*).
* **Micro-interactions & Visual Feedback:**
  * Respons elemen: *hover*, *focus*, *active*, *disabled*, dan transisi antar-state.
  * Notifikasi: *Toast* sukses/error beserta animasi dan durasi tampilnya.
  * Pengaman aksi destruktif: Modal konfirmasi sebelum hapus/batal, atau mekanisme *Undo*.
  * *Optimistic UI* vs *Pessimistic UI* (apakah UI langsung berubah sebelum proses selesai atau menunggu).
* **Design Tokens & Responsiveness:** Palet warna (termasuk warna semantik: *success, warning, danger*), tipografi, *spacing*, *breakpoints* (mobile/tablet/desktop), dan aksesibilitas dasar (kontras, *keyboard navigation*).

---

## 3. Acceptance Criteria (Fokus Murni UI/UX)

*Acceptance Criteria* (AC) harus ditulis murni dari sudut pandang **apa yang dilihat dan dilakukan pengguna di antarmuka**, bukan detail teknis internal seperti status HTTP 200/5xx atau respons API. Keberhasilan hanya dicatat jika keseluruhan alur selesai, bukan sekadar tombol terkunci (*gating*)—kecuali jika skenarionya memang secara eksplisit menguji *gating* tersebut.

Gunakan pola **Given (kondisi layar) → When (aksi user) → Then (perubahan visual/feedback)**:

| Aspek yang Diuji | Contoh Acceptance Criteria (UI/UX Only) |
| --- | --- |
| **End-to-End Flow** | **Given** user di halaman keranjang berisi 2 item, **When** user memilih metode bayar dan klik "Bayar Sekarang", **Then** tombol menampilkan indikator *loading*, lalu layar berpindah ke halaman struk dengan nomor transaksi dan *toast* "Pembayaran berhasil" muncul dengan animasi. |
| **Validasi & Error** | **Given** user di form tambah produk dengan kolom Harga kosong, **When** user klik "Simpan", **Then** form tidak tersubmit, kolom Harga disorot merah dengan pesan "Harga wajib diisi", dan *toast* error muncul di pojok layar. |
| **Gating (Jika Diuji Khusus)** | **Given** user login sebagai Kasir, **When** membuka menu Pengaturan, **Then** tombol "Hapus Outlet" tidak ditampilkan (atau *disabled* dengan *tooltip* alasan akses). |

---

## 4. Arsitektur Teknis & Data

Setelah perilaku di layar jelas, baru definisikan mesin di baliknya agar implementasi tidak tebak-tebakan.

* **Tech Stack & Constraints:** Framework frontend/backend, bahasa pemrograman, database, *state management*, serta batasan lingkungan (misal: harus bisa jalan *offline-first* di browser, target perangkat low-end, atau hosting VPS tertentu).
* **Data Model & State Machine:** Entitas utama, relasi antar-tabel, serta siklus hidup status data (misal: `draft` → `pending` → `paid` → `refunded` beserta transisi mana yang legal/ilegal).
* **API Contract & Integrasi Eksternal:** Struktur *request/response* utama, autentikasi, serta dependensi pihak ketiga (payment gateway, WhatsApp/email, storage).
* **Architecture Decision Records (ADR):** Catatan singkat mengapa memilih arsitektur atau library tertentu (misal: kenapa memilih PostgreSQL + IndexedDB lokal ketimbang Firebase) agar keputusan tidak berubah-ubah di tengah jalan.

---

## 5. Keamanan, Reliabilitas & Operasional

Bagian ini yang membedakan prototipe dari aplikasi siap pakai (*production-ready*).

* **Auth & Permissions Matrix:** Tabel matriks *Role* vs *Aksi* (siapa boleh *view, create, edit, delete* apa) dan batas isolasi data (misal: multi-tenant per cabang/organisasi).
* **Resilience & Offline Handling:** Apa yang terjadi di UI dan data jika internet putus di tengah transaksi (*auto-retry*, antrean lokal, atau pesan peringatan).
* **Observability & Product Analytics:** *Error tracking* (misal: menangkap crash UI/backend) dan *event tracking* untuk mengukur apakah *user journey* benar-benar berhasil dipakai pengguna.
* **Deployment & Environment:** Pemisahan *dev/staging/prod*, strategi migrasi database tanpa *downtime*, dan langkah *rollback* jika rilis bermasalah.

---

Agar tidak terjebak menulis dokumen terlalu panjang sebelum mulai ngoding, urutkan pendefinisiannya secara bertahap: kunci **Fondasi Produk + User Journey + UI States** terlebih dahulu untuk 1 alur paling krusial (*vertical slice*), turunkan menjadi **Acceptance Criteria UI/UX** dan **Data Model**, lalu bangun dan uji sampai tuntas sebelum merinci fitur berikutnya.
