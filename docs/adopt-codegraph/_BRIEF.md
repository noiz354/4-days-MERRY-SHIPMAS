# BRIEF — Codegraph Niche Map `adopt/*`

Workspace: `/home/norman2/11-12-26-AGENT-STACK-48`.
Repo: `adopt/<name>/`, semua sudah punya `.codegraph/` (indexed 2026-12-12).

## Tujuan
Satu file per repo di `docs/adopt-codegraph/<repo-name>.md` yang menjelaskan **niche**
repo (untuk apa repo ini ada / masalah apa yang dipecahkan) **berbasis kode**, bukan
README.

## RULES
1. **Codegraph adalah satu-satunya alat pencarian.** `rg`/`grep`/`find`/`ls` isi repo
   dilarang. Gunakan: `cd adopt/<repo> && codegraph explore "<query>"`.
   Maks **4–6 query** per repo. Urutan query yang terbukti efektif:
   `main entry point`, `export public api`, `package.json scripts` (jika tertangkap),
   `<domain keyword utama repo>`, `tests`.
2. **Output codegraph besar → potong.** Pipe ke `head -c 4000` atau `sed -n '1,60p'`;
   jangan pernah menarik output 9k+ karakter ke konteks.
3. **Setiap klaim harus punya bukti `path/file.ext:Lstart-Lend`** dari output codegraph.
   Tanpa bukti → tulis `(belum terverifikasi)`.
4. **Jangan baca README sebagai bukti.** Boleh disebut sebagai klaim pembanding saja.
5. Repo tanpa kode (mis. hanya aset/README) → tulis 5 baris saja, akui apa adanya.
6. **Satu file per repo**, ditulis dengan `write` tool. Jangan gabungkan.

## Format tiap `<repo>.md`
```markdown
# <repo>

**Niche:** satu paragraf 2–4 kalimat: masalah yang dipecahkan, siapa targetnya,
posisinya di ekosistem (library / app / skill / contoh).

**Stack:** bahasa + framework + deps kunci (dari file yang terlihat di codegraph).

**Entry point:** `path:line` → peran.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| ... | ... | ... |

**Alur kerja singkat:** 3–6 langkah, sebutkan simbol/file tiap langkah.

**Yang menarik / gotcha:** 2–4 poin yang tidak kelihatan dari README
(pola desain, coupling, TODO, handler aneh, test yang kurang).

**Relevansi untuk Family Travel Co-Pilot:** 1–3 baris — adopsi / tiru / abaikan, alasan.
```

Panjang maksimal ~70 baris per file. Ringkas > lengkap.

## Evidence gate
Sebelum selesai, cek: `grep -c '\.\(ts\|tsx\|js\|jsx\|py\|go\|kt\|swift\|java\|rs\|dart\)' <file>`
harus ≥ 3 untuk repo berkode normal.
