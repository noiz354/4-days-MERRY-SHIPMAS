# FLOW — Peta Navigasi, Layar & Fase

Status: draf terkunci 12 Des 2026 · Sumber: `SPEC.md` §2/§4, `DESIGN-SYSTEM.md` §5,
`adhd-draft-system.md`, nama artboard di `layout/`.

> `layout/*` dipakai sebagai **daftar artboard kanonik** (nama + nomor). Isi byte-nya
> HTML, bukan gambar: export Penpot mengembalikan index aplikasi (9.162 byte, sama untuk
> svg/png/jpeg, bahkan untuk kotak baru — diuji 12 Des 2026). Sebabnya URL export dibangun
> di root (`/api/export`) padahal Penpot dilayani di subpath `/penpot/`; yang menjawab
> halaman root `v73169`. Renderer-nya hidup (`/penpot/api/export` balas `transit+json`).
> Export Penpot sudah pulih (uji 12 Des 2026: PNG 148.535 B magic `89 50 4E 47`, SVG
> 129.865 B). `layout/` masih HTML karena plugin saat diuji menempel ke file lain
> (`Improvement Ticket`), bukan `Packing Bareng`; ekspor ulang menunggu file yang benar
> dibuka. Sisa syarat: `docs/prompts/fix-penpot-export.md` AC4–AC5.

**Model navigasi:** route hanya untuk **Screen**; **Phase** adalah state di dalam
`/trip`; alarm, drawer, kartu transisi adalah **Overlay** (tanpa URL). Istilah lengkap:
[`GLOSSARY.md`](../GLOSSARY.md). Sebutan "Layar 0–7" di dokumen lama = Screen di tabel ini.

```mermaid
flowchart TB
  R["/ Entry + gate resume"] -->|"demo juri"| TRIP
  R -->|"host baru"| S1["/setup/1"] --> S2["/setup/2"] --> S3["/setup/3"]
  S3 -.-> MAP["/setup/map · 04b"]
  MAP -.-> S3
  S3 --> S4["/setup/4 Rencana Siap"] --> CON["/connect"] --> PLAN
  R -->|"anggota"| JOIN["/join"] --> TRIP
  S4 --> PLAN["/plan · DRAFT"]
  PLAN -->|"Mulai Packing"| TRIP["/trip · Phase"]
  TRIP --> VIS["/trip/vision"]
  VIS --> TRIP
  TRIP --> FAM["/family"]
  TRIP --> SET["/settings"]
  TRIP --> KID["/kid"]
  TRIP -->|"COMPLETED"| DEB["/debrief"]
  DEB -->|"Pakai pembelajaran"| S3
```

## 1. Screen (route)

| Route | Screen | Artboard | Visual | Akses |
|---|---|---|---|---|
| `/` | Entry: 3 jalur + gate resume | 01 | PENDING | semua |
| `/setup/1` | Identitas & nama keluarga | 02 | PENDING | host |
| `/setup/2` | Roster & kebutuhan khusus | 03 | PENDING | host |
| `/setup/3` | Rute, jadwal, kendaraan | 04 | PENDING | host |
| `/map` | Route & Stops Map Picker (dari setup step 3 atau `/plan`) | — | **BELUM** | host |
| `/setup/4` | Rencana Siap + Flashback/Badge | 05 | PENDING | host |
| `/connect` | Hubungkan keluarga (kode + Mi Band/Telegram) | 06b | **BELUM** (tergabung di 06) | host |
| `/join` | Kode 6 digit + "Siapa kamu?" | 06a | **BELUM** (tergabung di 06) | anggota |
| `/plan` | DRAFT Planner (80% instan, chunked tab, Core-6 gate) | — | **BELUM** | ADULT |
| `/trip` | Halaman inti, 8 fase | 07, 08 | **SEBAGIAN** (2 dari 6 fase) | ADULT penuh · KID read-only |
| `/trip/vision` | Vision Sweep mobil/kamar | 09 | PENDING | ADULT |
| `/family` | Bento Overview + switcher peran | 10 | PENDING | semua |
| `/settings` | Pengaturan & hardware sync | 11 | PENDING | ADULT |
| `/kid` | Misi Anak (tanpa fase, tanpa kamera) | — | **BELUM** | KID/TODDLER |
| `/debrief` | Garmin Trip Debrief | 12 | PENDING | semua |

