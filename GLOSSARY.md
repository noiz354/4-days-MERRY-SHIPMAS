# Family Travel Co-Pilot

Konteks tunggal: perjalanan keluarga dari perencanaan sampai debrief, dengan satu agen
yang menjaga barang, waktu, dan anggota keluarga.

## Language

**Trip**:
Satu perjalanan keluarga dari perencanaan sampai debrief, diidentifikasi kode 6 digit.
_Avoid_: session, journey, trip session

**Member**:
Satu orang dalam sebuah **Trip**, dengan peran keluarga dan kelompok usia yang
menentukan apa yang boleh ia lakukan.
_Avoid_: user, account, passenger, profil

**Phase**:
Tahap kehidupan sebuah **Trip** dari draf sampai selesai; hanya satu **Phase** yang
aktif pada satu waktu.
_Avoid_: stage, step, status

**Screen**:
Satu halaman yang punya alamat sendiri dan bisa dibuka langsung.
_Avoid_: page, layar, halaman, view

**Overlay**:
Lapisan di atas **Screen** yang tidak punya alamat sendiri (alarm, drawer, kartu
transisi, toast).
_Avoid_: modal, popup, dialog

**Transition Card**:
Kartu yang ditawarkan saat semua barang wajib pada satu **Phase** selesai, berisi
satu ketukan untuk pindah **Phase**.
_Avoid_: next button, continue, CTA

**Artboard**:
Satu kanvas desain untuk satu **Screen** atau **Overlay**; bernomor dan disimpan di
`layout/`.
_Avoid_: mockup, frame, screen design

**Focus Card**:
Satu-satunya kartu barang yang aktif di layar inti pada satu waktu.
_Avoid_: item card, task, checklist row

**Zone**:
Tempat fisik sebuah barang berada: kabin, bagasi, tas pribadi, atau kamar.
_Avoid_: category, location, bin

**Offload Policy**:
Aturan apakah sebuah barang harus turun dari kendaraan saat tiba, tetap di kendaraan,
atau baru dicek saat check-out.
_Avoid_: priority, tag

**Golden Path**:
Satu alur demo yang wajib mulus; semua di luarnya bukan prioritas demo.
_Avoid_: happy path, main flow

**Template Demo**:
Trip demo kanonis "Keluarga Pratama" (`trip_demo_active_lembang`) yang menjadi sumber klon; tidak pernah diutak-atik pengunjung.
_Avoid_: seed trip, demo trip

**Sesi Demo**:
Salinan terisolasi dari **Template Demo** milik satu pengunjung — UUID, kode, dan token sendiri, berbagi dengan anggota yang masuk lewat kode itu, dan kedaluwarsa setelah TTL-nya.
_Avoid_: demo session (campur dengan sesi login), trip demo global

**Stop**:
Pemberhentian sementara di tengah **Phase** `TRANSIT` (seperti rest area atau SPBU) dengan durasi rencana dan pengecekan ulang sebelum berangkat lagi.
_Avoid_: pit stop, waypoint, checkpoint

**Vision Sweep**:
Pemindaian visual memakai kamera terhadap **Zone** fisik (mobil atau kamar) untuk mendeteksi barang yang belum diamankan.
_Avoid_: scan, foto cek, AI camera

**Flashback**:
Ringkasan pengalaman dan pelajaran dari **Trip** keluarga terdahulu yang relevan dengan rencana **Trip** baru.
_Avoid_: recall, memory card, history

**Alert Level**:
Tingkat eskalasi peringatan (1: ringan, 2: fokus, 3: pengambilalihan penuh) yang menentukan bagaimana **Overlay** dan sinyal fisik membangunkan perhatian **Member**.
_Avoid_: notification priority, severity, alarm tier

**Thumb Deck**:
Area kontrol utama di sepertiga bawah **Screen** inti yang menampung aksi satu tangan (`SUDAH`, `NANTI`, suara, kamera).
_Avoid_: bottom bar, toolbar, action bar

**Power Feature**:
Kemampuan lanjutan berat yang aktif secara bawaan dan dapat dimatikan oleh **Member** dewasa di `/settings` bila perangkat membutuhkan mode lebih ringan.
_Avoid_: heavy feature, experimental flag, plugin
