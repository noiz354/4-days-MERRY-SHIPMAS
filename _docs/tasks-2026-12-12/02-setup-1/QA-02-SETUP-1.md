# QA — 02 Onboarding Step 1 (`/setup/1`)

Tanggal: 2026-12-12 · Brief: `docs/prompts/pages/02-setup-1.md`
Build diverifikasi: produksi `next build` (Next 16.5.1, webpack, SW Serwist aktif) + dev untuk iterasi.
Viewport: `360×740` DPR 2 (Chrome Windows via CDP 9227; fake media device).
Server: mock `http://172.24.20.69:4001`, app `http://172.24.20.69:3917`.

## Ringkasan

| Kategori | Hasil |
|---|---|
| Acceptance Criteria | **9 / 9 PASS** (AC6/AC7 dengan fake mic + mock API; AC8 di build produksi dengan SW) |
| Gate statis | typecheck 0 · deps 0 · lint 0 · build 0 |
| Console (load online) | 0 error |
| Layout F1 (install banner) | **FIXED** — nav 24 px di atas banner |
| MANUAL-TEST-REQUIRED | kualitas mic nyata + `localWhisper` WebGPU di iOS/Safari |

## Perubahan pada sesi ini

| File | Perubahan |
|---|---|
| `components/InstallBanner.tsx` | root banner diberi `data-install-banner` |
| `app/globals.css` | `body:has([data-install-banner]) main { padding-bottom: calc(168px + env(safe-area-inset-bottom)) }` |
| `app/setup/2/page.tsx` | placeholder 33 baris agar AC5/AC8 punya tujuan navigasi; brief 03 menggantikannya |

## Acceptance Criteria

| AC | Verdict | Bukti langsung |
|---|---|---|
| 1. Stepper + default role + console bersih | PASS | Header `1 / 4`; 4 batang; batang 1 `rgb(194, 65, 12)`; `aria-pressed="true"` pada `Dad`; console 0 error (produksi, load online). |
| 2. `Prev` → `/` | PASS | Klik `Prev`, settle → `location.pathname = "/"`, h1 entry ID. |
| 3. Dua field kosong → 2 alert + fokus field 1 | PASS | `[role=alert] = ["Isi nama.","Isi nama."]`; path tetap `/setup/1`; `document.activeElement.id = setup-family-name`; `aria-invalid` di kedua input. |
| 4. 41 karakter → hanya error maksimum + fokus | PASS | Satu alert `Maksimal 40 karakter.`; fokus `setup-family-name`; field 2 tetap `Ayah`. |
| 5. Valid → `/setup/2` + `pb.setup` + restore | PASS | Klik nyata `Next` → `/setup/2`; `pb.setup` berisi `familyName`, `displayName`, `role:"ayah"`, `lastStep:1`; reload `/setup/1` memulihkan nilai + `Ayah` terpilih. |
| 6. PTT → waveform + 1 `POST /api/voice` + draft + toast | PASS | Recording: label `Mendengarkan… lepas untuk isi`, 9 bar 19–24 px, timer `0:04`; tepat 1 `POST /api/voice [200]` (reqid 678, produksi); draft → `Keluarga Pratama`/`Ayah`/`ayah` + members 2, Jakarta→Lembang, `MPV`, snacks `susu/buah/snack_gurih`; toast sukses ID tampil. |
| 7. Mic ditolak → toast, input manual jalan | PASS | `getUserMedia` reject `NotAllowedError` → toast `Izin mikrofon ditolak. Isi manual di bawah.`; input tetap bisa diisi (`Keluarga Manual`); tombol kembali idle. |
| 8. Offline → draft tersimpan + `Next` → `/setup/2` tanpa error | PASS | Build produksi + SW mengontrol. Context terisolasi (storage/cache kosong): isi `Keluarga Dingin`, emulate Offline (`navigator.onLine=false`), klik `Next` → `location.pathname="/setup/2"`, h1 `Who is coming along?`, RSC `GET /setup/2?_rsc=… [200]`, `pb.setup` tersimpan. Satu-satunya console error = request injeksi Kaspersky (`gc.kis.v2.scr.kaspersky-labs.com`, `ERR_INTERNET_DISCONNECTED`), bukan resource aplikasi. |
| 9. `360×740`: no h-scroll, target ≥44, Tab logis, ring 2px, tanpa `transition-all` | PASS | `scrollWidth=360=innerWidth`; 0 kontrol <44 px; Tab: family → display → Ayah → Ibu → Dewasa Lainnya → voice → Prev → Next; `:focus-visible` true, ring `#232325` 2 px + offset 2 px; 0 elemen `transition-property:all`; `prefers-reduced-motion: reduce` → durasi `1e-05s`, bar waveform statis `11px` (2 sampel sama). |

