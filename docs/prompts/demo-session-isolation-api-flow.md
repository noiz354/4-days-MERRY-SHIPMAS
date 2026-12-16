# Prompt: Desain & Implementasi API Demo Session Terisolasi per Pengunjung

> Terbitkan prompt ini ke coding agent. Tujuan: mengganti state demo global
> (`trip_demo_active_lembang`) menjadi sesi demo terisolasi per pengunjung,
> tanpa mengubah kontrak trip asli yang sudah benar.

## Konteks (bukti kode saat ini, sudah diaudit 2026-12-16)

- `GET /api/demo/trip` (`app/api/demo/trip/route.ts`) selalu mengembalikan
  `tripId=trip_demo_active_lembang`, `token=demo-ayah-token`, member Ayah —
  `ensureDemoSeed()` insert-only (`onConflictDoNothing`, `lib/server/db/seed.ts`).
  Dua juri yang menekan **Start Jury Demo Mode** berbagi satu baris trip:
  status item, fase, dan learning saling tertimpa/terlihat.
- Yang **sudah benar** dan wajib dipakai ulang, bukan ditulis ulang:
  `createTrip()` (`lib/server/services/trips.ts:112`) membuat UUID + kode
  6 digit unik (cek bentrok) + token per member; `POST /api/trips/join`
  menerbitkan token per anggota di bawah `trip_id` yang sama; PATCH per item
  sudah ada (`lib/server/services/items.ts:41`); sinkronisasi SSE per trip
  sudah jalan (`app/api/trips/[tripId]/events/route.ts`).
- Celah yang belum ada: endpoint clone-per-klik, TTL sesi
  (`sessions.expires_at` ada di schema tapi tidak pernah ditulis), dan reset
  per sesi (saat ini hanya `scripts/demo-reset.mjs` manual untuk satu trip).

## Agent skills yang WAJIB dimuat dan dipakai (pertama-tama muat skill-nya)

Muat skill berikut lewat tool skill sebelum mulai — jangan mengarang isinya.
Sudah terinstall di `~/.agents/skills/`; bila salah satu tidak ada, install
dengan perintah di tabel lalu lanjut.

| # | Skill (ID) | Peran di task ini | Perintah wajib di dalam prompt ini |
|---|---|---|---|
| 1 | `api-and-interface-design` | Mendesain kontrak endpoint demo baru (sumber: `addyosmani/agent-skills`, 93.8K installs di skills.sh; sudah terinstall lokal) | Gunakan untuk menetapkan: nama route, method, request/response schema, error code, dan batas modul (route tipis → service). Semua keputusan kontrak ditulis sebagai tabel sebelum coding. |
| 2 | `api-design-and-evolution` | Evolusi API tanpa breaking change demo lama | Gunakan untuk menjaga kompatibilitas: `GET /api/demo/trip` lama tetap berfungsi selama masa transisi (deprecated, bukan dihapus), tentukan versi/deprecation path-nya eksplisit. |
| 3 | `domain-modeling` | Mempertajam model domain sesi demo | Gunakan untuk membedakan istilah secara eksplisit di `GLOSSARY.md`: **Template Demo** vs **Sesi Demo** vs **Trip Asli**; catat keputusan sebagai ADR baru di `docs/adr/` bila ada trade-off (clone vs seed-ulang). |
| 4 | `codebase-design` | Menempatkan seam clone di service layer | Gunakan kosakatanya (deep module, seam, leverage): logika clone-template harus satu fungsi service yang bisa dipanggil route tanpa bocor ke Drizzle mentah di route. |
| 5 | `typescript-patterns` | Tipe kontrak di `lib/api.ts` + `lib/session.ts` | Gunakan untuk mengetik request/response endpoint baru dan perubahan `saveSession()` — tanpa `any` baru, dan token sesi demo baru harus bertipe sama dengan sesi trip asli. |
| 6 | `nextjs-app-router-patterns` | Route handler Next.js 16 App Router di repo ini | **Baca dulu** `node_modules/next/dist/docs/` yang relevan dengan route handlers sebelum menulis route — repo ini memakai Next.js dengan breaking changes; jangan pakai pola dari ingatan. |
| 7 | `browser-testing-with-devtools` | Verifikasi runtime dua sesi terisolasi (MCP chrome-devtools) | Gunakan untuk skenario bukti di §Verifikasi: dua `new_page` dengan `isolatedContext` berbeda menekan demo bergantian dan membuktikan tidak saling menimpa. |
| 8 | `verification-methodology` | Kriteria lulus per AC | Gunakan untuk setiap AC: nilai eksak (UUID berbeda, kode berbeda, token berbeda), bukan "terlihat berfungsi". |

Batas scope skill: jangan memuat skill desain UI/visual untuk task ini —
yang diminta adalah desain API + app flow sesi, bukan tampilan.

## Tugas

### 1. Desain kontrak API demo baru (skill 1, 2, 3)

Tulis dulu tabel kontrak ini di awal pekerjaan, lalu implementasikan persis:

| Endpoint | Method | Perilaku | Response inti |
|---|---|---|---|
| `/api/demo/start` | `POST` | Clone template demo (Keluarga Pratama) menjadi trip baru: `tripId` UUID unik prefix `trip_`, kode 6 digit unik (cek bentrok di DB seperti `createTrip`), member Ayah + token sesi baru, `expiresAt` = sekarang + TTL (default 24 jam, via env) | `{ tripId, code, token, member, expiresAt }` |
| `/api/demo/reset` | `POST` | Hapus sesi demo milik pemanggil (hanya trip bertanda demo, ditentukan dari token sesi) lalu buat sesi baru dari template | sama seperti `start` |
| `/api/demo/trip` | `GET` (lama) | Deprecated: tetap berfungsi mengembalikan sesi demo — perilaku lama dipertahankan sampai klien pindah, dan ditandai di kode sebagai deprecated | seperti sekarang |