Brief implementasi per Screen ada di `docs/prompts/pages/` (kontrak bersama:
`docs/prompts/STACK-CONTRACT.md`, data: `docs/MOCK-API.md`). Satu brief per route,
urutan = urutan build.

## 2. Phase (state di `/trip`)

| # | Phase | Layar | Masuk lewat | Keluar lewat | Gate |
|---|---|---|---|---|---|
| 0 | `DRAFT` | `/plan` | `/setup/4` atau resume | tombol `Mulai Packing` | Core-6 must-have terisi |
| 1 | `PRE_DEPARTURE` | `/trip` | dari DRAFT | Kartu Transisi | cek kendaraan `T-30m`, cuaca |
| 2 | `TRANSIT` | `/trip` (HUD stop) | Kartu Transisi | auto ≤300 m / ETA / 1-tap | stop aktif: mini-sweep `T-5m` |
| 3 | `ARRIVAL_OFFLOADING` | `/trip` (kartu offload) | deteksi tiba | Kartu Transisi | `MUST_OFFLOAD` habis + Cabin Clean |
| 4 | `STAY` | `/trip` (mode senyap) | Kartu Transisi | scheduler / ADULT | catat lokasi via suara |
| 5 | `PRE_CHECKOUT` | `/trip` (countdown) | scheduler `T-45m` | Kartu Transisi | `T-45/T-15/T-5` |
| 6 | `FINAL_SWEEP` | `/trip` + `/trip/vision` | Kartu Transisi | Kartu Transisi | HITL selesai, tanpa confidence 0.5–0.79 terbuka |
| 7 | `COMPLETED` | `/debrief` | Kartu Transisi | `Pakai pembelajaran` → `/setup/3` | debrief tersimpan |

Aturan keras: **agen tidak memindah fase diam-diam** — setiap perpindahan lewat Kartu
Transisi 1-tap, kecuali `TRANSIT → ARRIVAL_OFFLOADING` (deteksi otomatis, tetap minta
konfirmasi 1-tap).

## 3. Overlay & state komponen

| Overlay/state | Artboard | Pemicu | Status |
|---|---|---|---|
| Kartu Transisi 1-tap | 16 | semua kartu fase selesai | ADA (state komponen) |
| Tekan & geser kartu | 13 | `SUDAH` / `NANTI` | ADA |
| Pulse TAHAN BICARA | 14 | rekam suara | ADA |
| Level 3 ADHD Alarm | 17 | `T-5m` kritis / vision warning / uji manual | ADA |
| Demo Controls drawer | 18 | Jury Demo Mode | ADA |
| Alert Level 1 (toast) | — | `T-45m`, cuaca ringan | **BELUM** |
| Alert Level 2 (banner) | — | `T-15m`, `T-5m` stop, tiba | **BELUM** |
| Banner Mode Offline + "2 Actions Queued" | 15 | sinyal hilang | PENDING |
| Badge Cold-Start ("Destinasi Baru") | 15 | similarity < 0.72 | PENDING |
| HUD stop + hitung mundur | — | `TRANSIT`/`AT_STOP` | **BELUM** |
| Role switcher sheet | — | tap HUD kanan | **BELUM** |
| Permission priming (mic/kamera/geo) | — | aksi pertama | **BELUM** |
| HITL confirm sheet | — | confidence 0.5–0.79 | **BELUM** (bagian `/trip/vision`) |
| Vision processing / loading | — | setelah foto | **BELUM** |
| Gate resume ("Lanjutkan trip?") | — | `/` saat sesi aktif | **BELUM** |

## 4. Kontrak sesi (backend belum dipilih)

Backend dipilih lewat `docs/prompts/backend-adoption-search.md`; FLOW mengikat
**kemampuan**, bukan implementasi:

