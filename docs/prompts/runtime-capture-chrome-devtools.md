# Prompt: Runtime Capture dengan chrome-devtools MCP

Tujuan: membuktikan di browser bahwa mapping di `docs/ui-component-map/VERIFIED.md`
benar-benar berperilaku seperti yang diklaim kode statis — dan menemukan hal yang
mustahil dilihat dari kode (warna hasil render, animasi yang jalan, perilaku sentuh,
kegagalan CDN, error console).

Hasil statis **tidak diubah**. Semua temuan runtime masuk file baru.

---

## KONTRAK RUNTIME (sama untuk semua subagent)

Kamu menguji di browser, bukan membaca kode. Bukti = tangkapan layar + nilai
`getComputedStyle` + baris console + potongan DOM. "Terlihat bagus" bukan bukti.

**Setup wajib tiap sesi:**
1. Viewport **390×844, DPR 3, touch aktif** (proyek ini mobile-first).
2. Catat URL akhir dan `<title>` halaman — kalau tidak cocok dengan komponen yang
   dituju, berhenti dan laporkan `WRONG-PAGE`.
3. Buka console dan simpan semua `error`/`warning` (bukan `log` biasa).

**Larangan:** login, mengisi form, menekan tombol berbayar/menghapus, memberi izin
mic/kamera secara default, mengubah situs. Interaksi hanya pada demo.

**Kalau butuh mic/kamera:** jangan langsung `BLOCKED`. Cek dulu apakah demo punya
sinyal sintetis (`demo signal`, tombol play). Kalau tidak ada, tandai `BLOCKED`
dengan alasan "butuh izin perangkat", bukan `REFUTED`.

**Satu agent = satu tab.** Jangan menutup tab agent lain. Kalau MCP tidak bisa
memisahkan konteks, jalankan grup berurutan, bukan paralel.

### Empat uji yang wajib untuk setiap komponen

1. **Render + warna.** Ambil `getComputedStyle` pada elemen akar, header, dan satu
   elemen dalam. Bandingkan dengan token target (`docs/DESIGN-SYSTEM.md#L34-L47`):
   `#F7F6F2`, `#FFFFFF`, `#C2410C`, `#157F54`, `#E6E5E0`, `#2C2C2E`, `#DC2626`,
   `#B45309`, `#0369A1`. Tulis hex yang benar-benar terhitung.
2. **Interaksi.** Klik/fokus/drag sesuai fungsi. Rekam: apakah state berubah, ada
   transisi, durasi terasa, dan apakah keyboard (`Tab`, `Enter`, `Esc`) bekerja.
3. **Reduced motion.** Emulasi `prefers-reduced-motion: reduce`, ulangi interaksi.
   Animasi harus berhenti/berkurang. Kalau tetap penuh → catat sebagai temuan.
4. **Console + jaringan.** Simpan error/warning; untuk aset CDN (emoji, font, WASM),
   ulangi dengan throttling **Slow 3G** dan lihat fallback-nya.

### Format keluaran per komponen

```
### #<id> <kebutuhan> — <sumber>
- URL: <url final> (<title>)
- Langkah: <ringkas, 2–4 aksi>
- Klaim statis: <verdict + skor dari VERIFIED.md>
- Teramati:
  - Warna: root #..., header #..., elemen dalam #...
  - Interaksi: <apa yang berubah, durasi/easing bila terukur>
  - Reduced motion: <berhenti / tidak>
  - Console: <0 error | daftar>
  - Jaringan: <CDN ok | fallback | gagal>
- Bukti: runtime/<grup>/<id>-<slug>.png, runtime/<grup>/<id>-console.txt
- Runtime verdict: CONFIRMED | REFUTED | BLOCKED
- Dampak ke skor: tetap / turun ke <verdict> (alasan)
- Catatan implementasi: <satu kalimat konkret>
```

`REFUTED` dan `BLOCKED` wajib punya alasan yang bisa dicek orang lain. Jangan
menaikkan verdict; runtime hanya boleh menurunkan atau mengonfirmasi.

