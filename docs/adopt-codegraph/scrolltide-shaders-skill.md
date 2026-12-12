# scrolltide-shaders-skill

**Niche:** Agent skill untuk membuat background WebGL2 satu file (mesh gradient, orb bercahaya, contour lines, halftone, voronoi, raymarched 3D) tanpa dependency, dengan palet 5 stop, grain, dithering, dan loop yang benar-benar *seamless* terhadap `u_progress`. Targetnya agen yang diminta "shader", "animated gradient", "aurora", "hero background", atau "looping background video". Produknya instruksi + library GLSL + checker, bukan app.

**Stack:** Markdown (`SKILL.md`, `house-style.md`, `checks.md`, `patterns/{runtime,glsl,recipes,loops,performance,capture,look}.md`); Node ESM + Playwright (`scripts/shadercheck.mjs`); output = React single-file component, opsional MP4 lewat `patterns/capture.md`.

**Entry point:** `skills/scrolltide-shaders/SKILL.md:1-4` → frontmatter; protokol 5 langkah di `SKILL.md:17-60`.

**Protokol inti (dari file skill):**
| Bagian | Lokasi | Isi |
|---|---|---|
| urutan baca | `SKILL.md:14-15` | SKILL.md → `house-style.md` → `runtime.md` + `glsl.md` → recipe terdekat → `checks.md` |
| Settle brief | `SKILL.md:17-25` | tempat, mood 3 kata + warna halaman (= `PAL_0`), keluarga (Gradient/Light/Lines/Halftone/Voronoi/3D), ada copy di atas? jaga area itu tenang |
| Build | `SKILL.md:36-47` | runtime + `fragment()` dari `glsl.md`; palet dulu, dial, baru matematika; semua gerak di `u_progress` menutup di 1; noise `st_fbm`; sudut `TAU*u_progress*k` dengan `k` bulat; hash integer, `highp`, tanpa `smoothstep` terbalik; selesai dengan `st_finish` |
| Tenang | `SKILL.md:44-45` | motion lambat; fitur yang menyeberang < 2 detik → potong jarak separuh |
| Deliver | `SKILL.md:46-47` | satu file dengan props rumah (`className`, `style`, `speed`, `maxDpr`) |
| Check | `SKILL.md:49-53` | `scripts/shadercheck.mjs`, perbaiki blocking, lihat dua sisi seam + still reduced-motion |
| Video/port | `SKILL.md:62-70` | `--frames` untuk satu loop lalu encode; port Shadertoy: ganti `iTime` → `u_progress`, float hash → `st_hash` |

**Alur kerja singkat:**
1. Tetapkan tempat/mood/keluarga/`PAL_0` (`SKILL.md:17-25`).
2. Ambil recipe terdekat atau item MCP `kind:"shader"` (`SKILL.md:27-34`).
3. Rakit runtime + fragmen; semua term waktu ditutup di `u_progress = 1` (`SKILL.md:38-43`).
4. Tutup dengan vignette + grain looping + dither satu langkah (`SKILL.md:44`).
5. `node scripts/shadercheck.mjs <target> [out] [--frames N]` (`shadercheck.mjs:29-42`), baca seam/banding/reduced-motion.
6. Serahkan satu file + angka seam + palet bernama (`SKILL.md:55-60`).

**Yang menarik / gotcha:**
- "Seamless" diukur secara numerik, bukan diklaim: `motion(a,b)` membandingkan blok luma 8×8 antara dua frame (`shadercheck.mjs:159-177`) sehingga grain rata-rata hilang dan hanya gerak gambar yang terukur.
- `bandShare` (`shadercheck.mjs:197`) khusus mencari banding — satu-satunya "kualitas visual" yang bisa diukur dari screenshot; komentar di kode menyebut hanya run yang berakhir di tepi yang dihitung.
- Hash integer + `highp` + `k` bulat (`SKILL.md:41-42`) adalah syarat *loop tertutup*: hash float akan bergeser tiap frame dan seam tak pernah menutup.
- Reduced motion bukan sekadar mematikan: "spring melompat, loop ambient berhenti, yang digerakkan visitor tetap mengikuti" (`SKILL.md` di pola komponen; di sini still frame) — dicek lewat frame `--frames` dan paused clock (`shadercheck.mjs:36-42`).
- Tool ini menulis decoder PNG sendiri (`shadercheck.mjs:106-155`) — tidak ada `pixelmatch`/`pngjs`, jadi cuma butuh Playwright.

**Relevansi untuk Family Travel Co-Pilot:** Relevan untuk hero/background halaman marketing (mis. aurora untuk paket musim dingin) dengan jaminan loop bersih dan biaya GPU terkendali (`maxDpr`); aturan "semua gerak pada satu progress yang menutup" juga bagus untuk animasi scroll di app.
