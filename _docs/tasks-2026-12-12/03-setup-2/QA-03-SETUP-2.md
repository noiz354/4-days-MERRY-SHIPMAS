# QA — 03 Onboarding Step 2 (`/setup/2`)

Tanggal: 2026-12-12 · Brief: `docs/prompts/pages/03-setup-2.md`
Build: produksi `next build` (Next 16.5.1, webpack, SW Serwist) — cold build setelah `rm -rf .next`.
Viewport: `360×740` DPR 2 (Chrome Windows via CDP 9227, fake media device).
Server: mock `http://172.24.20.69:4001`, app `http://172.24.20.69:3917` (juga `http://localhost:3000`).

## Gate statis

| Perintah | Exit | Bukti |
|---|---|---|
| `npx tsc --noEmit --extendedDiagnostics` | 0 | Total 1.66 s, 959 files, 13 212 types |
| `npm run deps:check` | 0 | 44 modules, 89 dependencies, 0 violation |
| `npm run lint` | 0 | 1 warning pre-existing `mock/server.mjs:164` |
| `npm run build` | 0 | cold compile 24.5 s, TS 2.1 s, 9 halaman statis |
| `npm run barrels:check` | 0 | — |

## Acceptance Criteria

| AC | Verdict | Bukti langsung |
|---|---|---|
| 1. Stepper `2 / 4`, host terkunci, add ≥44 px | PASS | `2 / 4`; batang 1–2 `rgb(194, 65, 12)`; `<li>` host tanpa `<button>`; add `56×312`, `border-style: dashed` |
| 2. Tambah `Ibu`+`Anak`+`mabuk-darat`, reload | PASS | `pb.setup.members = [{Ibu,ibu,ADULT,[]},{Anak,anak,KID,["mabuk-darat"]}]`; reload memulihkan 2 kartu (EN dan ID) |
| 3. Hapus + fokus aman | PASS | klik `remove-member-0` → members `["Anak"]`; `activeElement.id = remove-member-0`, `44×44`, ring `2px rgb(35,35,37)` |
| 4. Cap 8 (7 tambahan) | PASS | 7 member → `add.disabled=true`, status `Maksimal 8 anggota per perjalanan.` warna `rgb(180,83,9)`; klik tidak membuka form |
| 5. Solo host Next/Prev | PASS | `Next` → `/setup/3` (`3 / 4`, h1 `Where are you going?`); `Prev` → `/setup/1`, `familyName`/`displayName` utuh |
| 6. PTT mock | PASS | pointerdown/up → `POST /api/voice [200]` (reqid 247); roster `Ibu` ADULT + `Anak` KID `mabuk-darat`; toast `Voice filled your trip details…` |
| 7. `360×740`, 44 px, keyboard | PASS | `scrollWidth=360=innerWidth`; 0 kontrol <44; Tab: hapus → 4 chip → hapus berikutnya; ring `2px #232325`; `prefers-reduced-motion` → `1e-05s`; 0 elemen `transition-property:all` aktif |
| State Offline (brief §2) | PASS | `navigator.onLine=false` + banner `Offline — saved on this phone` (`rgb(35,35,37)`); tambah `Nenek` tersimpan lokal; banner hilang saat online |
| Console | PASS | 0 error pada load final |

Catatan emulasi offline: CDP `networkConditions: Offline` hilang saat `navigate_page`, jadi
emulasi diterapkan setelah halaman termuat; `navigator.onLine === false` diverifikasi lebih dulu.

## Screenshot (semua > 5 KB, diperiksa visual)

| File | State |
|---|---|
| `docs/qa-screenshots/03-setup-2/01-ideal-en.png` | ideal EN, host + Ibu + Anak (`Motion sickness` aktif), add + voice + nav |
| `docs/qa-screenshots/03-setup-2/02-ideal-id.png` | ideal ID (`Siapa saja yang ikut?`, `Mabuk darat`, `Tambah anggota keluarga`) |
| `docs/qa-screenshots/03-setup-2/03-active-voice-or-add.png` | form tambah terbuka: Name fokus, Role `Mom` terpilih, Age group |
| `docs/qa-screenshots/03-setup-2/04-error-or-max-cap.png` | cap 8: tombol add disabled + notice batas maksimal |
| `docs/qa-screenshots/03-setup-2/05-offline-state.png` | banner offline + chip `Mabuk darat`/`Alergi` aktif setelah edit lokal |
| `docs/qa-screenshots/03-setup-2/06-empty-solo-host.png` | empty: host terkunci + kartu ajakan, `Next` aktif |

## MANUAL-TEST-REQUIRED

1. **(a)** Akurasi ekstraksi suara Indonesia campuran via mikrofon fisik + `localWhisper`.
   **(b)** Otomatis hanya memakai fake media device + mock `POST /api/voice`.
   **(c)** Buka `http://<ip>:3917/setup/2` di HP, tahan tombol suara, ucapkan "Keluarga Pratama, saya Ayah, berangkat ke Lembang bersama Ibu dan anak 6 tahun naik MPV". **(d)** Roster `Ibu` + `Anak` (`mabuk-darat`) terisi dan toast sukses muncul.

## Catatan

- `lib/setup-draft.ts`: helper roster + cap 7 (voice payload di-slice agar tidak melewati 8 total).
- Self-check helper: `node --experimental-strip-types` + assert (validasi nama, default age group, toggle, cap, remove).
- Gotcha build: `next build` webpack bisa memakai cache kandidat Tailwind lama saat file komponen baru
  ditambahkan — utilitas baru hilang dari CSS. Verifikasi dengan `rm -rf .next` + rebuild.
