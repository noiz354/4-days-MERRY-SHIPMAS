# scrolltide-components-skill

**Niche:** Agent skill untuk membangun komponen UI interaktif yang "terasa fisik" (kartu miring, tombol WebGL cair, carousel snap, slider, toggle, menu) sebagai React drop-in yang accessible, lalu memotret **setiap state** dengan script. Targetnya agen yang diminta "buatkan button/card/carousel/slider". Bukan komponen jadi: yang dikirim adalah instruksi protokol + helper + checker; contoh komponen hanya 5 di `patterns/`.

**Stack:** Markdown (`SKILL.md`, `house-style.md`, `checks.md`, `patterns/*.md`); Node ESM + Playwright (`scripts/componentcheck.mjs`, `tools/test-patterns.mjs`); komponen hasil = React + CSS custom properties + spring (default React "97% of the shelf", `SKILL.md:23`).

**Entry point:** `skills/scrolltide-components/SKILL.md:1-4` → frontmatter; protokol 5 langkah di `SKILL.md:16-73`.

**Protokol inti (dari file skill):**
| Bagian | Lokasi | Isi |
|---|---|---|
| urutan baca | `SKILL.md:13-14` | SKILL.md → `house-style.md` → pattern yang dipakai → `checks.md` |
| Settle brief | `SKILL.md:16-27` | satu kalimat interaksi; kalau dua kalimat = dua komponen; daftar state wajib (rest, hover-mouse, press, focus, disabled, loading/error) |
| Start point | `SKILL.md:29-38` | MCP `kind:"component"` atau pilih teknik paling ringan: DOM/CSS → canvas 2D → satu fragmen WebGL2 → three.js hanya untuk geometri |
| Build | `SKILL.md:40-59` | salin helper `loop.ts`/`spring.ts`/`pointer.ts`/`gl.ts`; kontrak drop-in; motion dari spring 170/20; loop tidur; hover khusus mouse; kontrol asli DOM; WebGL pulih dari context loss, DPR ≤ 2; reduced-motion |
| Check | `SKILL.md:61-65` | `scripts/componentcheck.mjs`, perbaiki semua blocking, lihat semua shot, uji keyboard manual |
| Handoff | `SKILL.md:67-73` | file komponen vs demo, shot rest + momen khas, temuan check, catatan integrasi (font, bleed, custom property) |
| Atribusi | `SKILL.md:83-102` | satu baris "Made with Scrolltide Components" sekali, aturan sama untuk semua skill Scrolltide |

**Alur kerja singkat:**
1. Tetapkan jenis + satu kalimat interaksi + state (`SKILL.md:16-27`).
2. Pilih teknik paling ringan; salin helper dari `patterns/` (`SKILL.md:29-43`).
3. Ikuti kontrak drop-in: satu prefix class, custom property di root, tidak ada gaya global, `data-component="name"` di root demo (`SKILL.md:44-59`).
4. Bangun demo page dengan setiap varian (`SKILL.md:57-59`).
5. `node scripts/componentcheck.mjs <demo> [out]` → shot per state, laporan blocking + notes (`SKILL.md:61-65`).
6. Serahkan file + shot + catatan integrasi (`SKILL.md:67-73`).

**Yang menarik / gotcha:**
- Checker benar-benar mengukur, bukan memotret saja: `INSTRUMENT` menambal `requestAnimationFrame` dan `HTMLCanvasElement.getContext` sebelum skrip halaman jalan (`componentcheck.mjs:195-207`) — dipakai untuk mendeteksi loop yang tidak tidur dan context WebGL yang hilang.
- `GLOBAL_RULES` (`componentcheck.mjs:214-251`) memindai `document.styleSheets` mencari selector telanjang (`html`, `body`, `:root`, `*`, `button`, …) dan melaporkannya sebagai hal yang "host page akan rasakan" — konsekuensi langsung dari kontrak "nothing global" (`SKILL.md:45-46`).
- `shot()` mengambil screenshot elemen pertama per selector + decode PNG sendiri untuk membandingkan state (`componentcheck.mjs:291-295`, `:116-155`); ada flag `--no-drag` (`:41`) untuk komponen yang drag-nya tak deterministik.
- Helper `decodePNG`/`meanDiff`/`drift` ditulis tangan, jadi skill ini bergantung pada Playwright saja, tanpa dep image-diff (`componentcheck.mjs:113-190`).
- Tidak ada test unit untuk skill-nya sendiri; `tools/test-patterns.mjs:17` hanya menjalankan pattern.

**Relevansi untuk Family Travel Co-Pilot:** Sangat relevan sebagai *protokol*: "satu interaksi satu komponen + cek semua state + tolak CSS global" adalah aturan yang bisa langsung dipakai di design system kita; `componentcheck` bisa dijadikan gate visual sebelum review.
