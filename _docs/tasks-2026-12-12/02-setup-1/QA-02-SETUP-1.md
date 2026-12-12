# QA — 02 Setup Step 1 (`/setup/1`)

Tanggal: 2026-12-12
Brief: `docs/prompts/pages/02-setup-1.md`
Build: Next 16.5.1 (webpack) · viewport 360×740 · EN + ID
Target: `http://172.24.20.69:3917/setup/1` (WSL dev) + mock `http://172.24.20.69:4001`
Metode: Chrome CDP 9227 (Windows) + fake media device, evaluasi DOM langsung, axe-core 4.x, bukan hanya unit test.

## Ringkasan verdict

| Kategori | Hasil |
|---|---|
| Acceptance Criteria | 8 PASS · 1 BLOCKED (`AC8` navigasi offline) |
| Gate statis | typecheck 0 · deps:check 0 · lint 0 · build 0 |
| axe-core (WCAG 2.0/2.1/2.2 A+AA) | 0 violations |
| Console error aplikasi | 0 (hanya info React/HMR; 404 `/setup/2` berasal dari route yang belum ada) |
| Temuan baru | 1 layout/a11y (install banner menutup `Prev`/`Next`) |

## Acceptance Criteria

| AC | Status | Bukti |
|---|---|---|
| 1. Stepper + default role + console bersih | PASS | Header `1 / 4`, 4 batang, batang 1 `rgb(194, 65, 12)`, tombol `Dad` `aria-pressed="true"`; console 0 error (2 info + 1 log). |
| 2. `Prev` → `/` | PASS | Klik `Prev`; `location.pathname` = `/`. |
| 3. Dua field kosong → 2 alert + fokus field 1 | PASS | `[role=alert]` = `["Enter a name.","Enter a name."]`; URL tetap `/setup/1`; `document.activeElement.id = setup-family-name`. |
| 4. 41 karakter → hanya error maksimum + fokus | PASS | Satu alert `Use 40 characters or fewer.`; fokus `setup-family-name`; nilai field 2 tetap valid. |
| 5. Valid → `/setup/2` + `pb.setup` + restore | PASS | Klik nyata (setelah banner ditutup) → `/setup/2`; `pb.setup` = `{familyName:"Keluarga Pratama",displayName:"Ayah",role:"ayah",lastStep:1}`; reload memulihkan kedua field + `Dad` terpilih. |
| 6. PTT → waveform + **1** `POST /api/voice` + isi draft + toast | PASS | Fake media device: label `Listening… release to fill 0:01`, 9 bar (tinggi 14–22px saat bicara, 6px saat senyap), tepat 1 request `POST http://172.24.20.69:4001/api/voice [200]`; field `Keluarga Pratama`/`Ayah`/`Dad`; members 2 (Ibu ADULT, Anak KID `mabuk-darat`), Jakarta→Lembang, `MPV`, snacks `["susu","buah","snack_gurih"]`; toast `Voice filled your trip details. Change anything you like.`; state `Filling…` menampilkan `disabled=true` + `aria-busy`. Keyboard `Space` juga menghasilkan 1 POST + fill. |
| 7. Izin mic ditolak → toast, input manual tetap jalan | PASS | `getUserMedia` reject `NotAllowedError` → toast `Microphone blocked. You can type your details below.`; tombol kembali idle; isi manual + `Next` → `/setup/2`. |
| 8. Offline: draft tersimpan + `Next` → `/setup/2` | BLOCKED (sebagian PASS) | `Offline — saved on this phone` tampil, `navigator.onLine=false`, isian manual tersimpan (`pb.setup.familyName="Keluarga Offline"`) dan pulih setelah reload. Navigasi ke `/setup/2` tidak dapat diuji: route `/setup/2` masih 404 (brief 03) dan service worker dev OFF, sehingga RSC fetch offline gagal. |
| 9. 360×740 tanpa h-scroll, target ≥44, Tab logis, ring 2px, tanpa `transition-all` | PASS | `scrollWidth=360`; 0 kontrol <44px; urutan Tab: family → display → Dad → Mom → Other adult → voice → Prev → Next; ring `box-shadow` 2px (`rgb(35,35,37)`); 0 elemen dengan `transition-property: all` + durasi > 0; `prefers-reduced-motion: reduce` → durasi transisi `0.01ms` dan waveform statis. |

