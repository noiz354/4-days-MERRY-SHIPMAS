# Referensi UI Kit — dari carousel @craftwork.design

Sumber: 7 screenshot Instagram carousel `craftwork.design` (slide 3–10 dari 14).
Tanggal cek: 11 Des 2026. Bintang & lisensi dari GitHub API, bukan dari caption.

| # | Nama | Situs | GitHub | Lisensi | ★ | Clone lokal |
|---|---|---|---|---|---|---|
| 1 | unstill | unstill.dev | **tidak ada repo publik** | proprietary (Craftwork) | — | — |
| 2 | shadcn/ui | ui.shadcn.com | https://github.com/shadcn-ui/ui | MIT | 130.491 | `adopt/shadcn-ui-ui` |
| 3 | Untitled UI React | untitledui.com/react | https://github.com/untitleduico/react | MIT | 2.042 | `adopt/untitleduico-react` |
| 4 | ReUI | reui.io | https://github.com/keenthemes/reui | MIT | 4.508 | `adopt/keenthemes-reui` |
| 5 | Intent UI | intentui.com | https://github.com/irsyadadl/intentui | MIT | 1.978 | `adopt/irsyadadl-intentui` |
| 6 | Kibo UI | kibo-ui.com | https://github.com/shadcnblocks/kibo | MIT | 4.004 | `adopt/shadcnblocks-kibo` |
| 7 | Animate UI | animate-ui.com | https://github.com/imskyleen/animate-ui | MIT **+ Commons Clause** | 5.334 | `adopt/imskyleen-animate-ui` |

Status clone batch 1 (depth 1, 11 Des 2026):

| repo | ukuran kode | stack di repo | isi |
|---|---|---|---|
| `shadcn-ui-ui` | 70 MB | tailwind **^3.4.18**, motion ^12.12.1, TS ^5.5.3 | monorepo: `apps/www` + `packages/` (registry komponen), bukan package npm |
| `untitleduico-react` | 3,4 MB | next **^16.3.6**, react **^19.3.0**, tailwind **^4.3.3**, motion **^13.4.4**, react-aria-components ^1.21.1, TS ^6.0.3 | package `@untitledui/react`; komponen React Aria + Tailwind 4 |
| `keenthemes-reui` | 203 MB | next **16.3.8**, react 19.2.7, tailwind ^4.3.1, motion ^12.38.0 | situs registry + `components/`, `content/`; repo terbesar |
| `irsyadadl-intentui` | 34 MB | next **^16.4.6**, react ^19.2.6, tailwind **^4.3.5**, motion ^12.38.0, react-aria-components ^1.23.0 | `registry.json` + `skills/`; branch default `4.x` |
| `shadcnblocks-kibo` | 9,5 MB | TS ^5.9.3 (versi React/Next ada di `apps/docs`) | monorepo, **44 paket** per komponen (`calendar`, `deck`, `editor`, `dropzone`, `kanban`, …) |
| `imskyleen-animate-ui` | 105 MB | `apps/v2`: next **16.5.0**, react ^19.3.0, tailwind ^4.3.3, TS ~6.0.3 | monorepo: `packages/react`, `packages/vue` + `apps/v1`, `apps/v2`, `skills/` |

Temuan yang mengubah cara pakai: **repo `shadcn-ui/ui` sendiri masih di Tailwind 3.4.18**
(`package.json`), sedangkan lima repo lain sudah Tailwind 4.3. Jadi menyalin contoh
dari situs shadcn tidak otomatis cocok dengan proyek Tailwind 4 kita — pakai komponen
yang memang ditandai Tailwind 4, atau ambil dari ReUI/Intent UI/Untitled UI yang
seluruh repo-nya sudah v4.

---

## 1. unstill — unstill.dev · TIDAK ADA GitHub

Produk Craftwork (induk dari akun Instagram ini). Isi: komponen React siap
copy-paste **plus landing page utuh**, dan tiap komponen disertai prompt untuk
diberikan ke Claude Code / Cursor / ChatGPT. Library inti gratis, sisanya berbayar.