## Screenshot (semua > 64 KB, diperiksa visual)

| File | State |
|---|---|
| `docs/qa-screenshots/02-setup-1/01-ideal-en.png` | ideal EN, Next aktif, nav terlihat |
| `docs/qa-screenshots/02-setup-1/02-ideal-id.png` | ideal ID (`Nama kamu dan keluarga`, `Ayah/Ibu/Dewasa Lainnya`) |
| `docs/qa-screenshots/02-setup-1/03-active-or-loading.png` | recording: waveform 9 bar + timer |
| `docs/qa-screenshots/02-setup-1/04-error-state.png` | dua error inline + ring fokus di field pertama |
| `docs/qa-screenshots/02-setup-1/05-offline-state.png` | banner `Mode Offline — tersimpan di HP ini`, input bisa diisi |
| `docs/qa-screenshots/02-setup-1/06-empty-or-overlay.png` | empty + install banner; nav tetap 24 px di atas banner (F1) |
| `docs/qa-screenshots/02-setup-1/07-mic-denied.png` | toast izin ditolak + input manual terisi |
| `docs/qa-screenshots/02-setup-1/08-focus-ring.png` | ring fokus keyboard 2 px pada field nama keluarga |

## Gate statis

| Perintah | Exit | Waktu |
|---|---|---|
| `npx tsc --noEmit --extendedDiagnostics` | 0 | total 1.78 s (wall 2.11 s) |
| `npm run deps:check` | 0 | 39 modul, 68 dependency, 0 violation |
| `npm run lint` | 0 | 1 warning pre-existing `mock/server.mjs:164 memoriesOf` |
| `npm run build` | 0 | compiled 2.6 s, TypeScript 1.9 s, 8 static pages, `/setup/1` + `/setup/2` static, SW ter-bundle |

## MANUAL-TEST-REQUIRED (bukan AC otomatis)

1. **(a)** Kualitas rekaman mikrofon nyata + transkripsi `localWhisper` (WebGPU/WASM) di iPhone/Safari. **(b)** Otomatis hanya memakai fake media device + mock `POST /api/voice`; WebGPU iOS tidak tersedia headless. **(c)** Buka `http://<ip>:3917/setup/1` di iPhone, tahan tombol suara, ucapkan "Keluarga Pratama, saya Ayah", lepas. **(d)** Draft terisi, toast sukses, waktu inferensi/unduh model tercatat.
2. **(a)** Native install prompt/`beforeinstallprompt` di perangkat nyata. **(b)** Event ini tidak bisa dipicu deterministik headless. **(c)** Buka di Android Chrome, cek banner tidak menutup `Prev`/`Next`. **(d)** Banner tampil dan nav tetap terklik.

## Catatan lingkungan

- `.env.local` (gitignored) berisi `DEV_ORIGIN=172.24.20.69`, `NEXT_PUBLIC_API_BASE=http://172.24.20.69:4001`, `NEXT_PUBLIC_API_MODE=mock`.
- Chrome Windows: CDP 9227 di-bridge `socat` ke `172.24.16.1:9227`; app diuji di port `3917` agar flag secure-origin mic yang sudah ada berlaku.
- Server produksi `npx next start -p 3917` dan mock `:4001` masih berjalan untuk walkthrough.
- `localWhisper` worker belum diimplementasikan (shortcut di `useVoiceFill`): offline menampilkan toast `voiceOffline` dan input manual tetap aktif. Tidak ada AC yang menguji worker.
