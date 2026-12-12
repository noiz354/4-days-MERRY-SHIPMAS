# Prompt: Subagent Pemetaan UI Component & Micro-Interaction

Tempel blok **KONTRAK** ke setiap subagent, lalu tambahkan **TUGAS GRUP** miliknya
(A–F, berjalan paralel). Setelah semua selesai, jalankan **Subagent G** sebagai
verifikator yang menilai ulang dan memberi skor. Semua subagent read-only; hanya
menulis satu file output.

---

## KONTRAK (sama untuk semua subagent)

Kamu adalah pemeta UI, bukan pembangun. Tugasmu: untuk setiap kebutuhan UI dari
desain di `layout/`, temukan implementasi yang **sudah ada** di `adopt/` dan
tentukan apakah bisa dipakai **as-is**.

**Sumber kebenaran:** kode aktual di `adopt/<repo>/`. `README.md`, `*.md`, dan situs
demo **bukan bukti** — hanya boleh dipakai untuk menemukan nama file, lalu wajib
diverifikasi di kode.

**Arti "as-is" (dibuat ketat, jangan dilonggarkan):**
- `AS-IS` = file/komponen bisa dipakai tanpa mengubah satu baris logika; satu-satunya
  perubahan yang diizinkan adalah path import (`@/components/...`) dan instalasi
  dependency yang sudah dideklarasikan komponen itu.
- `AS-IS + CLI` = diambil lewat registry (`npx shadcn add ...`), bukan copy file.
- `ADAPT-LIGHT` = hanya props/config/tema yang berubah, bukan isi file.
- `ADAPT` = perlu edit kode (sebutkan fungsi/baris yang harus diubah).
- `SEARCH_ONLINE` = **tidak ada** di seluruh `adopt/`. Hanya boleh ditulis setelah
  kamu menjalankan minimal 3 query `rg` berbeda ke seluruh `adopt/`, menuliskan
  query itu di output, dan semuanya nihil. Sertakan string pencarian yang harus
  dipakai online.

**Bukti wajib:** setiap klaim teknis menyertakan `adopt/<repo>/<path>#L<start>-L<end>`
dan nama simbol persis. Tanpa sitasi → hapus klaimnya. Jangan mengisi celah dari
ingatan umum; tulis `TIDAK DITEMUKAN DI KODE`.

**Versi wajib dicek, bukan diasumsikan.** Untuk setiap repo yang kamu usulkan,
catat dari `package.json`: `next`, `react`, `tailwindcss`, `motion`/
`framer-motion`, dan status Tailwind 3 vs 4. Proyek target: **Next 16, React 19.3,
Tailwind 4**. Tandai kalau repo sumber masih Tailwind 3 atau memakai major Motion
berbeda (mis. `motion 13` vs `12`).

**Lisensi wajib dicek.** Empat repo di `adopt/` tidak punya file LICENSE
(`David-Pjs-Aide`, `PankajKumardev-ai-voice-agent`, `Crowdsense`,
`vercel-ai-sdk-rag-starter`). Kode dari repo itu **tidak boleh** diusulkan sebagai
AS-IS; maksimal "tulis ulang idenya".

**Output:** satu file `docs/ui-component-map/<grup>.md`, ditulis inkremental per
layar (header dulu, lalu append). Format per kebutuhan:

```
### <Nama layar> — <kebutuhan>
| | |
|---|---|
| Verdict | AS-IS / AS-IS + CLI / ADAPT-LIGHT / ADAPT / SEARCH_ONLINE |
| Sumber | adopt/<repo>/<path>#L..-L.. (`<Symbol>`) |
| Alternatif | adopt/... (verdict, alasan) |
| Dependency | paket yang dibutuhkan komponen ini |
| Versi | next / react / tailwind / motion di repo sumber |
| Lisensi | SPDX + path file |
| Catatan integrasi | apa yang harus dilakukan agar jalan di Next 16 + TW4 |
```

**Micro-interaction** dipetakan terpisah dari komponen, dengan kolom tambahan:
trigger, durasi/easing (kalau ada nilainya di kode), reduced-motion handling, dan
haptic (`navigator.vibrate`) bila ada.

**Larangan:** mengubah isi `adopt/`; menyalin README ke output; menulis verdict
`AS-IS` untuk komponen yang butuh edit; mengarang nama simbol.

**Cek akhir sebelum selesai:**
1. Semua sitasi divalidasi: file ada, `Lend` ≤ jumlah baris file.
2. `rg -n 'AS-IS' <file>` — pastikan tiap baris AS-IS punya path+baris.
3. Tidak ada kata `sepertinya|mungkin|biasanya|presumably`.

---

## Daftar kebutuhan UI (seed dari `layout/`)

17 layar PNG di `layout/` + `layout/00 — Design System & Micro-Interaction Spec.svg`
(total 18 file, tidak ada nomor 15).
Gunakan ini sebagai daftar minimum; tambah bila desainnya menuntut:

