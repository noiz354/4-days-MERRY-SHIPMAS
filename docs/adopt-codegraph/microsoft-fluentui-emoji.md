# microsoft-fluentui-emoji

**Niche:** Repositori **aset** emoji resmi Microsoft Fluent UI (gaya 3D/Color/Flat/High Contrast, varian skin tone) plus dua script Python untuk memvalidasi kelengkapan folder. Tidak ada aplikasi, library, atau komponen — konsumen memakai aset mentah atau paket CDN pihak ketiga.

**Stack:** Aset gambar (PNG/SVG) + `metadata.json` per emoji; Python 3 stdlib (`argparse`, `json`, `pathlib`) untuk `scripts/check_assets.py` dan `scripts/utils.py`. Bukan JS/TS.

**Entry point:** `scripts/check_assets.py:23` → `main()`, CLI `check_assets.py <assets-root>`.

**Modul inti:**
| Simbol | Lokasi | Peran |
|---|---|---|
| `main` | `scripts/check_assets.py:23-64` | Validasi tiap `metadata.json`: `unicode`, `unicodeSkintones`, folder skin tone, style |
| `SK_FOLDERS` | `scripts/check_assets.py:15-20` | Enam varian: Default/Light/Medium-Light/Medium/Medium-Dark/Dark |
| `styles` | `scripts/utils.py:22` | Empat style: `3D`, `Color`, `Flat`, `High Contrast` |
| `groups` | `scripts/utils.py:10-20` | Sembilan kategori emoji (Smileys, Travel & Places, dst.) |

**Alur kerja singkat:** iterasi `**/metadata.json` → cek `unicodeSkintones` diawali base unicode (`check_assets.py:41-46`) → pastikan semua folder skin tone ada → pastikan tiap style ada (High Contrast hanya di Default) (`:48-55`) → emoji tanpa skin tone harus tidak punya folder skin tone (`:59-63`).

**Yang menarik / gotcha:**
- Ini repo aset: codegraph hanya menemukan 2 file Python; seluruh nilai ada di file gambar yang tidak diindeks.
- Aturan "High Contrast hanya untuk Default" (`:51-52`) adalah konvensi desain yang tidak terlihat dari README.
- Script hanya memeriksa keberadaan folder, bukan isi/validitas gambar; `sys` diimpor tapi tidak dipakai (`:12`).

**Relevansi untuk Family Travel Co-Pilot:** Pakai asetnya (lisensi MIT untuk emoji) via paket seperti `@lobehub/fluent-emoji`; script validator bisa ditiru jika menyimpan aset internal. Tidak ada kode untuk diadopsi.