```ts
create_trip(input)                     -> { tripId, code }
join_trip({ code, memberId | profile })-> { memberId, token }
resume_session()                       -> { tripId, memberId, phase } | null
whoami()                               -> { memberId, role, ageGroup }
subscribe(tripId, lastEventId?)        -> SSE stream
push_action({ itemId, action, clientActionId }) -> { status }
set_phase({ tripId, to })              -> { phase }   // ADULT saja
```

Aturan: `token` disimpan `httpOnly` (mock: `localStorage` kunci `pb.session`);
`localStorage` selebihnya hanya cache + antrean offline.
Aksi offline membawa `clientActionId` agar server bisa dedupe. `KID` ditolak untuk
`set_phase` dan vision.

## 5. Jalur pemulihan (yang sering dilupakan)

| Kejadian | Perilaku |
|---|---|
| Buka `/` saat trip aktif | Gate resume → `/trip` fase terakhir; opsi `Keluar trip` di `/settings` |
| Kode salah / kedaluwarsa | Tetap di `/join`, error inline + `Minta kode baru ke host` |
| Sesi hilang (cache bersih) | `/` → gate resume → masukkan kode lagi, anggota dipilih dari roster |
| Sinyal hilang | Banner Offline; `SUDAH/NANTI` jalan lokal; voice/vision/cuaca menampilkan toast + fallback tap |
| Anggota `KID` membuka `/trip` | Redirect `/kid`; route ADULT tetap 403 |
| Demo selesai (`COMPLETED`) | `/debrief`; tombol pembelajaran → `/setup/3` terisi roster |
| Refresh di tengah wizard | Draft wizard tersimpan; kembali ke step terakhir, bukan step 1 |

## 6. Non-ideal state per Screen

| Screen | Loading | Error | Kosong |
|---|---|---|---|
| `/` | — | sesi tidak valid → form kode | — |
| `/setup/1–4` | cuaca/geocode saat step 4 | geocode gagal → input manual | roster kosong → tampil 1 kartu "Tambah anggota" |
| `/join` | verifikasi kode | kode salah/kedaluwarsa, offline | — |
| `/plan` | generate draft 80% | AI gagal → draft manual | belum ada item → Core-6 checklist |
| `/trip` | aksi pending (optimistic) | SSE putus → banner + retry | semua kartu fase selesai → Kartu Transisi |
| `/trip/vision` | analisis foto | upload gagal → ulangi foto | tidak ada deteksi → "Aman" + lanjut |
| `/family` | — | — | trip baru → progres 0% |
| `/debrief` | generate ringkasan | gagal simpan → tombol coba lagi | — |

## 7. Yang belum ada (jawaban langsung pertanyaan awal)

Urut prioritas demo 3 menit:

**P0 — memblokir demo:** `/join` (demo 2 HP), gate resume, varian `/trip` untuk
`TRANSIT` + HUD stop, varian `FINAL_SWEEP`, Alert Level 1/2.
**P1 — memperkuat cerita:** `/plan` (DRAFT), `/kid`, `/connect` sebagai layar sendiri,
HUD Role switcher, permission priming, vision loading.
**P2 — setelah demo:** `/map` (04b), HITL sheet terpisah, empty/error state rapi.

Artboard `15 — Micro-State: Offline Mode & Cold-Start` ada di Penpot (24 elemen, id
`efac18a0-c820-80f6-8009-14b288c8372c`) tetapi tidak ada di `layout/` karena export
rusak — bukan karena belum digambar.

## 8. Di luar cakupan

Register/login/password reset, multi-keluarga, pembayaran, layout desktop, i18n lebih
dari `EN/ID`, PWA install flow, dan analytics produk.

## 9. Keputusan yang sudah ditutup (12 Des 2026)

1. `/plan` = route sendiri; `/trip` mengalihkan ke sana bila `phase === DRAFT`; map picker
   jadi route top-level `/map` karena dipakai dari setup step 3 dan dari planner.
2. Artboard 15 = Offline Mode & Cold-Start (bukan alert L1/L2). Alert L1/L2 tetap belum
   punya artboard.
3. `/connect` = layar sendiri; artboard 06 dipecah `06a` (Join) dan `06b` (Connect).