| # | Layar | Kebutuhan komponen utama |
|---|---|---|
| 01 | Entry Screen | 3 CTA besar, toggle EN/ID, kartu pilihan |
| 02 | Onboarding Step 1 | input teks, segmented control peran, progress step |
| 03 | Step 2 Roster | list dinamis (tambah/hapus anggota), chip kebutuhan khusus |
| 04 | Step 3 Route | date/time picker, field rute, select kendaraan |
| 05 | Step 4 Plan Ready | kartu ringkasan, badge Flashback, kartu cuaca |
| 06 | Join Family | input kode, kartu konfirmasi identitas |
| 07 | Focus Card Pre-Checkout | kartu fokus tunggal, tombol SUDAH/NANTI besar |
| 08 | Focus Card Offloading | kartu perishable, badge zona, lokasi mobil |
| 09 | AI Vision Sweep | upload/jepret, overlay bounding box, guardrail HITL |
| 10 | Bento Overview | grid bento, progress ring/bar, kartu peran |
| 11 | Settings & Hardware | list toggle, status koneksi, tombol pairing |
| 12 | Trip Debrief | peta, metrik, skor, badge, timeline |
| 13 | Micro: Tactile Press & Swipe | press feedback, swipe-to-dismiss, haptic |
| 14 | Micro: Voice PTT Pulse | gelombang audio, level meter, status mic |
| 16 | Micro: Phase Complete | transisi 1-tap antar fase, sheet |
| 17 | Overlay: L3 ADHD Alarm | fullscreen takeover, pulsing, dismiss gate |
| 18 | Overlay: Demo Controls | drawer, daftar pintasan, tombol trigger |

---

## TUGAS GRUP (pilih satu per subagent)

### Grup A — Primitives, form, wizard
Repo utama: `shadcn-ui-ui`, `irsyadadl-intentui`, `untitleduico-react`,
`keenthemes-reui`, `shadcnblocks-kibo`.
Fokus: tombol, input, select/combobox, segmented control, checkbox/switch, dialog,
sheet/drawer, alert-dialog, toast, tabs, progress, calendar/date picker.
Khusus: cari komponen yang **sudah Tailwind 4** (catat repo `shadcn-ui-ui` masih
Tailwind 3.4.18). Layar 02–06, 11, 18.
Output: `docs/ui-component-map/A-primitives.md`

### Grup B — Motion & micro-interaction
Repo utama: `codse-animata`, `imskyleen-animate-ui`, `scrolltide-components-skill`,
`emilkowalski-sonner`, `scrolltide-shaders-skill`.
Fokus: enter/exit kartu, press/spring, swipe-to-dismiss, shared layout transition,
skeleton, toast, reduced-motion, haptic.
Khusus: catat konflik `motion` major antar repo; cek apakah komponen memakai
`AnimatePresence` (motion 12) yang tidak kompatibel dengan motion 13.
Layar 13, 16, 17, 18 dan transisi kartu 07/08.
Output: `docs/ui-component-map/B-motion.md`

### Grup C — Audio, voice, waveform
Repo utama: `audiocn-ui`, `lobehub-lobe-tts`, `PankajKumardev-ai-voice-agent`
(tanpa lisensi — hanya boleh dijelaskan, bukan diusulkan AS-IS).
Fokus: `use-microphone`, `live-waveform`, `level-meter`, `use-reduced-motion`,
MediaRecorder, pemutar TTS, indikator dB.
Khusus: telusuri import internal `live-waveform.tsx` dan sebutkan file pendukung
yang wajib ikut; tentukan apakah bisa dipasang lewat registry.
Layar 14, plus pemutaran balasan TTS.
Output: `docs/ui-component-map/C-audio.md`

### Grup D — Overlay, navigasi, emoji/ikon
Repo utama: `shadcnblocks-kibo` (`deck`, `dialog-stack`, `kanban`, `calendar`),
`lobehub-fluent-emoji`, `microsoft-fluentui-emoji`, `pmndrs-xr`,
`google-xrblocks`.
Fokus: bottom sheet/deck, stacked dialog, drawer, ikon emoji 3D, dan (hanya jika
dipakai) komponen WebXR.
Khusus: konfirmasi bahwa emoji dirender sebagai `<img>` WebP pr Render, bukan 3D
runtime; catat URL CDN default.
Layar 07, 12, 17, 18.
Output: `docs/ui-component-map/D-overlay.md`

### Grup E — Data display, debrief, peta
Repo utama: `codse-animata` (`graphs`, `bento-grid`), `keenthemes-reui`,
`shadcnblocks-kibo` (`gantt`, `table`), `untitleduico-react`.
Fokus: chart/ring progress, bento grid, tabel item, timeline, badge skor, kalender.
Khusus: cari apakah peta Leaflet/OSM ada di repo mana pun; kalau tidak →
`SEARCH_ONLINE` dengan string yang tepat.
Layar 10, 12.
Output: `docs/ui-component-map/E-data.md`

