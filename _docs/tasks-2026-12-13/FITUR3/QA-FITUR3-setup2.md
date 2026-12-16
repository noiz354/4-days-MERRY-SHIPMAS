# QA FITUR3 — Step 2 Roster `/setup/2` (03-setup-2)

- Target: https://v73169.tail3689cd.ts.net/trippack/setup/2 (prod, isolated context `fitur3-setup2-20261213`, seed pb.setup Step1)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: `docs/qa-screenshots/prod-trippack-setup2-fit3.png` (720x1480); `docs/qa-screenshots/fitur3-setup2-2026-12-13.mp4` (1.14 dtk — potongan hapus member, screencast baru jalan sesaat)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | `2/4`, host terkunci, Add ≥44px | `2 / 4`, kartu `Ayah/Dad/Host (You)`, Add tampil | PASS |
| 2 | Tambah Ibu(ADULT)+Anak(KID)+chip mabuk-darat→pb.setup, reload pulihkan | members=`[{Ibu,ibu,ADULT,[]},{Anak,anak,KID,[]}]` lalu chip Anak→`["mabuk-darat"]` (chip di kartu Anak `aria-pressed=true`); reload: keduanya pulih utuh | PASS* (lihat temuan 1) |
| 3 | Hapus 1 member → kartu hilang, fokus aman, pb.setup update | Hapus Ibu → members=`[Anak]`, `hasIbu=false`, fokus → tombol `Remove Anak` | PASS |
| 4 | 7 tambahan (total 8) → pesan maks 8 + Add disabled | membersCount=7, `addDisabledAt7=true`, teks `Maximum 8 members per trip.` tampil, form tidak terbuka | PASS |
| 5 | Solo Next→/setup/3; Prev→/setup/1 tanpa hapus data | Next (7 member) → `/setup/3` "Route, schedule & vehicle" tanpa error. Solo & Prev tidak diuji terpisah sesi ini | PARTIAL |
| 6 | Voice PTT → POST /api/voice roster Ibu+Anak+toast | Tidak diuji — utang sama FITUR2 AC6 (simulasi sintetis macet) | OPEN D1 |
| 7 | 360px: scrollWidth≤360, chip/hapus ≥44px, Tab ring 2px | scrollWidth=360, chip 44px, hapus 44x44, tidak ada kontrol <44px; **transAll=134** (di daftar 7 member — banyak elemen hasil render ulang; akar sama: CSS global) | FAIL (parsial, transition) |

## Temuan

1. **Chip form vs kartu**: chip yang diklik saat form tambah Anak ternyata menempel ke kartu Ibu (members Ibu dapat `mabuk-darat`, Anak kosong) — sebab: klik chip pertama di DOM jatuh ke kartu yang sudah ada, bukan chip form. Klik chip di kartu Anak setelahnya benar (`Anak:["mabuk-darat"]`). Ini jebakan metode uji (selektor), bukan bukti bug produk — tapi perlu dicatat: tidak ada `aria-label` pembeda antar-chip identik, jadi QA keyboard/manual tetap harus verifikasi visual posisi.
2. **transition:all membengkak mengikuti jumlah kartu** (29 di setup/1 → 134 di setup/2 penuh): satu sumber CSS global, dampak jank makin besar di layar padat (trip/list). Prioritas fix global naik.
3. Form tambah: peran default `Mom`, usia `Adult`, chip `aria-pressed` jalan; combobox usia native `SELECT` (Adult/Kid/Toddler/Senior) — berfungsi.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP start/stop (hapus member) | 0 | finished, mp4 22318 bytes / 1.142s (ffprobe) |
| screenshot 720x1480 | 0 | finished, 78K |

OPEN-QUESTION: D1 = AC6 suara (sama FITUR2). Solo-host Next + Prev tanpa hapus data (AC5 separuh) belum dibuktikan di sesi ini.

```mermaid
flowchart TD
  A["Prod /setup/2 + seed pb.setup"] --> B["AC1 PASS host terkunci 2/4"]
  B --> C["AC2 PASS Ibu+Anak+chip, reload pulih"]
  C --> D["AC3 PASS hapus Ibu fokus ke Remove Anak"]
  D --> E["AC4 PASS 7 tambahan: Maximum 8 + disabled"]
  E --> F["AC5 PARTIAL Next→/setup/3; solo/Prev OPEN"]
  F --> G["AC6 OPEN suara; AC7 FAIL transition:all x134"]
```

Skipped: AC6 suara (fake-media), solo-host & Prev AC5, ring fokus pixel — ditunda, jangan ditandai lulus.
Risk: `transition:all` yang tumbuh bersama jumlah kartu memperparah jank di layar trip nanti; chip tanpa identitas unik menyulitkan QA otomatis (bukan bug user langsung).