**Cari URL dengan benar:** slug demo diambil dari repo (misalnya
`audiocn-ui/content/docs/components/*.mdx`, `shadcnblocks-kibo/packages/<nama>/`,
`codse-animata/content/`), lalu dibuka dari navigasi situs. **Jangan mengarang URL.**
Kalau 2 percobaan gagal, tulis `URL-NOT-FOUND` dan lanjut.

---

## Prioritas

- **P0 (wajib):** 17 item berstatus `AS-IS` / `AS-IS + CLI` — inilah yang akan disalin.
- **P1:** `ADAPT-LIGHT` kelas A (skor ≥85) yang menyangkut token/warna.
- **P2 (sampel):** maksimal 2 item per grup dari kelas B, untuk menguji dugaan
  "masalahnya cuma token".

Total realistis: 30–35 komponen, bukan 105. Sisanya cukup diwakili sampel.

---

## TUGAS GRUP

### Grup R1 — Animata (`animata.design`)
Kandidat P0: `Counter` (#19), `Progress` (#23), `GaugeChart` (#24), `RingChart` (#25),
`AvatarList` (#22), `usePrefersReducedMotion` (#57, uji lewat komponen beranimasi).
P1: `card-stack` (#15/#42), `modal` (#48), `bento-grid` (#21).
Fokus khusus: apakah `motion/react` benar-benar beranimasi di React 19.3, dan apakah
`usePrefersReducedMotion` mematikan animasi saat diemulasi.
Output: `docs/ui-component-map/runtime/R1-animata.md`

### Grup R2 — AudioCN (`audiocn.dev`)
Kandidat P0: `LiveWaveform` (#96), `LevelMeter` (#87), `DbReadout` (#91),
`useMicrophone` (#94/#95).
P1: `AudioPlayer` (#89), `mic-setup` (#85), `live-waveform-microphone` (#97).
Fokus khusus: apakah waveform bergerak tanpa mic (demo signal), apakah `db-readout`
benar-benar `tabular-nums`, dan warna track/bar yang terhitung vs `--accent-voice`.
Output: `docs/ui-component-map/runtime/R2-audiocn.md`

### Grup R3 — Registry shadcn/ReUI/Kibo/Intent
Kandidat P0: `Kbd` (#55).
P1: `Drawer` vaul (#45/#51/#53), `AlertDialog` (#105), `Stepper` (#2), `Timeline` (#39),
`IconTile` (#26), `ContributionGraph` (#34), `Table` (#38), `Dropzone` (#102),
`date/time picker` (#6), `OTP` (#12).
Fokus khusus: **apakah `animate-in`/`fade-in-0` benar-benar beranimasi tanpa
`tw-animate-css`** — ini yang menjatuhkan banyak verdict; dan apakah snap point vaul
bekerja di 390px.
Output: `docs/ui-component-map/runtime/R3-registry.md`

### Grup R4 — Sisanya
Kandidat P0: `Toaster` sonner (#61), `FluentEmoji` (#17/#30),
`useAudioRecorder` lobe-tts (#92), `useWakeLock` (#77).
P1: `NotificationSubscriptionStatus` (#69), `offline banner` (#62).
Fokus khusus: emoji lewat CDN `aliyun` pada Slow 3G (apakah jatuh ke emoji native),
toast di layar 390px, dan wake lock (butuh HTTPS + gesture — catat kalau `BLOCKED`).
Output: `docs/ui-component-map/runtime/R4-misc.md`

---

## Konsolidasi runtime

Setelah R1–R4 selesai, satu subagent menggabungkan menjadi
`docs/ui-component-map/RUNTIME-VERIFIED.md`:

1. Tabel: `# | kebutuhan | verdict statis | runtime | bukti | dampak skor`.
2. Ringkasan hitungan `CONFIRMED / REFUTED / BLOCKED`.
3. **Daftar REFUTED** — tiap baris menyebut apa yang berbeda dan apa yang harus
   diubah di rencana implementasi.
4. **Temuan yang hanya terlihat runtime** (mis. animasi tetap jalan saat reduced
   motion, CDN gagal, layout pecah di 390px).
5. Verdict final yang berubah, hanya ke arah turun.

Jangan menyentuh `VERIFIED.md`; file itu bukti statis dan harus tetap bisa dibandingkan.