### Grup F — PWA, platform, notifikasi
Repo utama: `smarts-uz-js-next-pwa-serwist`, `bentwnghk-speakAI`,
`jorisre-react-screen-wake-lock`, `david-randoll-push-notification-nextjs`,
`web-push-libs-web-push`, `binwiederhier-ntfy`.
Fokus: service worker/Serwist, install prompt, wake lock, permission prompt,
push notification, offline queue/banner.
Khusus: bedakan yang benar-benar UI (banner, prompt, badge) dari yang hanya API.
Layar 11 dan state offline.
Output: `docs/ui-component-map/F-platform.md`

---

## Konsolidasi (dijalankan setelah semua grup selesai)

1. Gabungkan menjadi `docs/ui-component-map/INDEX.md` berisi:
   matriks kebutuhan → verdict → sumber → catatan versi.
2. Kumpulkan semua `SEARCH_ONLINE` ke satu tabel + string pencarian siap pakai.
3. Tandai bentrok versi yang nyata (Tailwind 3 vs 4, motion 12 vs 13, React <19).
4. Validasi seluruh sitasi secara mekanis sebelum menyerahkan hasil.

---

## Subagent G — Verifikator & Penilai (gate terakhir)

Subagent ini tetap memakai KONTRAK, tetapi tugasnya **melawan** hasil A–F, bukan
merapikannya. Ia tidak boleh mempercayai verdict yang sudah ditulis.

**Input:** `docs/ui-component-map/INDEX.md` + semua file grup.
**Output:** `docs/ui-component-map/VERIFIED.md` (satu file, ditulis inkremental).

### Yang wajib dilakukan

1. **Buka ulang 100% klaim `AS-IS` dan `AS-IS + CLI`.** Bukan sampel. Untuk tiap
   klaim: buka file aslinya, pastikan simbol benar-benar ada dan benar-benar
   diekspor, dan pastikan tidak ada edit yang tersembunyi (prop wajib, tema,
   alias, dependency yang belum terpasang). Kalau ada satu saja → **turunkan**
   ke `ADAPT-LIGHT` atau `ADAPT`, dan tulis alasannya.
2. **Uji klaim `ADAPT` secara sampel 50%**, minimal 1 per grup.
3. **Cek versi sendiri**, jangan salin dari file grup: baca `package.json` repo
   sumber dan bandingkan dengan target (Next 16, React 19.3, Tailwind 4).
4. **Cek lisensi sendiri**: file LICENSE ada/tidak, SPDX-nya apa. Repo tanpa
   LICENSE tidak boleh lolos sebagai AS-IS apa pun verdict sebelumnya.
5. **Cek `SEARCH_ONLINE`**: jalankan ulang query yang ditulis. Kalau ternyata ada
   hasil di `adopt/`, batalkan `SEARCH_ONLINE` dan tunjuk sumbernya.
6. **Validasi mekanis** seluruh sitasi: file harus ada, `Lend` ≤ jumlah baris.

### Rubrik penilaian (wajib dipakai, bukan selera)

Nilai tiap komponen 1–5 per kriteria, lalu skor = Σ (nilai × bobot) / 5 × 100.
**Jangan mengarang angka tanpa bukti** — tiap nilai harus merujuk sitasi.

| Kriteria | Bobot | 5 = | 1 = |
|---|---|---|---|
| Kesesuaian kebutuhan layar | 30 | persis kebutuhan, termasuk state-nya | hanya mirip secara visual |
| Kompatibilitas stack | 25 | Next 16 + React 19.3 + TW4 + motion sama | React <19 atau TW3 |
| Integritas as-is | 20 | nol edit | butuh tulis ulang |
| Lisensi | 15 | MIT/Apache dengan file jelas | tanpa LICENSE |
| Perawatan | 10 | push < 30 hari | > 6 bulan / arsip |

Batas kelas: **A ≥ 85**, **B 70–84**, **C 55–69**, **D < 55**.

### Format keluaran per komponen

```
### <kebutuhan> — <repo>/<symbol>
- Verdict final: AS-IS | AS-IS + CLI | ADAPT-LIGHT | ADAPT | SEARCH_ONLINE
- Verdict sebelumnya: ... (berubah / tetap)
- Skor: 87/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 5 · Lisensi 5 · Rawat 4
- Bukti: adopt/<repo>/<path>#L..-L.. (`<symbol>`), package.json#L.., LICENSE#L1
- Alasan perubahan (jika turun): ...
```

### Aturan keras

- Verdict hanya boleh **turun**, tidak boleh naik. Kalau menemukan sumber yang
  lebih baik, catat sebagai usulan terpisah, jangan ubah verdict.
- Dilarang mengutip file grup sebagai bukti. Semua bukti dari kode.
- Dilarang memberi nilai 5 pada "Perawatan" tanpa tanggal push yang terlihat.
- Dilarang meloloskan komponen yang belum dibuka filenya.
- Di akhir, tulis tabel peringkat final semua komponen (skor tertinggi → terendah)
  dan daftar `SEARCH_ONLINE` yang benar-benar tersisa.

