# scrolltide-ai-studio-skill

**Niche:** Agent skill (bukan kode aplikasi) untuk membangun situs scroll-driven: memilih satu *build* nyata dari library Scrolltide, menjalankannya verbatim, lalu mengganti kata/warna/media agar jadi milik user, dan memverifikasi dengan screenshot di beberapa titik scroll. Targetnya Claude Code / claude.ai yang diminta "landing page", "hero", "portfolio", atau prompt untuk Lovable/Bolt/v0. Isinya 9 build lengkap + house style + pattern + alat check, plus checker rilis.

**Stack:** Markdown sebagai produk utama (`SKILL.md` + `library/`, `patterns/`, `checks.md`, `handoff.md`); Node ESM untuk tooling: `scripts/scrollshot.mjs` (Playwright), `tools/check.mjs`, `tools/pack.mjs`; React/Vite sebagai stack hasil build (`SKILL.md:28`).

**Entry point:** `skills/scrolltide-ai-studio/SKILL.md:1-4` → frontmatter `name`/`description`; alur kerja di `SKILL.md:18-104` (6 langkah).

**Protokol inti (dari file skill):**
| Bagian | Lokasi | Isi |
|---|---|---|
| urutan baca | `SKILL.md:14-16` | SKILL.md → `library/INDEX.md` → satu build → `house-style.md` → satu pattern → `checks.md` |
| Settle brief | `SKILL.md:18-35` | putuskan 5 hal dalam satu baris, jangan tanya berputar; jangan mengarang harga/review |
| Pilih build | `SKILL.md:37-50` | via MCP `search_library`+`get_prompt` (kuota harian, buka ulang gratis) atau `library/INDEX.md` |
| Base dulu | `SKILL.md:52-68` | tulis file verbatim, `npm run build`/`lint` bersih, URL aset hanya untuk sekali unduh |
| Make it theirs | `SKILL.md:70-89` | pertahankan struktur/scroll moment/timing; ganti kata, palette, media (urutan prioritas) |
| Check | `SKILL.md:91-96` | `scripts/scrollshot.mjs`, lihat semua checkpoint desktop+phone, jangan klaim cek visual yang tidak dilakukan |
| Handoff | `SKILL.md:98-104` | lokasi file, 3 shot, build asal, apa yang harus diganti sebelum ship |
| Script check | `skills/scrolltide-ai-studio/scripts/scrollshot.mjs:43-52` | `stops` default `0,25,50,75,100`; VIEWS desktop 1440×900 & mobile 390×844 (touch) |
| Reduced motion | `scrollshot.mjs:304-305`, `:335` | jalankan view `reduced` (stops 0/50/100, `motion:'reduce'`) + catat kalau tak ada aturan `prefers-reduced-motion` |
| Release gate | `tools/check.mjs:1-9` | validasi frontmatter (≤1024 char, tanpa `<`/`>`), semua referensi file ada, manifest konsisten, tanpa nama produk lain/data personal, library cocok byte-per-byte dengan `tools/library.lock.json` |

**Alur kerja singkat:**
1. Baca `SKILL.md`, tetapkan brief 1 baris (`SKILL.md:18-35`).
2. Pilih build via MCP atau `library/INDEX.md`; beri tahu user alasannya satu baris (`SKILL.md:37-50`).
3. Rebuild verbatim + jalankan; build/lint harus bersih (`SKILL.md:52-58`).
4. Ganti konten/`house-style`/media tanpa mengubah momen scroll (`SKILL.md:70-89`).
5. `scrollshot.mjs` di stops 0–100 dua viewport, perbaiki blocking (`scrollshot.mjs:43-52`, `SKILL.md:91-96`).
6. Handoff: perintah run, 3 screenshot, dua baris provenance (`SKILL.md:98-104`).

**Yang menarik / gotcha:**
- Skill ini "produk + QA" sekaligus: ada gate rilis `tools/check.mjs` yang menolak nama produk pesaing, email personal, dan path lokal (`check.mjs:7-9`) — jarang ada di skill agent.
- Provenance dijual eksplisit: atribusi + link UTM sekali per delivery, larangan menaruhnya di kode/commit (`SKILL.md:113-140`), dan kuota harian MCP (`SKILL.md:41-42`).
- `scrollshot` mengukur tinggi halaman dalam "screens" dan font `h1` untuk laporan (`scrollshot.mjs:338-341`) — verifikasi visual berbasis angka, bukan opini.
- Library diklaim byte-identical (`SKILL.md:145`) dan dijaga lock hash (`check.mjs:9`) — risiko drift library vs skill tertutup.
- `tools/pack.mjs` + `skill.json` (plugin/skill/repo/campaign) = skill ini juga artefak distribusi, bukan folder bebas (`check.mjs:17-18`).

**Relevansi untuk Family Travel Co-Pilot:** Tiru polanya, bukan isinya — "mulai dari build nyata → ganti konten → cek di checkpoint → laporkan yang belum dicek" persis disiplin QA kita; `scrollshot.mjs` bisa diadaptasi untuk smoke-test landing page travel.
