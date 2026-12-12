# RUNTIME-VERIFIED — Bukti Browser atas `VERIFIED.md`

Tanggal: 12 Des 2026. Sumber statis: `docs/ui-component-map/VERIFIED.md` (tidak diubah).
Bukti runtime: `docs/ui-component-map/runtime/R1-animata.md` … `R4-misc.md` + tangkapan layar/console
di `docs/ui-component-map/runtime/<grup>/`.

Setup tiap sesi: chrome-devtools MCP, viewport **390×844, DPR 3, mobile+touch**, URL akhir dan
`<title>` dicatat, error/warning console ditangkap lewat `initScript` sebelum navigasi.
Reduced motion: emulasi `prefers-reduced-motion: reduce` + reload. Aset CDN: `Slow 3G` dan `Offline`.

Cakupan: **105/105 baris** dicoba. Bukti = tangkapan layar + `getComputedStyle` + console +
potongan DOM/a11y. BLOCKED selalu menyebut alasan yang bisa dicek ulang.

## 1. Tabel runtime (105 baris)

| # | Kebutuhan | Statis | Runtime | Bukti | Dampak |
|---|---|---|---|---|---|
| 1 | input teks (shadcn Input) | `ADAPT-LIGHT` 75 | CONFIRMED — input `#FFFFFF` r10px | R3/1-input | tetap |
| 2 | progress step (reui Stepper) | `ADAPT-LIGHT` 75 | CONFIRMED — indikator `#E5E5E5`, separator `#262626` | R3/2-stepper | tetap |
| 3 | segmented peran (ToggleGroup) | `ADAPT-LIGHT` 81 | CONFIRMED — aktif `#262626` | R3/3-toggle-group | tetap |
| 4 | chip kebutuhan (intent TagGroup) | `ADAPT-LIGHT` 81 | CONFIRMED — halaman + chip tampil | R3/4-tag-group | tetap |
| 5 | roster dinamis (form-rhf-array) | `ADAPT` 71 | BLOCKED — contoh tidak dipublikasikan sebagai halaman | — | tetap |
| 6 | date/time picker (intent) | `ADAPT-LIGHT` 81 | BLOCKED — trigger demo tak terjangkau (2×) | R3/6-date-picker | tetap |
| 7 | field rute (InputGroup) | `ADAPT-LIGHT` 75 | CONFIRMED — input `#FFFFFF`, alert `#161616` r18 | R3/7-input-group | tetap |
| 8 | select kendaraan | `ADAPT-LIGHT` 75 | CONFIRMED — trigger `#FFFFFF` r10px | R3/8-select | tetap |
| 9 | badge Flashback | `ADAPT-LIGHT` 75 | CONFIRMED — badge `#E5E5E5` r26px | R3/9-badge | tetap |
| 10 | kartu cuaca (Card) | `ADAPT` 65 | CONFIRMED — `#171717` r14px | R3/10-card | tetap |
| 11 | kartu ringkasan (Card) | `ADAPT-LIGHT` 75 | CONFIRMED — sumber sama #10 | R3/10-card | tetap |
| 12 | input OTP | `ADAPT-LIGHT` 81 | CONFIRMED — 6 slot 32px, ketik jalan | R3/12-input-otp | tetap |
| 13 | kartu konfirmasi (intent Card) | `ADAPT-LIGHT` 75 | CONFIRMED — kartu tampil, 0 error | R3/13-intent-card | tetap |
| 14 | flip kartu | `ADAPT` 70 | CONFIRMED — dua wajah 3D, r32px | R1/14-flip-card | tetap |
| 15 | kartu fokus 2 aksi | `ADAPT` 82 | CONFIRMED — tombol next mengganti kartu | R1/42-card-stack* | tetap |
| 16 | swipe kartu fokus (kibo deck) | `ADAPT` 71 | BLOCKED — halaman tampil, swipe belum dijalankan | R3/43-kibo-deck | tetap |
| 17 | ikon 3D barang (FluentEmoji) | `AS-IS` 94 | CONFIRMED — CDN ok (Slow 3G 9/10), offline tanpa fallback | R4/17-fluent-emoji* | tetap |
| 18 | kartu perishable (NotificationCard) | `ADAPT` 76 | BLOCKED — URL-NOT-FOUND (tanpa slug di sitemap) | — | tetap |
| 19 | angka counting (Counter) | `AS-IS` 100 | CONFIRMED — 0→1.000; reduce tetap animasi | R1/19-counter | tetap |
| 20 | badge peran (Untitled UI) | `ADAPT` 69 | CONFIRMED — pill `#F9F5FF`/`#6941C6` r9999 | R3/20-untitled-badge | tetap |
| 21 | grid bento (animata) | `ADAPT` 76 | CONFIRMED — grid 208px di frame 302px | R1/21-bento-grid | tetap |
| 22 | kartu anggota (AvatarList) | `AS-IS` 94 | CONFIRMED — 6 item + shimmer 3s | R1/22-avatar-list | tetap |
| 23 | progress bar | `AS-IS` 100 | CONFIRMED — 88 bar, 30%, `#2B7FFF` | R1/23-progress | tetap |
| 24 | gauge skor | `AS-IS` 100 | CONFIRMED — nilai 70, 500ms, `#00C950` | R1/24-gauge-chart | tetap |
| 25 | ring 3 sub-skor | `AS-IS` 100 | CONFIRMED — 3 cincin 500ms | R1/25-ring-chart | tetap |
| 26 | tile ikon bento | `ADAPT-LIGHT` 81 | CONFIRMED — 40×40 r8px `#FFFFFF` | R3/26-icon-tile | tetap |
| 27 | list toggle (Switch) | `ADAPT-LIGHT` 81 | CONFIRMED — track `#FFFFFF` | R3/27-switch | tetap |
| 28 | status koneksi (kibo Status) | `ADAPT-LIGHT` 75 | CONFIRMED — badge r32px, dot `#00BC7D` | R3/28-kibo-status | tetap |
| 29 | tombol pairing (intent Button) | `ADAPT-LIGHT` 75 | CONFIRMED — primer `#155DFC` r8px | R3/29-intent-button | tetap |
| 30 | badge skor + ikon | `AS-IS` 94 | CONFIRMED — sumber sama #17 | R4/17-fluent-emoji* | tetap |
| 31 | badge grade (reui Badge) | `ADAPT-LIGHT` 81 | CONFIRMED — `#E5E5E5` r6px | R3/31-reui-badge | tetap |
| 32 | donut angka tengah (reui Pie) | `ADAPT` 77 | CONFIRMED — card `#171717`, 3 animasi | R3/32-reui-pie | tetap |
| 33 | gantt fase (kibo) | `ADAPT` 71 | CONFIRMED — bar `#FFF085`/`#894B00` | R3/33-kibo-gantt | tetap |
| 34 | heatmap harian | `ADAPT-LIGHT` 75 | CONFIRMED — palet GitHub `#EBEDF0…#30A14E` | R3/34-contribution-graph | tetap |
| 35 | kalender 30 hari (kibo) | `ADAPT` 65 | CONFIRMED — sel `#F5F5F5` r6px | R3/35-kibo-calendar | tetap |
| 36 | peta rute | `SEARCH_ONLINE` 30 | BLOCKED — tidak ada komponen/demo (SEARCH_ONLINE) | — | tetap |
| 37 | radial 3–5 sub-skor | `ADAPT` 77 | CONFIRMED — card `#171717`, 3 animasi | R3/37-reui-radial | tetap |
| 38 | tabel metrik (kibo) | `ADAPT-LIGHT` 75 | CONFIRMED render — header `#F5F5F5`; sort belum diklik | R3/38-kibo-table | tetap |
| 39 | timeline fase | `ADAPT-LIGHT` 87 | CONFIRMED — indikator 16px | R3/39-timeline | tetap |
| 40 | haptic aksi (xrblocks) | `ADAPT` 49 | BLOCKED — butuh sesi WebXR; landing hanya toast | R4/40-xrblocks | tetap |
| 41 | press ripple/ring (animate-ui) | `ADAPT` 63 | CONFIRMED — 2 animasi, `Replay` | R3/41-animate-click | tetap |
| 42 | press kartu spring | `ADAPT` 76 | CONFIRMED — kartu berganti, z 20/5/0 | R1/42-card-stack* | tetap |
| 43 | swipe-to-dismiss (deck) | `ADAPT` 71 | BLOCKED — swipe belum dijalankan | R3/43-kibo-deck | tetap |
| 44 | sheet tinggi dinamis (AutoHeight) | `ADAPT` 63 | CONFIRMED — kartu r14px, 2 animasi tinggi | R3/44-animate-autoheight | tetap |
| 45 | sheet snap point (shadcn Drawer) | `ADAPT-LIGHT` 81 | CONFIRMED buka/tutup (Esc); snap BLOCKED | R3/45-drawer-open | tetap |
| 46 | tombol fase 1-tap | `ADAPT` 82 | CONFIRMED — h-12 `#00BBA7`; transisi state tak dipicu | R1/46-status-button | tetap |
| 47 | dismiss gate (animate-ui drawer) | `ADAPT` 63 | BLOCKED — URL 404 (2 percobaan) | — | tetap |
| 48 | fullscreen takeover (animata modal) | `ADAPT` 76 | CONFIRMED visual; Esc REFUTED | R1/48-modal | tetap |
| 49 | pulsing (IconRipple) | `ADAPT` 82 | CONFIRMED render (1 animasi) | R1/49-icon-ripple | tetap |
| 50 | takeover + gate (kibo dialog) | `ADAPT-LIGHT` 75 | CONFIRMED render; open/dismiss BLOCKED | R3/50-kibo-dialog | tetap |
| 51 | drawer + trigger | `ADAPT-LIGHT` 81 | CONFIRMED — sama #45 | R3/45-drawer-open | tetap |
| 52 | daftar pintasan (intent Keyboard) | `ADAPT` 77 | CONFIRMED — halaman + contoh kbd | R3/52-keyboard | tetap |
| 53 | drawer | `ADAPT-LIGHT` 81 | CONFIRMED — sama #45 | R3/45-drawer-open | tetap |
| 54 | drawer 6 pintasan (kibo) | `ADAPT-LIGHT` 75 | CONFIRMED buka 301px; Esc REFUTED | R3/54-kibo-drawer* | tetap |
| 55 | Kbd kibo | `AS-IS` 83 | BLOCKED — tidak ada halaman kbd (sitemap) | R3/55-kbd (proksi) | tetap |
| 56 | tombol trigger (shadcn Button) | `ADAPT-LIGHT` 75 | CONFIRMED — primer `#FFFFFF` r10px | R3/56-button | tetap |
| 57 | hook reduced-motion | `AS-IS` 100 | **REFUTED** integrasi — demo tak memakai hook | R1/19-counter, R1/48-modal | tetap |
| 58 | shared layout (shift-tabs) | `ADAPT` 76 | CONFIRMED — nav `#1A1A1A`, pill `#A297D8` | R1/58-nav-tabs | tetap |
| 59 | skeleton kategori (animata) | `ADAPT-LIGHT` 80 | BLOCKED — URL-NOT-FOUND | — | tetap |
| 60 | skeleton (audiocn) | `AS-IS` 87 | BLOCKED — tanpa demo, tanpa item registry | — | tetap |
| 61 | toast (sonner) | `AS-IS` 90 | BLOCKED — docs DNS mati | R4/61-sonner | tetap |
| 62 | offline banner | `ADAPT-LIGHT` 53 | **REFUTED** — demo tanpa banner (SW cache saja) | R4/62-offline-after | **turun → ADAPT** |
| 63 | antrean offline | `ADAPT` 43 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 64 | halaman fallback offline | `ADAPT-LIGHT` 53 | BLOCKED — demo hanya halaman tunggal | — | tetap |
| 65 | kartu detail koneksi | `ADAPT-LIGHT` 47 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 66 | wiring SW fallback | `ADAPT` 43 | BLOCKED — SW ada, perilaku fallback tak bisa diaudit | — | tetap |
| 67 | install banner (speakAI) | `ADAPT` 70 | BLOCKED — banner butuh `beforeinstallprompt` | R4/67-speakai-install | tetap |
| 68 | deteksi terpasang | `ADAPT-LIGHT` 53 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 69 | kartu panduan iOS | `ADAPT-LIGHT` 79 | BLOCKED — URL 404 | — | tetap |
| 70 | permission diminta (ntfy) | `ADAPT` 52 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 71 | permission ditolak (ntfy) | `ADAPT` 52 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 72 | banner versi baru (ntfy) | `ADAPT` 52 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 73 | status langganan | `ADAPT` 75 | BLOCKED — URL 404 | — | tetap |
| 74 | app badge | `ADAPT` 43 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 75 | panduan Brave | `ADAPT` 75 | BLOCKED — URL 404 | — | tetap |
| 76 | browser tak didukung | `ADAPT` 75 | BLOCKED — URL 404 | — | tetap |
| 77 | wake lock hook | `AS-IS` 92 | CONFIRMED — `Wake Lock is active!` | R4/77-wake-lock* | tetap |
| 78 | kartu wake lock | `ADAPT` 49 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 79 | alert install dulu (ntfy) | `ADAPT` 52 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 80 | badge koneksi (smarts-uz) | `ADAPT-LIGHT` 53 | BLOCKED — halaman demo tidak memuat fitur | — | tetap |
| 81 | baris toggle settings (ntfy) | `ADAPT` 58 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 82 | kartu info perangkat | `ADAPT` 43 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 83 | panel settings bergrup (ntfy) | `ADAPT` 52 | BLOCKED — butuh login | R4/70-ntfy | tetap |
| 84 | pairing + status device | `ADAPT` 49 | BLOCKED — fitur tidak ada di demo | — | tetap |
| 85 | indikator status mic | `ADAPT` 69 | CONFIRMED — izin granted, level `+1.1 dB` | R2/85-mic-setup* | tetap |
| 86 | haptic PTT (audiocn) | `ADAPT` 63 | BLOCKED — tanpa UI pemicu | — | tetap |
| 87 | level meter dB | `ADAPT-LIGHT` 85 | CONFIRMED — track `#262320`, level 0 | R2/87-level-meter | tetap |
| 88 | pemutar TTS alternatif (lobe) | `ADAPT` 76 | BLOCKED — docs 404; root error React #418 | R2/88-lobe-audio-player | tetap |
| 89 | pemutar balasan TTS | `ADAPT-LIGHT` 79 | CONFIRMED — Play/Mute jalan, 0:00→0:02 | R2/89-audio-player | tetap |
| 90 | walkie-talkie utuh (Pankaj) | `ADAPT` 57 | BLOCKED — tanpa URL demo | — | tetap |
| 91 | readout dB numerik | `AS-IS + CLI` 89 | CONFIRMED — `tabular-nums`, mono 14px | R2/91-db-readout | tetap |
| 92 | rekam PTT blob (lobe) | `AS-IS` 100 | BLOCKED — tanpa demo UI | — | tetap |
| 93 | ring pulse PTT (Pankaj) | `ADAPT` 51 | BLOCKED — tanpa URL demo | — | tetap |
| 94 | status mic 6 state | `AS-IS + CLI` 89 | BLOCKED — halaman hook tanpa demo | R2/94-use-microphone | tetap |
| 95 | sinyal mic → frame | `AS-IS + CLI` 89 | BLOCKED — tanpa demo (indirect #85) | R2/94-use-microphone | tetap |
| 96 | waveform live | `AS-IS + CLI` 89 | CONFIRMED bergerak tanpa mic; reduce REFUTED | R2/96-live-waveform | tetap |
| 97 | riwayat level (contoh) | `ADAPT` 75 | BLOCKED — URL-NOT-FOUND | — | tetap |
| 98 | ballistics level meter | `ADAPT-LIGHT` 85 | CONFIRMED render; ballistics BLOCKED (level 0) | R2/87-level-meter | tetap |
| 99 | 3 CTA besar (Button) | `ADAPT-LIGHT` 81 | CONFIRMED — sumber #56 | R3/56-button | tetap |
| 100 | toggle EN/ID | `ADAPT-LIGHT` 81 | CONFIRMED — sumber #3 | R3/3-toggle-group | tetap |
| 101 | kartu pilihan (Card) | `ADAPT-LIGHT` 75 | CONFIRMED — sumber #10 | R3/10-card | tetap |
| 102 | upload/drag-drop (Dropzone) | `ADAPT-LIGHT` 75 | CONFIRMED render (dashed `#EBEBEB`); drop BLOCKED | R3/102-dropzone | tetap |
| 103 | kamera + loop inferensi | `ADAPT` 43 | BLOCKED — tanpa URL demo | — | tetap |
| 104 | overlay bounding box | `ADAPT` 49 | BLOCKED — tanpa URL demo | — | tetap |
| 105 | guardrail HITL (AlertDialog) | `ADAPT-LIGHT` 81 | CONFIRMED — `enter` 0.15s, r14px | R3/105-alert-dialog | tetap |

## 2. Hitungan

Dihitung per **verdikt utama** tiap baris (bukan kemunculan kata — baris #48/#54/#96 memuat
sub-REFUTED, dan #45/#50/#98/#102 memuat sub-BLOCKED di dalam verdikt CONFIRMED-nya).

| Runtime | Jumlah |
|---|---|
| CONFIRMED | **60** |
| REFUTED (verdikt utama) | **2** (#57, #62) |
| BLOCKED | **43** |
| Total | **105** |

Sub-klaim REFUTED di dalam verdikt CONFIRMED (dicatat terpisah, tidak menaikkan apa pun):
- #48 — `Escape` tidak menutup modal animata.
- #54 — `Escape` tidak menutup drawer kibo.
- #96 — waveform tetap beranimasi saat `prefers-reduced-motion: reduce`.
- #19 — Counter tetap spring saat reduce.

## 3. Daftar REFUTED dan perubahan rencana implementasi

| # | Yang berbeda dari klaim | Yang harus diubah di rencana |
|---|---|---|
| 57 | Hook `usePrefersReducedMotion` benar (`matchMedia` → `true`), tetapi tidak satu pun demo memakainya; Counter dan Modal tetap beranimasi saat reduce | Bungkus app dalam `<MotionConfig reducedMotion="user">`; hook tetap `AS-IS`. |
| 62 | Demo `next-pwa-serwist` tidak menampilkan banner offline; `navigator.onLine=false` tidak mengubah teks (hanya SW cache) | Banner `📡 Mode Offline` harus ditulis sendiri; sumber hanya memberi pola SW. Usul turun `ADAPT-LIGHT` → `ADAPT`. |
| 48 (sub) | Modal animata tidak menutup dengan `Escape` | Tambah handler `keydown Escape` + `aria-modal`. |
| 54 (sub) | Drawer kibo tidak menutup dengan `Escape` (vaul default) | Tambah dismiss keyboard sendiri (drawer radix sudah benar). |
| 96 (sub) | `live-waveform` tetap berjalan pada reduce | Hentikan RAF saat `matchMedia(...).matches`. |

## 4. Temuan yang hanya terlihat di runtime

1. **Reduced motion tidak dihormati** di Counter, Modal, LiveWaveform, dan shimmer AvatarList —
   emulasi `reduce` + reload tidak mengubah perilaku.
2. **`animate-in` berjalan karena plugin dimuat.** Elemen uji `.animate-in.fade-in-0` mendapat
   `animation-name: enter` di ui.shadcn.com (0.15 s) dan shadcnblocks.com (0.20 s). Tidak ada situs
   uji tanpa plugin, jadi "inert tanpa `tw-animate-css`" tidak bisa dibuktikan hidup — tetapi asal
   animasinya utility plugin, bukan komponen.
3. **Layout 390 px:** bento animata `w-fit` 208 px di frame 302 px (94 px kosong); kartu fokus target
   28 px tidak terpenuhi (modal 16, alert-dialog 14, icon-tile 8, flip-card 32).
4. **Keyboard:** drawer radix menutup dengan Esc; modal animata dan drawer vaul-kibo tidak.
5. **Aset CDN:** emoji Fluent termuat 9/10 di Slow 3G dari `registry.npmmirror.com`, tetapi **offline
   tanpa fallback** (galeri tidak dirender).
6. **Sinyal audio:** LiveWaveform bergerak tanpa mic (sintetis); LevelMeter/DbReadout statis tanpa
   sinyal; `mic-setup` membuktikan jalur mic hidup (`+1.1 dB`, izin granted oleh fake device Chrome).
7. **Console:** 0 error di hampir semua halaman. Pengecualian: warning chart `width(-1)` di halaman
   drawer shadcn, warning CSS deprecated di lobehub, dan **React error #418 (hydration mismatch)**
   di `tts.lobehub.com` (halaman docs Lobe TTS, bukan komponennya).
8. **Versi motion 15 (animate-ui) tidak error di React 19** — halaman Click/AutoHeight bersih.
9. **Wake lock berhasil nyata** (`Wake Lock is active!`) di HTTPS lewat gesture.
10. **Warna terhitung** (semua tema vendor, bukan token target): animata `#111110`/`#EFEEEB`; audiocn
    track `#262320`, bar `#2B7FFF`; shadcn/kibo/reui kartu `#171717`/`#262626`/`#FFFFFF`; heatmap
    `#EBEDF0…#30A14E`; badge reui `#E5E5E5`. Tidak ada `#F7F6F2`, `#C2410C`, `#157F54`, `#E6E5E0`,
    `#2C2C2E`, `#DC2626`, `#B45309`, `#0369A1` yang muncul sebagai token komponen.

## 5. Verdict final yang berubah (hanya turun)

| # | Statis | Final | Alasan |
|---|---|---|---|
| 62 | `ADAPT-LIGHT` 53 | **`ADAPT`** | runtime tidak menemukan banner offline; hanya SW cache |

Tidak ada verdict yang naik. #57 tetap `AS-IS` (hook lulus) dengan syarat integrasi `MotionConfig`.
`VERIFIED.md` tidak disentuh.

## 6. Batasan (bisa dicek ulang)

- Drag/swipe kartu (#16, #43, #42) tidak berhasil disimulasikan: `PointerEvent` sintetis ditolak
  Motion; hanya tombol next (#15) yang terbukti.
- Snap point vaul (#45) tidak punya demo; perilaku snap 390 px belum terbukti.
- Drag-drop file (#102) butuh file sistem; hanya render yang diuji.
- 43 item BLOCKED karena: tidak ada demo publik (hook/internal), docs 404/DNS mati, fitur tidak
  dimuat di demo, butuh login (ntfy), butuh sesi WebXR (xrblocks), atau butuh event install
  (`beforeinstallprompt`). Semua alasan ada di tabel §1 dan file grup.
- Situs diuji dalam tema gelap bawaannya; perbandingan warna hanya menyimpulkan "token target tidak
  dipakai", bukan kontras akhir di app.