- **Kegunaan untuk kita:** hanya sebagai **sumber prompt** ("buatkan kartu seperti
  ini") dan referensi visual. Tidak bisa di-vendor, tidak bisa di-audit, tidak ada
  lisensi untuk menyalin kode.
- **Catatan:** saya cek bundle JS situsnya (636 KB) — nol tautan `github.com` di
  dalamnya. Pencarian GitHub "unstill" hanya menemukan proyek tak berhubungan.

## 2. shadcn/ui — ui.shadcn.com

Bukan dependency: CLI menyalin kode komponen ke repo kita, jadi kita yang memiliki
file-nya. Basis Radix UI + Tailwind. Semua tool lain di daftar ini adalah registry
tambahan di atasnya.

- **Kegunaan:** fondasi seluruh UI. `Dialog`/`Sheet` untuk drawer Demo Controls,
  `Toast` (Sonner) untuk feedback `SUDAH`/`NANTI`, `Drawer` untuk kartu fokus mobile.
- **Catatan:** proyek target sudah pakai Tailwind 4; versi komponen yang di-`add`
  harus yang Tailwind 4-compatible.

## 3. Untitled UI React — untitledui.com/react

Klaim situsnya: koleksi komponen React open-source terbesar, dibangun dengan
Tailwind CSS + **React Aria**, copy-paste. Versi React gratis (MIT); yang berbayar
adalah file Figma dan paket PRO.

- **Kegunaan:** komponen "rapi korporat" untuk layar yang butuh kesan matang —
  entry screen, header, kartu ringkasan, trip debrief. React Aria membantu
  aksesibilitas form.
- **Catatan:** gayanya paling "SaaS dashboard"; untuk aplikasi tactile satu-tangan
  perlu banyak penyesuaian radius/ukuran.

## 4. ReUI — reui.io

Registry shadcn/ui (1.265 komponen + block), termasuk **data grid, filter,
chart, kanban, calendar, file upload**. Menyediakan MCP server hosted untuk coding
agent. MIT.

- **Kegunaan:** kalau butuh tabel item + filter per peran (`Semua/Ayah/Ibu/Anak`)
  atau chart progres di layar Bento/debrief, ini yang paling lengkap. Pattern
  "shell + sidebar + filter bar" bisa langsung dipakai.
- **Catatan:** paling berat dari ketujuhnya; jangan dipakai untuk layar inti
  one-card yang harus ringan di HP.

## 5. Intent UI — intentui.com

87+ komponen copy-paste di atas **React Aria** + Tailwind, fokus form, menu, dan
overlay yang benar secara aksesibilitas. Ada varian Next.js dan Laravel. MIT.

- **Kegunaan:** wizard 4 langkah (Step 1–4), `Select`/`ComboBox`, dan overlay.
  `AlertDialog`/modal-nya menangani focus trap dengan benar — penting untuk
  **Level 3 ADHD fullscreen alarm** supaya fokus keyboard tidak bocor ke belakang.
- **Catatan:** React Aria punya bobot JS lebih besar dari Radix; ukur di HP kelas
  menengah sebelum dipakai di layar kritis.

## 6. Kibo UI — kibo-ui.com

Registry custom untuk shadcn/ui: **kanban board, gantt, calendar, rich-text
editor, code block, list, table**. MIT.

- **Kegunaan:** kanban-nya memetakan langsung ke packing board
  (`Belum` → `Sudah` → `Nanti`); calendar untuk tanggal berangkat/check-out.
- **Catatan:** push terakhir **Mei 2026** (7 bulan sebelum hari ini) — paling
  tertinggal dari yang lain; cek dulu apakah jalan di React 19.3 + Next 16.

## 7. Animate UI — animate-ui.com

Primitive animasi drop-in untuk Radix UI, Base UI, dan React Aria, dibangun dengan
**Motion**. Pola pakainya: ganti import, komponen shadcn yang ada langsung
beranimasi.

- **Kegunaan:** transisi kartu fokus saat `SUDAH` ditekan, animated tabs per
  fase, dan dialog alarm.
- **Catatan lisensi (penting):** `LICENSE.md` = **MIT + Commons Clause**. Boleh
  dipakai di dalam aplikasi/produk, **tidak boleh** menjual atau mendistribusikan
  komponennya sendiri sebagai produk. Untuk hackathon aman.

---

## Rekomendasi untuk 48 jam

Jangan pasang tujuh-tujuhnya — token desain Tailwind akan bentrok dan waktu habis
di rekonsiliasi gaya.

1. **Basis:** `shadcn/ui` saja (sudah jadi standar proyek Next 16 + Tailwind 4).
2. **Satu tambahan, pilih sesuai kebutuhan nyata:**
   - butuh tabel/filter/chart → **ReUI**
   - butuh animasi halus di kartu & dialog → **Animate UI**
   - butuh aksesibilitas overlay yang serius (alarm fullscreen) → **Intent UI**
3. **Kibo UI** hanya kalau kanban benar-benar masuk demo; kalau tidak, satu kartu
   fokus lebih baik dan lebih murah.
4. **Untitled UI React** untuk layar yang dipresentasikan ke juri (entry, debrief),
   bukan untuk layar inti.
5. **unstill** hanya inspirasi visual + prompt; tidak ada kode berlisensi.

Catatan yang belum diverifikasi: kompatibilitas tiap registry dengan Tailwind 4 dan
React 19.3 belum saya uji dengan build; angka bintang = snapshot API 11 Des 2026.

---

# Batch 2 — carousel @techinsixty + @craftwork.design

Sumber: 6 screenshot (craftwork 2/14; techinsixty 1/5–5/5). Dicek 11 Des 2026.
Semua yang punya repo publik sudah di-clone ke `adopt/` (depth 1).

| # | Nama | Situs | GitHub | Lisensi | Clone lokal |
|---|---|---|---|---|---|
| 1 | Craftwork | craftwork.design/components | tidak ada repo komponen; hanya `craftwork-design/mcp` | proprietary (komponen berbayar) | `adopt/craftwork-design-mcp` |
| 2 | AudioCN | audiocn.dev | https://github.com/audiocn/ui | MIT (OrcDev, `license.md`) | `adopt/audiocn-ui` |
| 3 | Animata | animata.design | https://github.com/codse/animata | MIT | `adopt/codse-animata` |
| 4 | Scrolltide | scrolltide.co | https://github.com/scrolltide/ai-studio-skill (+`shaders-skill`, `components-skill`) | MIT (kecuali `library/` build) | `adopt/scrolltide-ai-studio-skill`, `-shaders-skill`, `-components-skill` |
| 5 | Scroll Shaders | scrollshaders.com | **tidak ditemukan** | — | — |
| 6 | Snapblocks | snapblocks.site | **tidak ditemukan** | — | — |

Yang tidak bisa di-clone dan alasannya:

- **Craftwork** — katalog komponennya milik desainer pihak ketiga dan berbayar
  (di situsnya tertaut ke `smoothui`, `magicui`, `componentry`, `microkit`). Repo
  `craftwork-design/mcp` cuma README + `server.json`; isi katalog diambil lewat MCP
  hosted `https://craftwork.design/api/mcp` dengan login OAuth.
- **Scroll Shaders** — HTML-nya 225 KB, nol tautan GitHub. Efeknya dijual sebagai
  kode/video asset.
- **Snapblocks** — 409 KB HTML, nol GitHub, nol paket npm, tanpa `sameAs`. Kandidat
  `snapblocks/Snapblocks` di GitHub adalah produk lain (`snapblocks.io`, berhenti
  2023), bukan situs ini.

## Isi repo yang baru di-clone (dari kode, bukan README)

| repo | stack | ukuran | yang ada di dalam |
|---|---|---|---|
| `audiocn-ui` | next **16.3.8**, react **19.3.0**, motion **13.4.6**, Tailwind (shadcn) | 53 item registry | `components/ui/live-waveform.tsx` (579 baris), `level-meter.tsx` (956), `hooks/use-microphone.ts` (207), `hooks/use-reduced-motion.ts` (27), mixer/knob/fader, `use-audio-analyser`, `use-clip-hold` |
| `codse-animata` | next **^16.4.6**, react **^19**, motion **^12**, Radix | 8 MB, 22 kategori | `animata/card`, `overlay`, `bento-grid`, `loading`, `text`, `graphs`, `cursor`, `skeleton`, `widget`, dll. |
| `scrolltide-ai-studio-skill` | skill Claude + 9 build halaman | 1.6 MB | instruksi + `skills/scrolltide-ai-studio/library/` (source build nyata) |
| `scrolltide-shaders-skill` | skill | 4.6 MB | WebGL background single-file React |
| `scrolltide-components-skill` | skill | 1.1 MB | komponen interaktif (spring, pointer physics) |
| `craftwork-design-mcp` | MCP config | 252 KB | hanya `README.md`, `server.json`, `gemini-extension.json` — **bukan kode UI** |

## Ranking kesesuaian dengan proyek ini

Kriteria: kebutuhan nyata (PTT/TTS, kartu tactile, alarm, debrief), kecocokan stack
(Next 16 + React 19 + Tailwind 4), biaya adopsi dalam 48 jam, lisensi.

| Rank | Pilihan | Kenapa | Untuk apa konkretnya |
|---|---|---|---|
| **1** | **AudioCN** | Satu-satunya dari 6 yang punya komponen audio siap pakai; MIT; Next 16.3.8/React 19.3 = baseline kita; ada `use-reduced-motion` (penting untuk Level 3 alarm) | `live-waveform.tsx` sebagai gelombang oranye saat `TAHAN BICARA`, `level-meter.tsx` untuk indikator mic, `use-microphone.ts` untuk lifecycle izin mic |
| **2** | **Animata** | MIT, paling aktif (push hari ini), 22 kategori, motion 12; pola copy-paste per komponen | animasi masuk/keluar kartu fokus, `overlay` untuk kartu transisi fase, `bento-grid` untuk layar debrief, `loading`/`skeleton` untuk state AI |
| **3** | **Scrolltide components-skill** | MIT, kecil; berisi physics/spring untuk sentuhan | ide micro-interaction tombol `SUDAH`/`NANTI` (tekanan, spring). Ambil polanya, bukan halaman penuh |
| **4** | **Scrolltide ai-studio-skill** | MIT untuk instruksi; isinya 9 landing page lengkap | hanya kalau butuh landing/pitch page; tidak dipakai di layar inti |
| **5** | **Scrolltide shaders-skill** | MIT, tapi WebGL background berat untuk HP kelas menengah | skip; bertentangan dengan target "ringan, satu tangan, offline" |
| **6** | **Craftwork MCP** | Bukan kode; butuh akun + katalog berbayar | hanya sebagai tool eksplorasi di agent, bukan dependency |

### Catatan integrasi yang menentukan

- **Jangan pasang AudioCN dan Animata berdampingan tanpa cek versi Motion.**
  AudioCN menarik `motion ^13.4.6`, Animata `motion ^12.38.0`. Dua major di satu app
  = satu paket ter-dedupe ke versi salah. Pilih AudioCN (butuh fitur terbaru) lalu
  port komponen Animata yang tidak bergantung API Motion 13, atau sebaliknya.
- **`live-waveform.tsx` bukan file tunggal.** 579 baris itu mengimpor
  `use-frame-source`, `use-visibility`, `lib/audio/bands`, `lib/audio/decibels`,
  `lib/audio/frame-loop`, `lib/audio/history-playback`, `lib/audio/types`. Jalur
  aman: `npx shadcn add` dari registry AudioCN, bukan copy satu file.
- **`level-meter.tsx` 956 baris.** Kalau hanya butuh indikator sederhana, ambil
  `use-microphone` + `bar-visualizer` saja.
- **Tailwind 4** belum diuji untuk kedua repo; keduanya memakai `cn()` shadcn
  standar, jadi risikonya rendah tapi tetap harus dibuktikan dengan build.

