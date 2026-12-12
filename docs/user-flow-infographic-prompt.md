# User Flow & Architecture Infographic Prompt — Family Travel Co-Pilot

Create a clean, modern, high-resolution UI/UX system architecture and user flow infographic diagram in Indonesian, designed in a sleek Bento-grid and tactile chunky aesthetic. Use a soft off-white background (#F8FAFC) with rounded cards, subtle drop shadows, crisp sans-serif typography, and clear directional arrows. Organize the diagram vertically and horizontally into 4 distinct, color-coded container sections with bold numbered headers:

SECTION 1 (Soft Blue container, top): "1. First-Time Setup & Onboarding"
- Start pill node: "Buka Aplikasi PWA" -> arrow to diamond decision node: "Sudah punya Kode Keluarga?"
- Left branch labeled "Belum (Host / Ayah)":
  1. "Setup Perjalanan via Suara / Tap (Tujuan, Jam Check-Out, Anggota)"
  2. "AI Generate Daftar Awal & Bagi Peran (Ayah, Ibu, Anak)"
  3. "Dapat Kode Ruang Keluarga (misal: 482-910)"
- Right branch labeled "Sudah (Join / Ibu & Anak)":
  1. "Masukkan 6 Digit Kode & Pilih Profil Peran"
- Both branches merge into: "Izin Hardware Cepat (Mikrofon & Kamera)" -> "Koneksi Opsional: Hubungkan Bot Telegram & Mi Band" (with small Telegram and smartwatch icons).

SECTION 2 (Soft Warm Cream/Amber container, large central hub): "2. Halaman Inti (Tactile Chunky + Voice-First)"
- Arrow from Section 1 leads to a prominent central focal card: "Tampilkan 1 Kartu Fokus Aktif (Sesuai Fase & Peran)"
- Five distinct action paths radiate from this central card (all looping back to it except the completion branch):
  - Path A (Green accent): "Tap 'SUDAH'" -> "Status: PACKED (Sync Realtime ke HP Keluarga)" -> Diamond decision: "Masih ada barang lain?" (Branch "Ya" loops back to the central card; Branch "Semua Beres" goes down to Section 4).
  - Path B (Gray/Yellow accent): "Tap 'NANTI'" -> "Status: PENDING (Pindah ke Antrean Belakang)" -> loops back to central card.
  - Path C (Purple/AI accent, with microphone icon): "Tahan 'TAHAN BICARA' (Walkie-Talkie)" -> "Transkripsi & Intent Parsing AI" -> splits into 3 mini cards:
    1. "Update Banyak Barang / Simpan Lokasi ke Shared Memory"
    2. "Tanya Lokasi Barang -> Balas via Suara (TTS)"
    3. "Tambah Barang Baru (misal: Lampu Emergency)" -> "AI Generate Ikon 3D Matte & Simpan ke Storage"
    (All 3 loop back to central card).
  - Path D (Teal accent, with camera icon): "Tap Ikon Kamera (Vision Room Sweep)" -> "Foto Sudut Kamar -> Analisis AI" -> Diamond decision: "Ada barang tertinggal?"
    - "Ya": "Munculkan Kartu Peringatan Barang Tertinggal" (red warning badge) -> loops back.
    - "Tidak": "Toast: Area Aman!" (green check badge) -> loops back.
  - Path E (Indigo accent): "Tap Pil Peran / Bento Overview" -> "Ganti Filter (Ayah/Ibu/Anak) atau Lihat Progres Total" -> loops back.

SECTION 3 (Soft Coral/Red sidebar container on the right): "3. Eskalasi Proaktif (Background Worker)"
- Vertical flow:
  1. Pill node with clock icon: "Scheduler: T-45m / T-15m / T-5m"
  2. "Cek Barang Belum PACKED"
  3. "Kirim Alert ke Grup Telegram"
  4. "Mi Band Bergetar Otomatis (via Mi Fitness / Zepp Life)" (with vibrating wearable icon)
- Connect the last node to the central card in Section 2 using a dashed arrow.

SECTION 4 (Vibrant Emerald Green banner at the bottom):
- Large rounded pill node with celebration/checkmark icon connected from "Semua Beres": "Fase Selesai! Siap Check-Out / Lanjut Fase Berikutnya"

Visual Style & Layout Rules:
- Aspect ratio: 16:9 or 3:4 vertical poster layout with generous whitespace so no arrows overlap or look cluttered.
- Flat vector UI illustration style with subtle 3D matte micro-icons (microphone, camera, Telegram paper plane, Mi Band tracker, checkmark).
- Ensure every single Indonesian text label is spelled accurately, sharply rendered, and highly legible.