Aturan keras:

- **Antar-keluarga terisolasi 100%.** Setiap `POST /api/demo/start` wajib
  menghasilkan `tripId`, kode, dan token yang berbeda dari semua sesi demo
  lain yang masih hidup. Jangan pernah mengembalikan `trip_demo_active_lembang`
  dari endpoint baru.
- **Dalam satu keluarga berbagi.** Anggota kedua masuk lewat
  `POST /api/trips/join` dengan kode sesi demo itu dan menerima
  `member_id`/token sendiri di bawah `tripId` yang sama (perilaku `joinTrip`
  sekarang — jangan diubah).
- **Mutasi tetap per item/per anggota.** Jangan ada endpoint yang menerima
  seluruh JSON trip untuk ditimpa; pakai PATCH item yang sudah ada.
- **TTL ditegakkan.** `auth` menolak sesi demo yang `expiresAt`-nya lewat;
  data sesi kedaluwarsa dibersihkan oleh job/cleanup yang sudah ada polanya
  di repo (jangan buat scheduler baru bila sudah ada pola cleanup).
- Tandai template dengan jelas (mis. kolom/kunci `isDemoTemplate` atau
  konstanta eksplisit) agar sesi demo hasil clone bisa dibedakan dari trip
  asli — `scripts/demo-reset.mjs` boleh tetap ada untuk template, tapi reset
  pengguna akhir harus lewat `/api/demo/reset`.

### 2. App flow klien (skill 5, 6)

- Klik **Start Jury Demo Mode** → `POST /api/demo/start` →
  `saveSession({ tripId, code, token })` (perluas `lib/api.ts` +
  `lib/session.ts` tanpa mengubah bentuk sesi trip asli) →
  redirect ke `/setup/1` (pre-filled), **bukan** langsung `/debrief`.
- Tombol reset demo di UI memanggil `POST /api/demo/reset` dan kembali ke
  `/setup/1` dengan sesi baru — presenter bisa mengulang demo tanpa
  terjebak halaman `/debrief` sesi sebelumnya.
- `Checking your last trip…` hanya membaca sesi milik browser itu sendiri
  (dari `localStorage`/`sessionStorage` sesi yang disimpan klien) — jangan
  tambahkan pembacaan state global baru.
- Sinkronisasi tak berubah: SSE per `tripId` (`member.joined`, `item.updated`,
  …) — perubahan dari tab `/join` harus terlihat di tab utama tanpa refresh.

### 3. Model domain & dokumentasi (skill 3, 4)

- Tambahkan istilah Template Demo / Sesi Demo ke `GLOSSARY.md`; tulis ADR
  singkat di `docs/adr/` untuk keputusan clone-per-klik + TTL.
- Logika clone tinggal di satu fungsi service (mis.
  `lib/server/services/demo.ts`), route hanya memetakan HTTP → service.
  `ensureDemoSeed()` tidak dihapus: ia menjadi sumber template-nya.

## Acceptance Criteria (skill 8 — semua harus nilai eksak, bukan kesan)

1. Dua `POST /api/demo/start` berurutan menghasilkan dua `tripId` berbeda,
   dua kode 6 digit berbeda, dua token berbeda (buktikan dengan output,
   bukan narasi).
2. Mengubah item di sesi A (PATCH status PACKED) **tidak** mengubah item
   dengan nama sama di sesi B — verifikasi baca-balik kedua trip dari DB/API.
3. `POST /api/trips/join` dengan kode sesi A menempatkan member baru di
   bawah `tripId` A dan menerbitkan token; member itu tidak muncul di sesi B.
4. Sesi demo yang `expiresAt`-nya sudah lewat ditolak `auth` (401), dan
   `POST /api/demo/reset` dengan token sesi itu membuat sesi baru yang valid.
5. `GET /api/demo/trip` lama tetap membalas 200 selama masa transisi.
6. Alur klik demo dari landing berakhir di `/setup/1`, bukan `/debrief`.

## Verifikasi runtime (skill 7, MCP chrome-devtools)

- Dua `new_page` dengan `isolatedContext` berbeda (`"juri-a"`, `"juri-b"`)
  pada origin yang sama: keduanya menekan **Start Jury Demo Mode**;
  `evaluate_script` membaca `tripId`/kode dari session storage masing-masing
  page — harus berbeda; ubah item di page A → `wait_for`/snapshot di page B
  harus tetap sama seperti semula.
- `list_console_messages` types `error`/`warn` kosong di kedua page.
- Sertakan artefak: output `start`×2 (UUID/kode/token ter-mask sebagian),
  dan screenshot alur landing → `/setup/1` dari satu page.

## Larangan

- Jangan menghapus `trip_demo_active_lembang` dari DB/template — ia tetap
  menjadi sumber clone dan dipakai `scripts/demo-reset.mjs`.
- Jangan mengubah kontrak sesi trip asli (`createTrip`/`joinTrip`/PATCH item)
  — task ini hanya menambah jalur demo di atasnya.
- Jangan kembalikan token statis apa pun dari endpoint baru.
- Jangan staging massal: `git add <path>` eksplisit per berkas (worktree
  bisa dibagi sesi agent lain).

## Bukti serah

Laporan akhir wajib berisi: tabel kontrak final, dua output `start` dengan
UUID/kode berbeda, hasil AC 1–6 per baris (lulus/gagal + nilai), dan
artefak verifikasi chrome-devtools di atas. Tanpa nilai eksak, anggap belum selesai.
