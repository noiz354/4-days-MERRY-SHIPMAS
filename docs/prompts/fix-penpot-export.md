# Prompt: Perbaiki Export Penpot di v73169

**Tujuan:** membuat export Penpot menghasilkan gambar asli (PNG/SVG) lagi, tanpa
menyentuh satu pun desain.

**Lingkungan:** Penpot mandiri di `https://v73169.tail3689cd.ts.net/penpot/`
(Tailscale). Aplikasi lain memegang root domain yang sama.

---

## Gejala (terukur 12 Des 2026)

| Pemeriksaan | Hasil |
|---|---|
| `GET /` | `200 text/html` **9.162 B** — aplikasi root, bukan Penpot |
| `GET /penpot/` | `200 text/html` 283.200 B — Penpot asli, sehat |
| `GET /api/export` | `401` — milik aplikasi root |
| `GET /penpot/api/export` | `400 application/transit+json` — endpoint export Penpot, hidup |
| plugin `shape.export({type:'png'})` | 9.162 B, magic `<!do` — persis halaman root |
| plugin `shape.export` svg / jpeg | 9.162 B, magic `<!do` — sama |
| plugin `shape.export` pada kotak baru 100×100 | 9.162 B, magic `<!do` — sama |

Artboard tidak terpengaruh: struktur file (page, board, 19 artboard, ratusan elemen)
terbaca normal lewat plugin. Hanya jalur rasterisasi yang salah alamat.

**Dugaan akar masalah:** URL export dibangun dari origin (`/api/...`), padahal Penpot
dilayani di subpath `/penpot/` — sehingga permintaan export dijawab aplikasi root dan
mengembalikan halaman HTML-nya.

---

## Batasan

- **Jangan mengubah desain.** Tidak ada artboard, layer, atau teks yang boleh berubah.
- **Jangan mengubah aplikasi root.** Root domain dipakai aplikasi lain; status dan
  isinya harus tetap sama setelah perbaikan.
- **Jangan upgrade Penpot, jangan migrasi database, jangan reset volume** — perbaikan
  harus bisa dibalik (catat nilai lama sebelum diubah).
- **Jangan mengekspos port atau host baru** ke internet publik.
- **Jangan menyentuh wrapper di mesin ini** (`~/.config/opencode/penpot-mcp/`); ia hanya
  klien dari URL MCP yang sudah ada.

## Kebebasan

Cara perbaikan tidak ditentukan: konfigurasi public URI Penpot, aturan reverse proxy,
pemindahan ke subdomain sendiri, atau kombinasi. Yang dinilai hanya hasil di bawah.

---

## Acceptance Criteria (semua harus PASS dengan bukti)

**AC1 — Export plugin mengembalikan PNG asli.**
`execute_code` pada artboard `15` (id `efac18a0-c820-80f6-8009-14b288c8372c`):
byte pertama `0x89 0x50 0x4E 0x47`, panjang **> 20.000 byte**.
Bukti: `len`, `magic`, dan hasil `file`/`identify` pada file tersimpan.

**AC2 — Dimensi benar.**
PNG artboard 15 berukuran **390×844** px pada `scale: 1`.
Bukti: output `identify` atau pembacaan header PNG (IHDR).

**AC3 — Bukan khusus satu artboard.**
Artboard `01` (Entry) dan kotak baru 100×100 juga menghasilkan PNG valid (magic sama,
dimensi 100×100 untuk kotak). Bukti: tiga hasil terpisah.

**AC4 — Semua artboard tereksepor.**
Ke-19 artboard (`00`–`18`) menghasilkan 19 file PNG valid; artboard `18` berukuran
330×660, sisanya 390×844. Tidak ada file yang diawali `<!do`.

**AC5 — `layout/` bersih.**
Seluruh file di `layout/` lulus `file <nama>` sebagai `PNG image data`, dan tidak ada
satu pun berukuran 9.162 byte dengan tipe `HTML document`.

**AC6 — Bertahan setelah restart.**
Export tetap benar setelah container Penpot di-restart. Bukti: timestamp + hasil export
sebelum dan sesudah restart.

**AC7 — Tanpa regresi.**
`GET /penpot/` tetap `200 text/html` ±283.200 B; login dan pembukaan file desain tetap
bekerja; `GET /` (aplikasi root) tetap `200` dengan isi yang sama seperti sebelum
perbaikan.

**AC8 — Tidak ada jalur export yang masih menjawab HTML.**
Tidak ada permintaan export (format apa pun, shape apa pun) yang menghasilkan
`text/html`. Bukti: satu tabel hasil per format: `png`, `svg`, `jpeg`.

---

## Bukti yang wajib dilampirkan

Per perbaikan: perintah yang dijalankan, output mentah (status, `content_type`,
`size_download`, magic, dimensi), dan nilai konfigurasi **sebelum vs sesudah**.
"Sudah jalan" atau "terlihat benar" bukan bukti dan dianggap belum dikerjakan.

## Definition of Done

Semua AC PASS dengan bukti di atas, dan nilai konfigurasi yang diubah tercatat lengkap
untuk rollback. AC yang tidak dapat diuji ditulis `BLOCKED` beserta alasannya — tidak
boleh ditandai PASS.

## Di luar cakupan

Menggambar artboard baru, merapikan desain, memperbaiki klien MCP lokal, dan mengganti
Penpot dengan alat lain. (Ekspor ke `layout/` tetap **termasuk** — itu isi AC5.)
