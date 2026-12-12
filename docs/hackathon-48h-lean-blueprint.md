# Blueprint Lean Hackathon 48 Jam

Untuk hackathon 2 hari (48 jam), targetnya bukan aplikasi *production-ready*, melainkan **1 alur demo 3 menit yang mulus, meyakinkan juri, dan tidak crash di panggung**.

Dari 5 bagian tadi, berikut pemangkasan ekstrem yang realistis untuk tim hackathon:

---

## 1. WAJIB Didefinisikan di 2 Jam Pertama (Kunci Mati)

Ini satu-satunya dokumen yang perlu disepakati tim sebelum mulai ngoding:

* **Pitch 1 Kalimat (Problem & Solusi):** Masalah apa yang diselesaikan dan kenapa solusi ini unik (langsung dipakai untuk *opening* presentasi).
* **Golden Path (1 Demo Flow Utama):** Hanya 1 *Happy Path* dari awal sampai *wow moment* selesai. Semua fitur di luar jalur ini masuk daftar **Out of Scope**.
* **API Contract Kasar & 2–4 Entitas Data Inti:** Cukup sepakati bentuk JSON *request/response* di awal supaya Frontend dan Backend bisa kerja paralel tanpa saling tunggu.
* **Tech Stack "Paling Cepat":** Pakai stack yang paling dikuasai tim (plus SDK/tool wajib dari sponsor jika ada). Nol eksperimen framework baru.
* **3–5 Acceptance Criteria (Versi Demo):** Checklist murni UI untuk *smoke test* 2 jam sebelum *submission*:
  * *Contoh:* "User pilih skenario demo → klik Proses → muncul indikator loading → hasil analisis tampil lengkap dengan visualisasi dan toast sukses."

---

## 2. Dibuat Minimalis / Pakai Shortcut

Tidak perlu sempurna, cukup agar UI terlihat niat dan tidak membingungkan saat didemokan:

* **UI States (Cukup 2 dari 5):**
  * **Ideal State:** Wajib diisi **Seed Data dummy yang realistis** (jangan biarkan layar kosong saat demo; *Empty State* tidak perlu dibuat).
  * **Loading State:** Wajib ada (spinner/skeleton), terutama kalau pakai AI/LLM biar juri tahu aplikasi sedang bekerja, bukan *freeze*.
* **Micro-interactions (Cukup yang Terlihat):** Pakai komponen bawaan (misal Tailwind/shadcn) + 1 komponen *Toast* untuk feedback sukses/gagal.
* **Auth (Bypass Total):** Jangan bangun halaman Register/Forgot Password/RBAC. Buat tombol **"Login as Demo User"** atau *dropdown* ganti role instan di pojok layar.
* **Deployment (1 Environment Saja):** Langsung deploy ke 1 URL publik (Vercel/Cloud Run/VPS) sejak Hari 1 malam. Siapkan juga **video rekaman demo cadangan** untuk jaga-jaga jika Wi-Fi venue atau API eksternal mati.

---

## 3. WAJIB DIBUANG (Perangkap Waktu Hackathon)

Coret elemen-elemen ini dari rencana 2 hari:

| Elemen yang Dibuang | Alasan |
| --- | --- |
| **Domain Glossary & ADR** | Tim kecil cukup sinkron lewat ngobrol; tidak ada waktu nulis dokumentasi arsitektur. |
| **Branching, Recovery & Edge States** | Juri tidak akan mengetes nama produk 3 baris atau *pagination* 10.000 data. |
| **Validasi Form Detail & Modal Konfirmasi** | Selama *Golden Path* jalan, validasi minor bisa di-skip. |
| **Design Tokens Formal & Aksesibilitas** | Gunakan *default* UI kit; fokus ke satu tampilan desktop (atau mobile saja) sesuai alat demo. |
| **Permissions Matrix, Staging/Prod, Observability, Rollback** | Murni kebutuhan *production*, tidak menambah poin penilaian juri. |

---

Ringkasnya, di jam ke-2 tim cukup punya 4 hal di satu halaman catatan: **1 kalimat pitch**, **1 alur Golden Path**, **kontrak JSON FE-BE**, dan **daftar fitur yang dilarang dikerjakan**. Sisanya langsung eksekusi, lalu bekukan fitur (*feature freeze*) 4 jam sebelum batas waktu untuk *polishing* UI dan latihan demo.
