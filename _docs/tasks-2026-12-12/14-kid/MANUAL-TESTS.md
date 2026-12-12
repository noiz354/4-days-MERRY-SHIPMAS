# Manual Tests — Brief 14 (`/kid`)

Pending human verification that cannot run headless (physical touchscreen
gesture + haptic motor). Everything else in brief 14 is automated PASS
(see PR #?? body / QA evidence in `docs/qa-screenshots/14-kid/`).

Prasyarat: `npm run mock` (`:4001`), lalu dari worktree `task14`:
`npx next dev --webpack -p 3957 -H 0.0.0.0`. Join trip sebagai `KID`
lewat `/join`, buka di HP fisik atau emulator sentuh 360×740.

| # | Kriteria | Alasan manual | Langkah | Hasil diharapkan |
|---|---|---|---|---|
| 1 | Swipe jari kanan pada kartu misi kid (≥96px) memicu `DONE!` | Butuh gestur sentuh fisik; otomasi hanya memverifikasi tombol tap + POST | 1. Buka `/kid` di HP. 2. Geser kartu ke kanan sampai lepas. 3. Ulangi geser ke kiri. | Kanan → kartu berganti, bintang naik, toast pujian. Kiri → kartu pindah ke belakang (persisten setelah reload). |
| 2 | Getar haptic `[30]` (DONE!) dan `[15,40,15]` (LATER) | Motor vibrasi HP fisik; headless Chrome tidak bergetar | 1. Pegang HP. 2. Tap `DONE!`. 3. Tap `LATER` pada kartu berikutnya. | Getar pendek sekali untuk DONE!, pola tiga kali untuk LATER. |
| 3 | Sinkronisasi SSE 2 HP: tab orang tua ter-update <1 detik | Dua perangkat fisik; bukti otomasi = event `item.updated` ter-stream <1s setelah POST (curl SSE) | 1. HP anak di `/kid`, HP orang tua di `/trip` atau `/family` (trip yang sama). 2. Anak tap `DONE!`. | Layar orang tua berubah tanpa refresh dalam <1 detik. |
| 4 | TODDLER: tap `SUDAH!` berulang tidak mengirim apa pun | Screenshot + DOM sudah membuktikan `disabled` & absennya `NANTI`; sentuhan jari nyata | 1. Gabung sebagai `TODDLER`, buka `/kid`. 2. Tap area `SUDAH!` 3×. | Tombol tetap abu-abu/disabled, note "Minta Ayah atau Ibu, ya." tampil, tidak ada perubahan apa pun. |

Catatan: nomor 3 `/family` saat ini masih placeholder brief 12 — gunakan
`/trip` untuk verifikasi SSE dua perangkat sampai brief 12 selesai.