## Temuan

### F1 — Install banner menutup baris `Prev`/`Next` (MEDIUM, WCAG 2.4.11)

`components/InstallBanner.tsx` fixed `bottom-4` setinggi ~104px. Pada 360×740 ia menutupi seluruh baris navigasi (`y≈620–724`), sehingga `Next` tidak terlihat/terklik sampai banner ditutup lewat `Dismiss`. `StepShell` hanya memberi `pb-24px` sesuai brief. Ini komponen global di luar file brief, jadi tidak diubah; rekomendasi: beri ruang bawah kondisional saat `beforeinstallprompt` tampil, atau pindahkan banner di atas nav.
Bukti: `/tmp/opencode/setup1-ideal.png`, `/tmp/opencode/setup1-recording.png`.
Dampak uji: klik `Next` pada AC5 harus lewat klik nyata setelah `Dismiss`; test berbasis JS yang menembus overlay tidak dihitung sebagai bukti klik.

### F2 — `/setup/2` belum ada (BLOCKED dependency)

`GET /setup/2` = 404 (console error hanya dari ini). Semua AC yang berhenti di URL `/setup/2` tetap lulus karena URL berubah, tetapi isi halaman tujuan tidak dapat dinilai. AC8 offline menunggu brief 03 + service worker.

## Audit a11y & UI

- axe-core pada `/setup/1` (state ideal): 0 violations untuk `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`.
- Semua input punya `<label for>`; error `role="alert"` + `aria-describedby` + `aria-invalid`; fokus pindah ke field salah pertama.
- Grup peran `role="group"` berlabel, tombol `aria-pressed`; target 56px.
- Teks input 16px (mencegah zoom iOS); kontras teks/latar lolos axe.
- `prefers-reduced-motion` mematikan animasi waveform/transisi (0.01ms); tidak ada `transition-all` aktif.
- Copy EN/ID diverifikasi: `Nama kamu dan keluarga`, `Nama keluarga`, `Nama kamu`, `Ayah/Ibu/Dewasa Lainnya`; `html lang="id"` saat `pb.lang=id`.
- Tidak ada h-scroll; safe-area bawah terpasang.

## Perintah & hasil

| Perintah | Exit | Catatan |
|---|---|---|
| `npm run typecheck` | 0 | `tsc --noEmit` |
| `npm run deps:check` | 0 | 38 modul, 68 dependency, no violations |
| `npm run lint` | 0 | 1 warning pre-existing `mock/server.mjs:164 memoriesOf` unused |
| `npm run build` | 0 | compiled 23.3s, TypeScript 2.0s, 7 static pages, `/setup/1` static |
| axe-core di halaman | 0 violations | via CDP `axe.run()` |

## MANUAL-TEST-REQUIRED

1. **Kualitas mic nyata + localWhisper (iOS/Safari, WebGPU/WASM)** — otomatis hanya memakai fake media device. Langkah: buka `/setup/1` di iPhone, tahan `Hold to fill by voice`, ucapkan "Keluarga Pratama, saya Ayah", lepas; cek transcript/draft terisi dan waktu inferensi.
2. **Navigasi offline AC8** — setelah brief 03 ada: buka `/setup/1` online, DevTools → Offline, isi manual, klik `Next`; harapkan `/setup/2` tampil dari cache SW tanpa error.
3. **Install banner di perangkat nyata** — buka 360×740, cek apakah banner menutupi nav; jika ya, tutup dan catat perilaku.

## Lampiran — perbaikan Chrome CDP di Windows

Mic diblokir karena `http://172.24.20.69:3917` bukan secure context. Tambahkan flag saat launch:

```powershell
"--unsafely-treat-insecure-origin-as-secure=http://172.24.20.69:3917"
```

Matikan semua `chrome.exe` dulu, lalu jalankan ulang dengan `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream`. Jika masih `Block`, reset site permission di `chrome://settings/content/siteDetails?site=http%3A%2F%2F172.24.20.69%3A3917` atau hapus `C:\chrome-cdp`.

## Catatan lingkungan

Dev server dijalankan sementara dengan `NEXT_PUBLIC_API_BASE=http://172.24.20.69:4001` karena Chrome Windows tidak bisa menjangkau `localhost:4001` milik WSL. Nilai ini tidak di-commit; default kode tetap `http://localhost:4001`.
