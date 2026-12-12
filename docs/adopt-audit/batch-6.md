# Batch 6 — 3D Emoji & Telegram Cron

Digabung dari dua agen: bagian A (fluent-emoji, fluentui-emoji) lalu bagian B (Feed2040, grammY).

---

# Batch 6A — 3D Emoji (code-only audit)

Workspace: `/home/norman2/11-12-26-AGENT-STACK-48` · commit yang diaudit:
`lobehub-fluent-emoji` @ `7d3ffda`, `microsoft-fluentui-emoji` @ `1ffb34c7`.
Tidak ada `.codegraph/` di kedua repo → `rg` + `read` (sesuai brief). Semua angka
ukuran file di bawah **diukur** dengan `ls -l` / `find -printf %s` / `python3`,
bukan dari dokumen.

## lobehub-fluent-emoji

**License:** `adopt/lobehub-fluent-emoji/LICENSE#L1-L3` — MIT (`Copyright (c) 2023 LobeHub`),
dikonfirmasi `package.json` field `"license": "MIT"`.

### 1. Fakta Stack Aktual
| item | nilai | bukti |
|---|---|---|
| nama paket / versi | `@lobehub/fluent-emoji` `5.0.1` | `adopt/lobehub-fluent-emoji/package.json#L2-L3` |
| lisensi | `MIT` | `adopt/lobehub-fluent-emoji/LICENSE#L1-L3`, `package.json#L19` |
| build | `"build": "tsdown"` | `package.json#L40` |
| build aset statis | `"build:static": "tsx ./scripts/groupAnim.ts"` | `package.json#L41` |
| dev / start | `"dev": "lobedocs dev"`, `"start": "npm run dev"` | `package.json#L44`, `package.json#L60` |
| test | `"test": "vitest --passWithNoTests"` | `package.json#L62` |
| runtime deps | `@lobehub/emojilib ^1.0.0`, `emoji-regex ^10.6.0`, `url-join ^5.0.0` | `package.json#L88-L92` |
| peer deps | `react ^19.0.0`, `react-dom ^19.0.0` | `package.json#L135-L138` |
| dev React | `react ^19.2.3`, `react-dom ^19.2.3`, `@types/react ^19.2.7` | `package.json#L120-L122`, `#L102` |
| module format | ESM saja, `"main"/"module": "es/index.mjs"`, `"files": ["es"]` | `package.json#L22-L34` |
| tree-shaking flag | `"sideEffects": false` | `package.json#L21` |
| node engines | TIDAK DITEMUKAN DI KODE (tidak ada field `engines`) | `package.json#L1-L143` |
| Dockerfile | TIDAK ADA (library, bukan app) | — |
| paket aset terbit terpisah | `@lobehub/fluent-emoji-3d` `1.1.0`, `-flat` `1.1.0`, `-mono` `1.1.0`, `-modern` `1.0.0`, `-anim-1..4` `1.0.0`, masing-masing `"files": ["assets"]` | `packages/3d/package.json#L2-L22`, `packages/flat/package.json#L2-L22`, `packages/anim1/package.json#L2-L22` |
| CI rilis | `semantic-release` + `multi-semantic-release`, Node 26, bun install | `.github/workflows/release.yml#L27-L50` |

### 2. File Kode yang Dibaca Utuh
| path | baris | catatan |
|---|---|---|
| `src/index.ts` | 3 | seluruh public API (3 export) |
| `src/FluentEmoji/index.tsx` | 106 | komponen render + fallback |
| `src/getFluentEmojiCDN/index.tsx` | 31 | penyusun URL CDN |
| `src/getFluentEmojiCDN/utils.ts` | 60 | pemetaan emoji→path/pkg, ekstensi |
| `src/getEmojiByCharacter/index.ts` | 21 | util nama emoji (impor `emojilib/index.json`) |
| `src/FluentEmoji/demos/index.tsx` | 44 | contoh pemakaian semua `type` |
| `src/getFluentEmojiCDN/demos/index.tsx` | 20 | contoh URL 5 gaya |
| `docs/components/Dashboard.tsx` | 83 | pemakaian nyata `<FluentEmoji>` + `getFluentEmojiCDN` |
| `docs/components/EmojiItem.tsx` | 73 | kartu galeri |
| `docs/components/VirtuosoGridList/index.tsx` | 28 | virtual grid |
| `docs/components/VirtuosoGridList/useScrollParent.ts` | 15 | hook |
| `docs/home/home.tsx` | 160 | landing |
| `docs/home/BentoGallery.tsx` | 144 | showcase 5 gaya |
| `docs/home/CodeShowcase.tsx` | 67 | contoh kode |
| `docs/home/FeatureSection.tsx` | 49 | klaim fitur di UI docs |
| `docs/home/emojis.ts` | 17 | daftar gaya |
| `docs/home/renderLink.tsx` | 9 | helper link |
| `scripts/groupAnim.ts` | 52 | pemecah paket anim 1–4 |
| `tsdown.config.ts` | 30 | build ESM `unbundle` |
| `tsconfig.json` | 22 | alias `@/*` |
| `package.json` | 143 | versi + scripts |
| 9 × `packages/*/package.json` | 27–28 tiap file | manifest paket aset (3d, flat, modern, mono, anim, anim1–4) |
| config: `eslint.config.mjs` 39, `prettier.config.mjs` 3, `stylelint.config.mjs` 3, `commitlint.config.mjs` 3, `.changelogrc.cjs` 3, `.releaserc.cjs` 31, `renovate.json` 13, `.npmrc` 11, `clean-package.config.js` 4, `pnpm-workspace.yaml` 6, `.bunfig.toml` 2, `.gitignore` 43, `.husky/*` 5, `.github/workflows/{release,test}.yml` | — | semua dibaca |

**Dikecualikan (bukan kode):** `packages/*/assets/**` = 3.391 WebP (3d), 3.391 WebP (anim), 3.259 SVG (flat), 3.283 SVG (modern; 10 nama file rusak — lihat jebakan), 1.791 SVG (mono) — binari; `*.mdx`, `README.md`, `CHANGELOG.md`, `AGENTS.md` (dilarang brief sebagai bukti); `public/robots.txt`; `.git/`; `.agents/skills/**`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)
Public API hanya tiga simbol, tidak ada lain:
`FluentEmoji` (default komponen), `getEmoji`/`getEmojiNameByCharacter`, `getFluentEmojiCDN`
(`adopt/lobehub-fluent-emoji/src/index.ts#L1-L3`).

Alur render `type="3d"`:
1. `<FluentEmoji emoji="🚀" />` → default `type='3d'`, `cdn='aliyun'`, `size=40`, `as='img'`
   (`src/FluentEmoji/index.tsx#L43-L54`).
2. `getFluentEmojiCDN(emoji,{cdn,type})` dipanggil dalam `useMemo`; hanya bila
   `type !== 'pure'` (`src/FluentEmoji/index.tsx#L60-L63`).
3. `genEmojiUrl` memilih ekstensi `webp` untuk `3d`/`anim`, `svg` untuk lainnya, lalu
   `path = assets/<codepoints>.webp`, `pkg = @lobehub/fluent-emoji-3d`
   (`src/getFluentEmojiCDN/utils.ts#L25-L40`).
4. `emojiToUnicode` = `[...emoji].map(cp).join('-')` — tidak menambah/menghapus U+FE0F
   (`src/getFluentEmojiCDN/utils.ts#L8-L10`).
5. URL dirakit: `https://registry.npmmirror.com/<pkg>/latest/files/<path>` atau
   `https://unpkg.com/<pkg>@latest/<path>` (`src/getFluentEmojiCDN/index.tsx#L18-L21`).
6. Dirender sebagai `<img src=... alt=emoji width={size} height={size} loading="lazy">`
   (`src/FluentEmoji/index.tsx#L87-L97`).
7. `onError` → `setLoadingFail(true)` → render karakter emoji native di `<div>` berukuran
   sama (`src/FluentEmoji/index.tsx#L65-L85`, `#L98-L101`).

```mermaid
flowchart LR
  A["<FluentEmoji emoji='🚀' type='3d' size=40>"] --> B[genEmojiUrl]
  B --> C["path=assets/1f680.webp<br/>pkg=@lobehub/fluent-emoji-3d"]
  C --> D{"cdn?"}
  D -->|aliyun| E["registry.npmmirror.com/<pkg>/latest/files/..."]
  D -->|unpkg| F["unpkg.com/<pkg>@latest/..."]
  E --> G["<img loading=lazy onError>"]
  F --> G
  G -->|404/gagal| H["fallback: karakter emoji native"]
```

**Tidak ada runtime 3D.** Tidak ada `three`, `@react-three/*`, Lottie, sprite sheet, canvas,
maupun shader di dependencies (`package.json#L88-L92`) atau di `src/**`. Aset `3d` adalah
WebP raster 256×256 hasil render (diukur: `packages/3d/assets/1f680.webp` = 5.336 B,
VP8X/ALPH/VP8; `1f600.webp` = 5.792 B). "3D" hanya nama **gaya aset**, bukan geometri.

**Animasi:** tidak ada prop `animated` (TIDAK DITEMUKAN DI KODE — `FluentEmojiProps` di
`src/FluentEmoji/index.tsx#L8-L41` hanya `as,cdn,emoji,ref,size,type,unoptimized`).
Animasi = `type="anim"` → file **animated WebP**: `packages/anim/assets/1f600.webp`
mengandung chunk `VP8X, ANIM, ANMF×56` (diukur), rata-rata 216.330 B/file
(total 733.576.698 B / 3.391 file). Biaya payload anim ≈ 41× gaya `3d` (rata-rata 5.222 B).

**Tree-shaking aset:** tidak ada satu pun `import` file aset di `src/**` — hanya string
path `assets/${...}` di `src/getFluentEmojiCDN/utils.ts#L31,L37,L43,L49,L55`, jadi tidak
ada aset yang bisa masuk bundle. Yang tetap ikut bila barrel root dipakai:
`src/index.ts#L2` → `src/getEmojiByCharacter/index.ts#L5` mengimpor statis
`@lobehub/emojilib/index.json` (satu JSON map emoji→nama). Ukuran JSON itu tidak bisa
diukur di sini karena paket tidak di-vendor (`node_modules/` tidak ada) →
TIDAK DITEMUKAN DI KODE. `sideEffects:false` (`package.json#L21`) + `unbundle:true`
(`tsdown.config.ts#L29`) membuat `import { FluentEmoji }` bisa memangkas jalur itu.

### 4. Blueprint Adopsi
**Copy-Paste Ready**
- Paket utuh: `@lobehub/fluent-emoji@5.0.1` → `<FluentEmoji emoji="🧳" size={40} type="3d" />`
  (`src/FluentEmoji/index.tsx#L43-L54`). Asumsi versi: React/ReactDOM `^19` (`package.json#L135-L138`).
  Tidak ada aset yang dibundel; setiap ikon = 1 HTTP GET ke CDN.
- Copy 3 file tanpa paket: `src/FluentEmoji/index.tsx` + `src/getFluentEmojiCDN/index.tsx` +
  `src/getFluentEmojiCDN/utils.ts`; ganti `url-join` (satu-satunya dep di jalur ini) dengan
  template string, dan jangan re-export `getEmojiByCharacter` supaya `emojilib` tidak ikut.
- Untuk "beberapa ikon" saja (kasus travel app): **tidak perlu paket sama sekali** — salin
  `packages/3d/assets/<codepoint>.webp` ke `public/emoji/` lalu `<Image src="/emoji/1f9f3.webp"
  width={40} height={40} alt="🧳" />`. Terbukti byte-identik dengan yang dilayani CDN
  (unpkg `1f680.webp` = 5.336 B = file lokal).

**Perlu Adaptasi**
- Bila memakai `as={next/image}`: `src` eksternal butuh `images.remotePatterns` untuk
  `unpkg.com` / `registry.npmmirror.com` — konfigurasi Next tidak ada di repo ini
  (TIDAK DITEMUKAN DI KODE); alternatifnya prop `unoptimized` yang memang diteruskan
  (`src/FluentEmoji/index.tsx#L96`).
- `unoptimized` diteruskan ke elemen apa pun; dengan `as='img'` default ia jadi atribut DOM
  asing (bukan error, tapi HTML tidak valid).
- `ref` diperlakukan sebagai prop biasa (`src/FluentEmoji/index.tsx#L26,L44`) → hanya React 19.
- `'use client'` ada di komponen dan **wajib** dipertahankan saat build; `tsdown` memakai
  `unbundle:true` justru untuk itu (`tsdown.config.ts#L17-L21`). Kalau menyalin manual ke
  Next App Router, taruh file di komponen client.

**Jebakan / Hidden Dependency / Mismatch**
- **URL memakai `@latest`, bukan versi pin** (`src/getFluentEmojiCDN/index.tsx#L19,L21`) →
  rilis paket aset berikutnya bisa mengubah/menghapus path dan ikon mati diam-diam jadi
  emoji native (fallback `onError`, `#L98-L101`).
- **MISMATCH: klaim "helper `getEmojiByCharacter()`"** (`docs/open-source-adoption-research.md#L175`)
  → tidak ada export bernama itu; yang ada `getEmoji` dan `getEmojiNameByCharacter`
  (`src/index.ts#L2`, `src/getEmojiByCharacter/index.ts#L9,L16`). `getEmojiByCharacter`
  hanya nama folder.
- **MISMATCH: klaim "tambah `transpilePackages: ['@lobehub/fluent-emoji']`"**
  (`docs/open-source-adoption-research.md#L174`) → hanya muncul di `README.md#L61`; artefak
  yang diterbitkan sudah ESM jadi (`"files": ["es"]`, `package.json#L32-L34`) dan
  `'use client'` sudah dipertahankan saat build (`tsdown.config.ts#L17-L30`), jadi tidak ada
  TypeScript mentah yang perlu ditranspile. Tidak ada `next.config.*` di repo ini.
- **Klaim "100% plug-and-play"** (`open-source-adoption-research.md#L172`) → VERIFIED untuk
  "tidak membundel aset", tapi butuh jaringan ke `unpkg.com`/`registry.npmmirror.com` saat
  runtime; tidak ada cache/self-host di kode.
- **MISMATCH kepemilikan tampilan "3D"**: yang dirender adalah `<img>` WebP 256×256
  (`src/FluentEmoji/index.tsx#L87-L103`), bukan objek 3D.
- **404 karena variation selector**: `emojiToUnicode` tidak menormalkan U+FE0F
  (`src/getFluentEmojiCDN/utils.ts#L8-L10`); di `packages/3d/assets/` hanya ada
  `2708-fe0f.webp`, tidak ada `2708.webp` (diukur) → `✈` tanpa VS16 = 404 → fallback native.
- `genEmojiUrl` tidak punya cabang `default` (`src/getFluentEmojiCDN/utils.ts#L28-L59`) →
  `undefined` bila `type` di luar union (hanya bisa terjadi lewat cast/JS).
- CDN npmmirror mengembalikan `302` ke URL berversi (`.../fluent-emoji-3d/1.1.0/files/...`),
  diukur `curl -L` → `200 5336 image/webp`. Latensi di luar CN tidak diukur.
- **Bug aset nyata (diukur):** 10 file di `packages/modern/assets/` kehilangan titik ekstensi
  (`1f446svg`, `1f447svg`, `1f448svg`, `1f449svg`, `1f466svg`, `1f476svg`, `1f47csvg`,
  `1f931svg`, `1f9d1-200d-1f3a8svg`, `1f9d1-200d-1f680svg`) → `type="modern"` untuk emoji itu
  pasti 404. `packages/3d/assets/` bersih (0 file tanpa ekstensi), jadi gaya `3d` tidak terpengaruh.
- Tidak ada secret/URL internal; tidak ada environment variable.

**Klaim riset → status**
| klaim | status | bukti |
|---|---|---|
| C26a `getFluentEmojiCDN` ada | VERIFIED | `src/index.ts#L3`, `src/getFluentEmojiCDN/index.tsx#L26-L31` |
| C26b `getEmojiByCharacter` diekspor | MISMATCH | export sebenarnya `getEmoji`, `getEmojiNameByCharacter` (`src/index.ts#L2`) |
| C26c `type="3d"` via CDN | VERIFIED | `src/getFluentEmojiCDN/utils.ts#L35-L39` + `index.tsx#L18-L21` |
| C26d `transpilePackages` wajib | TIDAK DITEMUKAN DI KODE | hanya `README.md#L61`; tidak ada `next.config.*`, artefak sudah ESM (`package.json#L32-L34`) |
| "tidak membundel ribuan PNG/WebP" (`research#L172`) | VERIFIED | 0 `import` aset di `src/**`; hanya string path (`utils.ts#L31`) |
| `<FluentEmoji emoji size={48} type="3d"/>` (`research#L175`) | VERIFIED | `src/FluentEmoji/index.tsx#L8-L41,L43-L54` |
| MIT / AS-IS (`adopt-cross-check.md#L33`) | VERIFIED | `LICENSE#L1-L3`, `package.json#L19` |

### 5. Environment Variables & External Requirements
| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | `rg 'process\.env\|import\.meta\.env'` atas `src/`, `packages/`, `scripts/` = 0 hit |

Eksternal: HTTPS ke `unpkg.com` atau `registry.npmmirror.com` (default `aliyun`,
`src/FluentEmoji/index.tsx#L18,L49`); React + ReactDOM 19; tidak ada port, DB, atau hardware.

**VERDICT: ADOPT WITH ADAPTATION** — MIT, komponen 106 baris, aset tidak pernah masuk bundle;
tapi "3D" = WebP pra-render 5 KB dan URL-nya `@latest` tanpa pin, jadi untuk beberapa ikon
lebih aman salin file WebP-nya dan render dengan `next/image`.
File paling berguna: `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx` (seluruh logika
render + fallback, 106 baris).

## microsoft-fluentui-emoji

**License:** `adopt/microsoft-fluentui-emoji/LICENSE#L1-L3` — MIT (`Copyright (c) Microsoft Corporation.`).
Tidak ada file lisensi lain: `rg -ni 'cc-by|creative commons|license' --glob '!assets/**'` hanya
menemukan `LICENSE` itu sendiri (0 hit CC-BY). Ketentuan lisensi khusus untuk **aset emoji**
(di luar MIT repo): TIDAK DITEMUKAN DI KODE.

### 1. Fakta Stack Aktual
| item | nilai | bukti |
|---|---|---|
| bahasa | Python 2 file saja, 0 file TS/JS | `scripts/check_assets.py`, `scripts/utils.py` (satu-satunya kode) |
| package.json / pyproject / requirements | TIDAK ADA | `rg --files -g '*.json' -g '!assets/**'` = 0 hasil |
| build script | TIDAK ADA pipeline build/optimize; hanya **validator** aset | `scripts/check_assets.py#L23-L71` |
| entry script | `python check_assets.py <assets_path>` (argparse posisional `assets`) | `scripts/check_assets.py#L24-L28` |
| exit code | `1` bila ada error, `0` bila bersih | `scripts/check_assets.py#L71-L75` |
| grup emoji resmi | 9 grup, `Travel & Places` termasuk | `scripts/utils.py#L10-L19` |
| gaya aset | `styles = ["3D", "Color", "Flat", "High Contrast"]` | `scripts/utils.py#L21` |
| folder skintone | `Default, Light, Medium-Light, Medium, Medium-Dark, Dark` | `scripts/check_assets.py#L15-L20` |
| Dockerfile / server | TIDAK ADA (repo aset, bukan app) | — |
| jumlah folder emoji | 1.595 (diukur: `ls assets` = 1.595 entri) | — |
| file 3D | 3.145 PNG, total 109.747.360 B, rata-rata 34.896 B, 256×256 (diukur) | — |
| file gaya lain | 3.145 SVG (Color), 3.145 SVG (Flat), 1.595 SVG (High Contrast) (diukur) | — |
| grup Travel & Places | 218 emoji (dihitung dari `assets/*/metadata.json`) | — |

### 2. File Kode yang Dibaca Utuh
| path | baris | catatan |
|---|---|---|
| `scripts/check_assets.py` | 75 | seluruh validasi aset |
| `scripts/utils.py` | 21 | konstanta `groups`, `styles` |
| `assets/Rocket/metadata.json` | 18 | schema tanpa skintone |
| `assets/1st place medal/metadata.json` | 20 | schema + `glyphAsUtfInEmoticons` |
| `assets/Person fairy/metadata.json` | 28 | schema + `unicodeSkintones` |
| `assets/Grinning squinting face/metadata.json` | 25 | satu-satunya dengan field `comments` |
| `LICENSE` | 21 | MIT |
| `README.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `SUPPORT.md`, `.gitignore` | 25 / 4 / 69 / 8 / 60 | konteks lisensi & repo, bukan bukti perilaku |

**Dikecualikan:** `assets/**` (1.595 folder; 12.625 file = 3.145 PNG + 7.885 SVG + 1.595
`metadata.json`) — binari; `art/readme_banner.webp`; semua `metadata.json` lain dibaca **secara skema** lewat
agregasi Python (semua 1.595 file di-parse untuk menghitung field), bukan dibaca baris demi
baris — detail per file hanya berbeda nilai.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)
Tidak ada runtime. Satu-satunya eksekusi adalah validator:

1. `argparse` menerima path root aset (`scripts/check_assets.py#L24-L28`).
2. `rglob("**/metadata.json")` → tiap folder emoji dibaca JSON-nya
   (`scripts/check_assets.py#L32-L35`).
3. `unicode` dipotong spasi pertama jadi basis (`ucbase`), lalu `unicodeSkintones` dibaca
   (`scripts/check_assets.py#L37-L39`).
4. Jika `unicodeSkintones` ada: setiap varian harus mulai dengan `ucbase`
   (`#L43-L46`), lalu **setiap** folder skintone wajib ada dan berisi semua `styles`,
   kecuali `High Contrast` yang hanya wajib di `Default`
   (`scripts/check_assets.py#L47-L58`).
5. Jika tidak ada: folder skintone **tidak boleh** ada, dan keempat folder gaya wajib ada
   (`scripts/check_assets.py#L59-L69`).
6. Kumpulan error → `return 1` (`scripts/check_assets.py#L71-L75`).

```mermaid
flowchart TD
  A["assets/*/metadata.json"] --> B{"ada unicodeSkintones?"}
  B -->|ya| C["folder Default/Light/Medium-Light/Medium/Medium-Dark/Dark<br/>× 4 styles (High Contrast hanya Default)"]
  B -->|tidak| D["hanya folder 3D/Color/Flat/High Contrast"]
  C --> E{"varian diawali unicode base?"}
  E -->|tidak| F[exit 1]
  D --> G{"ada folder skintone nyasar?"}
  G -->|ya| F
  C --> H[exit 0]
  D -->|tidak| H
```

**Skema metadata (field nyata, diagregasi dari 1.595 file):**
`cldr` (1.595), `fromVersion` (1.595), `glyph` (1.595), `group` (1.595), `keywords` (1.595),
`tts` (1.595), `unicode` (1.595), `mappedToEmoticons` (1.546), `glyphAsUtfInEmoticons` (1.350),
`unicodeSkintones` (310), `comments` (1).
Contoh lengkap: `assets/Rocket/metadata.json#L1-L18`; varian emoticon:
`assets/1st place medal/metadata.json#L5-L7,L15-L17`; skintone:
`assets/Person fairy/metadata.json#L19-L27`; komentar satu-satunya:
`assets/Grinning squinting face/metadata.json#L3-L7`.

**Bagaimana 3D vs flat vs high-contrast di-key:** bukan lewat field metadata, tapi lewat
**struktur folder** `<Nama Emoji>/<Style>/<file>.png|svg`, dengan daftar style hard-coded
`["3D","Color","Flat","High Contrast"]` (`scripts/utils.py#L21`) dan divalidasi di
`scripts/check_assets.py#L47-L58`. Varian warna kulit menambah satu level folder di atas
style: `<Nama Emoji>/<Skintone>/<Style>/<file>` (`scripts/check_assets.py#L48-L55`), dan
level itu **hanya** ada bila metadata punya `unicodeSkintones`
(`scripts/check_assets.py#L59-L64`) — terverifikasi pada `assets/Person fairy/Default/3D/person_fairy_3d_default.png`
vs `assets/Rocket/3D/rocket_3d.png`.
Konvensi nama file (`lowercase`, spasi→`_`, suffix `_3d`, `_default`, `_medium-light`)
**tidak dihasilkan oleh kode mana pun** — `check_assets.py` tidak memeriksa nama file
(TIDAK DITEMUKAN DI KODE); pola hanya teramati dari nama file di disk.

### 4. Blueprint Adopsi
**Copy-Paste Ready**
- Aset 3D siap pakai: `adopt/microsoft-fluentui-emoji/assets/<Nama Emoji>/3D/<nama>_3d.png`.
  Untuk travel app (contoh terverifikasi ada): `assets/Rocket/3D/rocket_3d.png` (36.274 B),
  `assets/Luggage/3D/luggage_3d.png` (31.625 B), plus `Airplane`, `Airplane departure`,
  `Airplane arrival`, `Beach with umbrella`, `World map`, `Map of japan` (terdaftar di
  `assets/`, grup `Travel & Places`, 218 emoji).
- Metadata untuk mencari/menamai: `assets/<Nama Emoji>/metadata.json` — `glyph` memberi
  karakter Unicode, `unicode` memberi codepoint, `group`/`keywords` untuk pencarian
  (`assets/Rocket/metadata.json#L4,L8-L12,L17`).
- Lisensi: sertakan `LICENSE` (MIT, `LICENSE#L1-L3`).

**Perlu Adaptasi**
- PNG 256×256 tanpa kompresi modern: rata-rata 34.896 B/ikon. Konversi ke WebP dulu —
  hasil ukur di repo sebelah: `1f680.webp` = 5.336 B untuk artwork yang sama (≈6,8× lebih
  kecil). Kalau tidak mau mengonversi, ambil WebP-nya langsung dari
  `lobehub-fluent-emoji/packages/3d/assets/`.
- Nama file tidak bisa diturunkan dari metadata dengan kode yang ada (tidak ada fungsi
  pemetaan); harus dicari manual per folder atau dibuat pemetaan sendiri dari
  `metadata.json#unicode` → nama file.

**Jebakan / Hidden Dependency / Mismatch**
- **Tidak ada build/optimize script**: hanya `check_assets.py`/`utils.py`
  (`rg --files scripts/` = 2 file). "Build script behaviour" = validasi konsistensi
  folder/metadata, bukan generasi aset.
- **Tidak ada file lisensi aset terpisah**: satu-satunya `LICENSE` adalah MIT untuk repo
  (`LICENSE#L1-L3`); pernyataan CC-BY atau ketentuan khusus aset TIDAK DITEMUKAN DI KODE.
  Karena MIT menutupi isi repo, aset ikut MIT — tapi atribusi Microsoft tetap wajib
  (klausa copyright, `LICENSE#L10-L13`).
- **Rujukan menggantung**: metadata menyebut `../skype-unique/laugh`
  (`assets/Grinning squinting face/metadata.json#L6`) padahal direktori itu tidak ada di
  repo (diukur). Jangan mengandalkan field `comments`.
- **MISMATCH: klaim "duplikat aset dari #8" (lobehub), SKIP** (`docs/adopt-cross-check.md#L37`)
  → bukan duplikat byte: 3.145 PNG @256×256 di sini vs 3.391 WebP @256×256 di lobehub;
  overlap berdasarkan codepoint ternormalisasi 2.998/3.118 = 96,2% (diukur Python). Sisa
  perbedaan = encoding keycap/variation-selector (`0023` vs `0023-fe0f-20e3`). Isi artwork
  sama; **format dan penamaan beda**.
- **MISMATCH kecil: klaim "aset 3D MIT, metadata JSON"** (`docs/adopt-audit/_CLAIMS.md#L34`)
  → MIT hanya dinyatakan di `LICENSE` (tidak ada per-file header), dan "metadata JSON" benar
  (`assets/*/metadata.json`), tapi tidak ada skema/schema file formal — TIDAK DITEMUKAN.
- Tidak ada URL/CDN, tidak ada secret, tidak ada dependency eksternal. Repo ini offline murni.

**Klaim riset → status**
| klaim | status | bukti |
|---|---|---|
| C27a aset 3D berlisensi MIT | VERIFIED (MIT repo) | `LICENSE#L1-L3`; lisensi aset terpisah TIDAK DITEMUKAN DI KODE |
| C27b metadata JSON | VERIFIED | 1.595 × `assets/<nama>/metadata.json` (`assets/Rocket/metadata.json#L1-L18`) |
| "duplikat aset dari #8, SKIP" (`adopt-cross-check.md#L37`) | MISMATCH | 3.145 PNG vs 3.391 WebP, overlap codepoint 96,2% (diukur) — artwork sama, file tidak identik |
| "build script" (diasumsikan ada pipeline) | TIDAK DITEMUKAN DI KODE | hanya `check_assets.py` (validator) + `utils.py` (konstanta) |

### 5. Environment Variables & External Requirements
| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | `rg 'os\.environ\|getenv' scripts/` = 0 hit |

Eksternal: tidak ada. Butuh Python 3 + modul standar (`argparse, json, pathlib, csv, sys`)
saja (`scripts/check_assets.py#L9-L13`, `scripts/utils.py#L3-L4`). Tidak ada port/DB/hardware.
Satu-satunya "ketergantungan" adalah cakram: 12.625 file di `assets/`.

**VERDICT: ADOPT WITH ADAPTATION** — MIT dan metadata-nya bersih, tapi aset 3D-nya PNG
256×256 ~35 KB tanpa pipeline build, jadi konversi ke WebP (atau ambil WebP dari lobehub)
sebelum dipakai di UI.
File paling berguna: `adopt/microsoft-fluentui-emoji/assets/Rocket/metadata.json` sebagai
pola schema, dan `assets/Rocket/3D/rocket_3d.png` sebagai aset.

## Batch 6A — Ringkasan
| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| lobehub-fluent-emoji | ADOPT WITH ADAPTATION | MIT (`LICENSE#L1-L3`) | URL CDN pakai `@latest` (tanpa pin) + "3D" hanya WebP pra-render; 404 senyap → fallback emoji native | `src/FluentEmoji/index.tsx` |
| microsoft-fluentui-emoji | ADOPT WITH ADAPTATION | MIT (`LICENSE#L1-L3`), tanpa lisensi aset terpisah | PNG 256×256 rata-rata 34.896 B tanpa build pipeline; nama file tidak bisa diturunkan dari metadata | `assets/Rocket/metadata.json` + `assets/Rocket/3D/rocket_3d.png` |

---

# Batch 6B — Telegram Bot & Cron

Scope: `adopt/0xhav0c-Feed2040` (Next.js + Cron + Telegram) and `adopt/grammyjs-grammY`
(bot library). Target: Next.js App Router in Docker standalone, PostgreSQL + pgvector,
drizzle-orm, no separate worker process.

Rules applied: code only; no README/docs as behaviour evidence. No repo here has
`.codegraph/`, so `rg` + full-file reads are permitted by `_BRIEF.md` L3-L4.

---

## 0xhav0c-Feed2040

**License:** `LICENSE` (#L1) — `MIT License`, `Copyright (c) 2026 Feed2040`

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| name / version | `feed2040` / `1.0.0`, `"private": true` | `adopt/0xhav0c-Feed2040/package.json#L2-L5` |
| scripts | `dev: next dev`, `build: next build`, `start: next start`, `lint: eslint` | `adopt/0xhav0c-Feed2040/package.json#L6-L11` |
| next | `^16.2.4` | `adopt/0xhav0c-Feed2040/package.json#L28` |
| react / react-dom | `19.2.3` (pinned, no caret) | `adopt/0xhav0c-Feed2040/package.json#L32-L33` |
| telegraf | `^4.16.3` | `adopt/0xhav0c-Feed2040/package.json#L38` |
| prisma / @prisma/client / adapter-pg | `^7.7.0` (ketiganya) | `adopt/0xhav0c-Feed2040/package.json#L15-L16`, `#L55` |
| ioredis | `^5.6.1` | `adopt/0xhav0c-Feed2040/package.json#L24` |
| pg | `^8.18.0` | `adopt/0xhav0c-Feed2040/package.json#L31` |
| next-auth | `^5.0.0-beta.30` | `adopt/0xhav0c-Feed2040/package.json#L29` |
| zod | `^4.3.6` | `adopt/0xhav0c-Feed2040/package.json#L42` |
| node-cron | **tidak ada** di dependencies; hanya `@types/node-cron` di devDependencies | `adopt/0xhav0c-Feed2040/package.json#L44-L58` |
| output mode | `output: "standalone"` | `adopt/0xhav0c-Feed2040/next.config.ts#L4` |
| serverExternalPackages | `["pg", "@prisma/client", "@prisma/adapter-pg"]` | `adopt/0xhav0c-Feed2040/next.config.ts#L5` |
| base image runtime | `node:22-alpine`, `USER nextjs` (uid 1001), `ENTRYPOINT ["/sbin/tini", "--", "./docker-entrypoint.sh"]`, `CMD ["node", "server.js"]` | `adopt/0xhav0c-Feed2040/Dockerfile#L23`, `#L77`, `#L83-L84` |
| Postgres image | `pgvector/pgvector:pg16` | `adopt/0xhav0c-Feed2040/docker-compose.yml#L3` |
| container count | 3: `db`, `redis`, `app` (Redis adalah container terpisah) | `adopt/0xhav0c-Feed2040/docker-compose.yml#L1-L73` |
| tsconfig target | `ES2017`, `strict: true`, `moduleResolution: "bundler"`, path alias `@/* -> ./src/*` | `adopt/0xhav0c-Feed2040/tsconfig.json#L2-L6`, `#L24-L26` |

`vercel.json` / `vercel.ts`: **TIDAK DITEMUKAN DI KODE**. Seluruh tree tidak punya file
konfigurasi cron Vercel; penjadwalan dilakukan oleh skrip Node di dalam container
(`adopt/0xhav0c-Feed2040/docker-entrypoint.sh#L48-L54`).

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `package.json` | 59 | versi + scripts |
| `next.config.ts` | 27 | standalone, CSP, header keamanan |
| `tsconfig.json` | 34 | strict, alias `@/*` |
| `prisma/schema.prisma` | 382 | 21 model, semua tabel feed/telegram |
| `prisma/prisma.config.ts` | 12 | `defineConfig` + `migrations.path` |
| `src/instrumentation.ts` | 33 | **hanya** cek secret lemah; tidak menjalankan cron |
| `src/lib/prisma.ts` | 43 | `PrismaPg` + `pg.Pool(max:10)`, Proxy lazy |
| `src/lib/redis.ts` | 45 | `getRedis`, `cacheGet`, `cacheSet`, `cacheDel` — **cache saja** |
| `src/lib/rate-limit.ts` | 88 | `checkRateLimit` INCR+EXPIRE NX + fallback Map |
| `src/lib/cron-auth.ts` | 42 | `getCronSecret`, `verifyCronAuth`, `timingSafeCompare` |
| `src/lib/schedule.ts` | 63 | `latestDueSlot`, `previousSlotAt`, `shouldAttempt`, `recordFailedAttempt` |
| `src/lib/telegram/bot.ts` | 197 | `getBot` (cache 50, FIFO), `sendMessage`, `splitMessage`, `formatStructuredDigest` |
| `src/lib/telegram/digest-builder.ts` | 142 | `buildAndSendDigest` — kirim per-item, jeda 500 ms |
| `src/lib/rss/alerts.ts` | 234 | `runPostRefreshAlerts`, rule engine → `bot.telegram.sendMessage` |
| `src/app/api/telegram/webhook/route.ts` | 246 | dispatch `/start /stop /digest /help /status` manual |
| `src/app/api/cron/refresh/route.ts` | 118 | guard `refreshRunning` (in-process) |
| `src/app/api/cron/digest/route.ts` | 106 | claim `lastDigestSentDate` sebelum kirim |
| `src/app/api/cron/web-digest/route.ts` | 102 | dedup via `prisma.digest.count` |
| `src/app/api/cron/cleanup/route.ts` | 55 | retensi artikel |
| `src/app/api/internal/telegram-token/route.ts` | 35 | daftar token bot untuk poller |
| `src/app/api/settings/telegram/route.ts` | 112 | GET/PUT jadwal + reset `lastDigestSentDate` |
| `src/app/api/settings/telegram/connect-token/route.ts` | 38 | token `randomBytes(24)`, TTL 15 menit |
| `scripts/cron-refresh.js` | 132 | scheduler sebenarnya: `setTimeout`/`setInterval` |
| `scripts/telegram-poll.js` | 141 | long-polling worker → forward ke webhook |
| `Dockerfile` | 84 | multi-stage, standalone, salin node_modules runtime manual |
| `docker-compose.yml` | 73 | db + redis + app |
| `docker-entrypoint.sh` | 65 | tunggu DB, migrate, spawn 2 worker, `exec server.js` |
| `.env.example` | 27 | variabel yang didokumentasikan |

**Dikecualikan (dengan alasan):**

- `src/components/**` (59 file) dan `src/app/(dashboard)/**` (11 page) — UI React; tidak
  menyentuh Telegram/cron/DB-lock. Dikecualikan sesuai definisi integration surface.
- `src/app/api/**` sisanya (~60 route: AI, articles, feeds, opml, push, tags, fever, admin) —
  hanya 6 route yang ada di jalur cron/Telegram; sisanya CRUD/RSS yang bukan subjek batch ini.
- `prisma/migrations/**` (26 file) — mencerminkan `schema.prisma`; tidak dibaca ulang.
- `scripts/migrate.js`, `scripts/backup-db.sh`, `scripts/reset-password.js` — operasional,
  bukan jalur cron/Telegram.
- `public/**` (aset), `package-lock.json`.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

**3.1 Penjadwalan cron = proses Node terpisah di dalam container yang sama, bukan HTTP
scheduler dan bukan `instrumentation.ts`.**

1. `docker-entrypoint.sh` menunggu TCP DB, menjalankan `node /app/scripts/migrate.js`,
   lalu `node /app/scripts/cron-refresh.js &` dan `node /app/scripts/telegram-poll.js &`,
   lalu `exec "$@"` → `node server.js`.
   (`adopt/0xhav0c-Feed2040/docker-entrypoint.sh#L48-L65`)
2. `cron-refresh.js` mensyaratkan `CRON_SECRET` ≥16 char atau `process.exit(1)`.
   (`adopt/0xhav0c-Feed2040/scripts/cron-refresh.js#L6-L10`)
3. Tiga timer:
   - `setTimeout(runCycle, 30000)` lalu `runCycle` menjadwalkan dirinya sendiri dengan
     `setTimeout(runCycle, currentInterval * 60 * 1000)` → refresh feed.
   - `setInterval(checkDigest, 60000)` → `POST /api/cron/digest`.
   - `setInterval(checkWebBriefing, 60000)` → `POST /api/cron/web-digest`.
   - `setInterval(runCleanup, 60000)` dengan guard 24 jam di memori.
   (`adopt/0xhav0c-Feed2040/scripts/cron-refresh.js#L50-L62`, `#L90-L132`)
4. Semua panggilan membawa `Authorization: Bearer ${cronSecret}`.
   (`adopt/0xhav0c-Feed2040/scripts/cron-refresh.js#L33-L36`, `#L73-L76`)

**3.2 Otorisasi cron & webhook memakai SATU secret yang sama (`CRON_SECRET`), bukan
`secret_token` Telegram.**

`verifyCronAuth` menerima `Authorization: Bearer <CRON_SECRET>` **atau** header
`x-webhook-secret: <CRON_SECRET>`, keduanya `crypto.timingSafeEqual` setelah cek panjang.
(`adopt/0xhav0c-Feed2040/src/lib/cron-auth.ts#L25-L41`)
`getCronSecret` menolak secret <16 char dan daftar `WEAK_SECRETS`.
(`adopt/0xhav0c-Feed2040/src/lib/cron-auth.ts#L4-L23`)

**3.3 Anti-duplikasi: TIDAK ADA distributed lock. Tiga mekanisme, semuanya lokal-proses
atau optimistik di DB.**

| # | mekanisme | di mana | cakupan | sitasi |
|---|---|---|---|---|
| 1 | `let refreshRunning = false` → 409 bila sudah jalan | modul route refresh | per-proses, hilang saat restart | `src/app/api/cron/refresh/route.ts#L11`, `#L18-L21`, `#L115-L117` |
| 2 | `const inProgressUsers = new Set<string>()` | route digest & web-digest | per-proses | `src/app/api/cron/digest/route.ts#L8`, `#L33`, `#L56`, `#L91-L93`; `src/app/api/cron/web-digest/route.ts#L8`, `#L30-L33`, `#L88` |
| 3 | **claim slot di baris DB**: `telegramSettings.lastDigestSentDate = due.key` ditulis **sebelum** kirim, di-rollback bila gagal | route digest | lintas-proses (DB) tapi read-then-write tanpa transaksi/compare-and-set | `src/app/api/cron/digest/route.ts#L40`, `#L58-L63`, `#L80-L85`; kolom: `prisma/schema.prisma#L295` |
| 4 | dedup web-digest via `prisma.digest.count({source:"scheduled", createdAt >= slot-3min})` | route web-digest | lintas-proses, idempoten per slot | `src/app/api/cron/web-digest/route.ts#L12`, `#L46-L56` |
| 5 | `attempts = new Map()` + `RETRY_AFTER_MS=30min`, `MAX_ATTEMPTS=3` | `lib/schedule.ts` | per-proses, di-reset saat restart | `src/lib/schedule.ts#L43-L62` |

**Redis bukan lock.** `src/lib/redis.ts` hanya berisi `cacheGet`/`cacheSet`/`cacheDel`
(`GET`, `SET ... EX`, `SCAN`+`DEL`) — tidak ada `SET key val NX` / `SETNX` / Redlock di
seluruh repo. (`adopt/0xhav0c-Feed2040/src/lib/redis.ts#L17-L45`; grep `NX|SETNX` hanya
menemukan `expire(...,"NX")` di rate-limit, `src/lib/rate-limit.ts#L62`)

**3.4 Alur webhook Telegram (jalur yang dipakai produksi: long polling → forward internal).**

```mermaid
flowchart TD
  A[telegram-poll.js startPoller] -->|getUpdates timeout=25| B[Telegram API]
  B -->|Update[]| C[forwardToWebhook POST /api/telegram/webhook<br/>header x-webhook-secret]
  C --> D{verifyCronAuth}
  D -->|401| E[drop]
  D -->|ok| F[parse body.message: chat.id, from.id, text]
  F --> G{text prefix}
  G -->|/start TOKEN| H[AppSettings key telegram:connect:TOKEN]
  H --> I[upsert TelegramSettings userId/telegramUserId/chatId]
  G -->|/digest| J[buildAndSendDigest]
  G -->|/stop| K[isActive=false]
  J --> L[getBot userId -> Telegraf, bot.telegram.sendMessage]
  L --> M[api.telegram.org]
```

Bukti: `scripts/telegram-poll.js#L40-L53` (`forwardToWebhook`), `#L66-L90` (loop
`getUpdates`), `#L56-L61` (`deleteWebhook` agar polling bisa jalan);
`src/app/api/telegram/webhook/route.ts#L7-L23` (auth + parse manual), `#L31-L116`
(`handleStart`), `#L146-L183` (`handleDigest`), `#L226-L236` (dispatch).

Poller tidak memakai library: cuma `fetch` ke `https://api.telegram.org/bot<token>/getUpdates`.
(`adopt/0xhav0c-Feed2040/scripts/telegram-poll.js#L12`, `#L68`)

**3.5 Telegraf dipakai sebagai HTTP client, bukan sebagai framework.**

`getBot` hanya `new Telegraf(token)` lalu di-cache; tidak ada `bot.command()`,
`bot.on()`, `bot.launch()`, `bot.handleUpdate()`, atau `webhookCallback` di seluruh repo.
(grep `handleUpdate|webhookCallback|launch(|polling|setWebhook` → hanya kena
`scripts/telegram-poll.js` dan komentar di `Dockerfile#L45`)
Semua interaksi keluar lewat `bot.telegram.sendMessage(chatId, chunk, {...})`
(`src/lib/telegram/bot.ts#L44-L66`) dan `bot.telegram.getMe()` di route bot-info
(`src/app/api/settings/telegram/bot-info/route.ts#L19`).

**3.6 Alur digest harian (idempoten per slot, lintas-proses parsial).**

1. Ambil `telegramSettings {isActive:true}` + `user.aiSettings`. (`cron/digest#L20-L25`)
2. `latestDueSlot(scheduleTimes, tz, now)` → `{slot, at, key:"YYYY-MM-DD HH:MM"}`; skip
   bila `ts.lastDigestSentDate === due.key`. (`cron/digest#L36-L40`; `lib/schedule.ts#L17-L29`)
3. Bila web briefing dijadwalkan dalam 20 menit terakhir dan `digest` scheduled belum ada →
   `continue` (tunggu tick berikut). (`cron/digest#L12`, `#L46-L54`)
4. Tulis claim `lastDigestSentDate = due.key`, lalu `buildAndSendDigest({notBefore: previousSlotAt(...)})`.
   (`cron/digest#L58-L72`)
5. `buildAndSendDigest` cari `digest` hari itu (`source in web|scheduled|telegram`,
   `createdAt >= notBefore`), kalau kosong generate; lalu kirim header + N pesan item
   (jeda 500 ms) + footer. (`lib/telegram/digest-builder.ts#L80-L142`)
6. Gagal → `recordFailedAttempt`; kalau bukan `no-articles`, claim di-rollback ke nilai lama.
   (`cron/digest#L74-L86`)

### 4. Blueprint Adopsi

#### Copy-Paste Ready

| apa | path + symbol | kenapa kompatibel |
|---|---|---|
| Verifikasi cron constant-time + tolak secret lemah | `src/lib/cron-auth.ts#L4-L41` — `WEAK_SECRETS`, `getCronSecret`, `timingSafeCompare`, `verifyCronAuth` | Murni `next/server` + `node:crypto`; tidak bergantung Prisma/Redis. Jalan apa adanya di App Router (`NextRequest`). |
| Perhitungan slot "HH:MM" per timezone + catch-up sekali | `src/lib/schedule.ts#L17-L41` — `latestDueSlot`, `previousSlotAt` | Hanya import `@/lib/timezone` (pure); pola `key = "YYYY-MM-DD HH:MM"` dipakai sebagai natural key idempotensi di Postgres. |
| Idempotensi pengiriman via satu kolom klaim | `src/app/api/cron/digest/route.ts#L40-L85` + `prisma/schema.prisma#L295` (`lastDigestSentDate String?`) | Di drizzle jadi `lastDigestSentAt text` / `timestamp`; tanpa Redis. Rollback eksplisit saat gagal = pola yang benar. |
| Dedup "sudah dibuat untuk slot ini?" | `src/app/api/cron/web-digest/route.ts#L46-L56` (`digest.count` + `SLOT_EARLY_MARGIN_MS`) | Query count murni SQL. |
| Chunking pesan Telegram 4000 char + HTML escape + anchor hanya http(s) | `src/lib/telegram/bot.ts#L42-L108` — `MAX_MESSAGE_LENGTH=4000`, `splitMessage`, `esc`, `safeAnchor` | Framework-agnostik; ini justru bagian yang paling mahal kalau ditulis sendiri (Telegram 400 saat entity rusak). |
| Flow linking `/start <token>` | `src/app/api/telegram/webhook/route.ts#L31-L116` + `settings/telegram/connect-token/route.ts#L6-L30` | Token acak 24 byte, TTL 15 menit, disimpan di tabel settings, dihapus setelah dipakai (`#L109`). Berguna langsung untuk "ikat chat_id grup keluarga". |
| Cache sidebar Redis | `src/lib/redis.ts#L17-L45` | **Tidak** dipakai di target; lihat "Perlu Adaptasi". |

#### Perlu Adaptasi

**A. Redis → tidak ada Redis sama sekali di target (bukan "Redis lock → advisory lock").**

Redis di repo ini dipakai untuk dua hal saja, dan keduanya punya pengganti Postgres
langsung tanpa advisory lock:

1. Cache sidebar 30 detik: `cacheSet('sidebar:${userId}', response, 30)` /
   `cacheGet` / `cacheDel('sidebar:*')`.
   (`src/app/api/sidebar/route.ts#L15`, `#L93`; `src/app/api/cron/refresh/route.ts#L96`)
   → di target: hapus cache (query sidebar dengan index yang benar), atau
   `UNLOGGED TABLE sidebar_cache(user_id text primary key, payload jsonb, expires_at timestamptz)`.
2. Rate limit: `redis.multi().incr(k).expire(k, w, "NX").exec()` + `redis.ttl(k)`, fallback
   `Map` in-process.
   (`src/lib/rate-limit.ts#L57-L76`)
   → di target: satu tabel `rate_limit(key text primary key, count int, reset_at timestamptz)`
   dengan `INSERT ... ON CONFLICT DO UPDATE SET count = CASE WHEN reset_at <= now() THEN 1 ELSE count+1 END`.

Tidak ada `SETNX`/Redlock yang perlu diganti. Klaim di `docs/open-source-adoption-research.md`
L185-L186 ("ganti Redis lock dengan PostgreSQL Advisory Lock") mengasumsikan lock Redis yang
**tidak ada di kode**.

**B. Prisma → drizzle.** Permukaan yang harus ditulis ulang (semua query di jalur cron/Telegram):

| operasi | Prisma (sitasi) | drizzle equivalent |
|---|---|---|
| klaim slot | `telegramSettings.update({where:{id}, data:{lastDigestSentDate: due.key}})` `cron/digest#L60-L63` | `db.update(telegramSettings).set({lastDigestSentDate}).where(and(eq(id), ne(lastDigestSentDate, key)))` — **tambahkan `ne` agar benar-benar compare-and-set** |
| baca settings aktif | `findMany({where:{isActive:true}, include:{user:{include:{aiSettings:true}}}})` `cron/digest#L20-L25` | `db.select().from(telegramSettings).innerJoin(users).leftJoin(aiSettings)` |
| dedup digest | `digest.count({where:{userId, source, createdAt:{gte}}})` `cron/web-digest#L46-L52` | `db.select({n: count()})...` |
| link chat | `telegramSettings.upsert({where:{userId}})` `webhook#L94-L107` | `onConflictDoUpdate({target: telegramSettings.userId, set:{...}})` |
| token koneksi | `appSettings.findUnique/delete({where:{key}})` `webhook#L50-L52`, `#L109` | `db.select().from(appSettings).where(eq(key))`, `db.delete(...)` |

`schema.prisma` memakai `String[]` (Postgres array) di 6 tempat — `scheduleTimes`
(#L292), `briefingTimes` (#L224), `briefingCategories` (#L227), `keywords` (#L256),
`actions` (#L259), `summaryCategories` (#L294). Drizzle: `text("x").array()`.

**C. Scheduler: `scripts/cron-refresh.js` → in-process di Next.js.**

Di target tanpa worker terpisah, satu-satunya titik yang aman adalah
`instrumentation.ts` saat `NEXT_RUNTIME === "nodejs"` — dan **repo ini tidak melakukannya**
(`src/instrumentation.ts#L8-L33` hanya `console.warn`). Jadi bagian ini tidak bisa
di-copy; yang di-copy adalah *isi* route `/api/cron/*` + `schedule.ts`, bukan scheduler-nya.

Bentuk minimum untuk target (menggantikan `refreshRunning` yang per-proses):

```ts
// satu query, atomik, lintas-replika. Tidak butuh Redis.
const [{ locked }] = (await db.execute(sql`
  select pg_try_advisory_lock(hashtext('feed-refresh')) as locked`)).rows;
if (!locked) return new Response(null, { status: 409 });
try { /* kerja */ } finally { await db.execute(sql`select pg_advisory_unlock(hashtext('feed-refresh'))`); }
```

Catatan penting: `pg_try_advisory_lock` bersifat **per-session**. Dengan `pg.Pool`
(`src/lib/prisma.ts#L14-L19`) dua query bisa mendarat di koneksi berbeda, sehingga lock
tidak pernah dilepas atau salah dilepas. Pakai `pg_try_advisory_xact_lock` di dalam
`db.transaction()` (auto-release saat commit/rollback), atau `pool.connect()` + satu client
untuk seluruh durasi job.

**D. Otorisasi webhook.** Ganti header `x-webhook-secret` dengan header resmi Telegram
`X-Telegram-Bot-Api-Secret-Token` supaya webhook publik benar-benar bisa dipakai
(lihat Jebakan E1). Tetap pakai `timingSafeEqual`.

#### Jebakan / Hidden Dependency / Mismatch

- **E1 — Webhook publik tidak bisa dipakai sebagaimana dikirim.** Route mensyaratkan
  `Authorization: Bearer CRON_SECRET` atau `x-webhook-secret`; Telegram tidak pernah
  mengirim keduanya, jadi `setWebhook` ke route ini akan selalu 401.
  (`src/app/api/telegram/webhook/route.ts#L8-L10`; `src/lib/cron-auth.ts#L30-L38`)
  Kompensasinya adalah poller internal yang menyuntikkan header itu
  (`scripts/telegram-poll.js#L44-L48`, `#L56-L61`). Konsekuensi: `TIDAK DITEMUKAN DI KODE`
  pemakaian `secret_token` / `setWebhook` sama sekali.
- **E2 — MISMATCH: "Cron Worker + task lock + distributed lock".** Realitas: tidak ada
  distributed lock. Guard = boolean modul (`cron/refresh#L11`), `Set` modul
  (`cron/digest#L8`), `Map` modul (`lib/schedule.ts#L45`), dan satu tulisan klaim DB
  (`cron/digest#L60-L63`). Boolean/Set/Map hilang setiap restart dan tidak dibagi antar
  replika → pada 2 replika, refresh bisa jalan dobel.
- **E3 — MISMATCH: "Redis dipakai untuk lock".** Redis = cache sidebar + rate limit
  (`src/lib/redis.ts#L17-L45`, `src/lib/rate-limit.ts#L51-L76`). Cross-check
  `docs/adopt-cross-check.md#L15` ("Aktual: Prisma, Telegraf, ioredis") **VERIFIED** untuk
  faktanya, tetapi implikasi "pola lock bisa diambil" menyesatkan: yang bisa diambil adalah
  *pola klaim slot di DB*, dan itu sudah di Postgres sejak awal.
- **E4 — Klaim slot bukan compare-and-set.** `update` menulis tanpa syarat
  `lastDigestSentDate != due.key`, jadi dua request yang lolos cek `#L40` bersamaan
  sama-sama menulis dan sama-sama mengirim. Aman hanya karena cron `setInterval` tunggal
  (`scripts/cron-refresh.js#L128`). Jangan di-copy apa adanya untuk multi-replika.
- **E5 — `latestDueSlot` catch-up tanpa batas.** Slot paling akhir hari itu dipakai berapa
  pun terlambatnya; komentar menyatakan "late runs catch up once"
  (`src/lib/schedule.ts#L12-L16`), dan tidak ada batas umur slot. Untuk alert T-45/15/5
  (yang harus *tidak* dikirim kalau sudah lewat), ini harus diganti: hanya kirim bila
  `now - due.at < window`.
- **E6 — Token bot per-user.** `UserApiKeys.telegramBotToken` (`schema.prisma#L277`)
  dienkripsi/disimpan per user, dan poller menjalankan **satu loop per token**
  (`scripts/telegram-poll.js#L99-L114`). Target single-bot tidak butuh ini; jangan bawa.
- **E7 — `MAX_BOT_CACHE = 50` + FIFO eviction tanpa `close()`.** Setiap `new Telegraf(token)`
  membuat instance; eviction hanya `botCache.delete` (`src/lib/telegram/bot.ts#L5-L29`).
  Untuk satu bot tidak masalah; untuk banyak token, koneksi tidak ditutup.
- **E8 — Digest dikirim sebagai N pesan** (header + 1 pesan/item + footer) dengan jeda
  500 ms (`src/lib/telegram/digest-builder.ts#L120-L135`). 10 item = 12 panggilan API.
  Rate limit Telegram grup ~20 pesan/menit → digest besar bisa kena 429. Tidak ada retry
  429 di `sendMessage` (`src/lib/telegram/bot.ts#L53-L65`).
- **E9 — Daftar `COPY node_modules` manual dan sudah melenceng dari komentarnya.**
  Komentar menyebut `telegraf` (`Dockerfile#L45`) tetapi tidak ada satu pun baris
  `COPY ... /node_modules/telegraf` di `Dockerfile#L46-L72`. Ini bukti daftar itu
  dipelihara tangan; jangan di-copy, pakai `output: "standalone"` + `npm ci --omit=dev`
  di stage runner (paket yang tidak ter-trace standalone akan gagal `Cannot find module`).
- **E10 — `scripts/*.js` dijalankan dari container yang sama** tapi tidak ada healthcheck
  untuk worker (`docker-entrypoint.sh#L48-L54`); kalau `cron-refresh.js` mati, container
  tetap `healthy` (`Dockerfile#L80-L81` hanya cek `/api/health`).
- **E11 — `@types/node-cron` ada di devDependencies tanpa `node-cron`**
  (`package.json#L48`). Sisa rencana yang tidak jadi; jangan disimpulkan repo ini memakai
  `node-cron`.
- **E12 — CSP `connect-src 'self'`** (`next.config.ts#L21`) memblokir `fetch` browser ke
  `api.telegram.org`. Tidak masalah karena semua panggilan Telegram terjadi di server,
  tapi jangan pindahkan logika bot ke client component.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `DATABASE_URL` | `src/lib/prisma.ts#L10`; `prisma/prisma.config.ts#L10` | ya | tanpa ini `createPrismaClient` throw |
| `CRON_SECRET` | `src/lib/cron-auth.ts#L13`; `scripts/cron-refresh.js#L6`; `scripts/telegram-poll.js#L7` | ya (≥16 char) | dipakai untuk cron **dan** header webhook |
| `NEXTAUTH_SECRET` | `src/instrumentation.ts#L10` | ya (diperingatkan) | hanya warning, tidak throw |
| `REDIS_URL` | `src/lib/redis.ts#L6` | tidak | tanpa ini cache & rate-limit jatuh ke memori |
| `ENCRYPTION_SALT` | `src/instrumentation.ts#L26` | tidak | warning bila kosong |
| `NEXT_RUNTIME` | `src/instrumentation.ts#L9` | framework | guard `nodejs` |
| `PORT` | `scripts/cron-refresh.js#L11`; `scripts/telegram-poll.js#L6` | tidak | default 3000; worker memanggil `http://localhost:<PORT>` |
| `REFRESH_INTERVAL_MINUTES` | `scripts/cron-refresh.js#L12` | tidak | default 15 |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `TELEGRAM_BOT_TOKEN` | `src/app/api/settings/keys/route.ts#L51-L53` | tidak | fallback bila key tidak diisi di DB |
| `OPENAI_BASE_URL` / `OPENAI_MODEL` | `src/lib/ai/provider.ts#L71`, `#L41` | tidak | override provider |
| `VAPID_SUBJECT` | `src/lib/push.ts#L10` | tidak | web-push |
| `NODE_ENV` | `src/lib/prisma.ts#L23` | framework | level log Prisma |

Eksternal: Postgres 16 + `pgvector` (`docker-compose.yml#L3`), Redis 7
(`#L22-L25`) **opsional secara kode** tapi `depends_on: service_healthy`
(`#L51-L52`) membuatnya wajib secara compose, dan `https://api.telegram.org`
(`scripts/telegram-poll.js#L12`). Port: 3000. Worker memanggil dirinya sendiri lewat
loopback, jadi `localhost` harus resolve di dalam container.

### VERDICT: ADOPT WITH ADAPTATION
Pola `cron-auth.ts` + `schedule.ts` + klaim slot DB adalah inti yang layak diambil, tetapi
klaim riset tentang lock Redis/advisory lock salah dan scheduler-nya bukan in-process
sehingga harus diganti `instrumentation.ts` + advisory xact lock.
File paling berguna: `adopt/0xhav0c-Feed2040/src/lib/telegram/bot.ts` (chunking + escaping
+ `safeAnchor`, dipakai ulang apa adanya).

---

## grammyjs-grammY

**License:** `LICENSE` (#L1) — `MIT License`, `Copyright (c) 2021-2024 KnorpelSenf`;
`package.json` juga menyatakan `"license": "MIT"`

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| package name / version | `grammy` / `1.48.0` | `adopt/grammyjs-grammY/package.json#L2-L4` |
| bentuk repo | **satu paket npm**, bukan monorepo: tidak ada `workspaces`, tidak ada direktori `packages/` | `adopt/grammyjs-grammY/package.json#L1-L71`; tree hanya `src/`, `test/`, `bundling/` |
| runtime yang diklaim | `"node": "^12.20.0 || >=14.13.1"` | `adopt/grammyjs-grammY/package.json#L7-L9` |
| dependencies | `@grammyjs/types 5.2.0`, `abort-controller ^3.0.0`, `debug ^4.4.3`, `node-fetch ^2.7.0` (4 paket) | `adopt/grammyjs-grammY/package.json#L19-L24` |
| entry points | `main: ./out/mod.js`, `exports["."]` punya varian `node`/`browser` | `adopt/grammyjs-grammY/package.json#L34-L51` |
| build | **Deno-first**: `prepare: npm run backport`, `backport: deno2node tsconfig.json`; tidak ada `tsc`/bundler di scripts | `adopt/grammyjs-grammY/package.json#L15-L18` |
| test runner | `deno test --seed=123456 --parallel --allow-import ./test/` | `adopt/grammyjs-grammY/deno.jsonc#L5-L14` |
| `@grammyjs/runner` | **TIDAK DITEMUKAN DI KODE** — tidak ada direktori/package `runner`; hanya disebut di komentar JSDoc | `adopt/grammyjs-grammY/src/bot.ts#L415-L426` |
| `@grammyjs/webhook` | **TIDAK DITEMUKAN DI KODE** — webhook ada di core (`src/convenience/webhook.ts`), bukan paket terpisah | `adopt/grammyjs-grammY/src/convenience/webhook.ts#L106-L189` |

Catatan penting untuk brief: repo ini **bukan** monorepo library, dan `runner`/`webhook`
sebagai paket terpisah tidak ada di snapshot ini. Yang ada adalah implementasi webhook
di dalam paket inti.

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `package.json` | 71 | deps + exports + build Deno |
| `deno.jsonc` | 30 | task test/check/backport |
| `src/mod.ts` | 64 | permukaan ekspor publik (`Bot`, `webhookCallback`, `Composer`, `Api`, error) |
| `src/bot.ts` | 763 | `Bot`, `start`/`stop`, loop `getUpdates`, `handleUpdate`, retry/backoff |
| `src/convenience/webhook.ts` | 216 | `webhookCallback`, `compareSecretToken`, `timeoutIfNecessary` |
| `src/convenience/frameworks.ts` | 706 | 22 adapter; `stdHttp` + `nextJs` relevan |
| `src/core/client.ts` | 536 | `ApiClient.call`, `webhookReplyEnvelope`, `canUseWebhookReply` |
| `src/core/api.ts` | 4822 | dibaca pada bagian konstruktor + `WebhookReplyEnvelope` (L100-L130); sisanya deklarasi method Bot API |
| `src/composer.ts` | 1154 | dibaca pada `run()` (L169-L174) + struktur Composer; sisanya registrasi middleware |
| `test/convenience/webhook.test.ts` | 520 | test adapter (termasuk `std/http`), secret token, timeout, konkurensi |

**Dikecualikan:** `src/context.ts` (5245 baris — mapping update→context shortcut, bukan
jalur webhook/polling), `src/filter.ts`, `src/convenience/{session,keyboard,inline_query,
input_media,constants}.ts` (helper pesan, bukan transport), `src/types.ts` (1 baris,
re-export), `bundling/bundle-web.ts`, `.github/**`, semua `test/*.ts` selain webhook test.
Alasan: batch ini menanyakan transport (webhook vs polling) + biaya adaptasi, bukan API
pembangun pesan.

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

**3.1 `webhookCallback` mengembalikan satu fungsi `Request → Promise<Response>` untuk
adapter `std/http`, yang persis bentuk route handler App Router.**

- Tipe adapter: `export type StdHttpAdapter = (req: Request) => ReqResHandler<Response>;`
  (`adopt/grammyjs-grammY/src/convenience/frameworks.ts#L255-L257`)
- Implementasi: `update` = `req.json() as Promise<Update>`, `header` =
  `req.headers.get(SECRET_HEADER)`, `end()` → `new Response(null,{status:200})`,
  `respond(json)` → `Response` 200 JSON, `unauthorized()` → `Response` 401 "secret token is wrong".
  (`adopt/grammyjs-grammY/src/convenience/frameworks.ts#L602-L621`, `#L7-L17`)
- Adapter terdaftar dengan nama string `"std/http"`.
  (`adopt/grammyjs-grammY/src/convenience/frameworks.ts#L684-L706`)
- Signature `webhookCallback(bot, adapter, webhookOptions?)` mengembalikan fungsi yang
  tipenya diturunkan dari `Parameters<...>`/`ReturnType<...>["handlerReturn"]`.
  (`adopt/grammyjs-grammY/src/convenience/webhook.ts#L106-L131`)
- Bukti dari test repo sendiri: `const handler = webhookCallback(bot, "std/http");
  serve((req) => { return handler(req); });`
  (`adopt/grammyjs-grammY/test/convenience/webhook.test.ts#L153-L159`)

**3.2 Isi `webhookCallback` (urutan pasti, ini yang menentukan perilaku di Next.js).**

1. Bila `bot.isRunning()` → `throw` "Bot is already running via long polling".
   (`webhook.ts#L141-L145`)
2. `bot.start` di-override menjadi throw agar tidak ada yang menyalakan polling.
   (`webhook.ts#L146-L151`)
3. Default opsi: `onTimeout = "throw"`, `timeoutMilliseconds = 10_000`, `secretToken = undefined`.
   (`webhook.ts#L152-L158`, interface di `#L74-L81`)
4. Pada request pertama: `await bot.init()` (sekali, di-dedupe antar-request konkuren).
   (`webhook.ts#L165-L169`)
5. Cek header `X-Telegram-Bot-Api-Secret-Token` dengan perbandingan byte constant-time;
   bila tidak cocok → `handler.unauthorized()` (401) dan berhenti.
   (`webhook.ts#L170-L173`, `compareSecretToken` di `#L35-L72`)
6. `bot.handleUpdate(await handler.update, webhookReplyEnvelope)` dibungkus
   `timeoutIfNecessary(..., ms)`; bila tidak ada webhook reply → `handler.end()`.
   (`webhook.ts#L174-L188`; `timeoutIfNecessary` di `#L191-L216`)

**3.3 Webhook reply (jawaban langsung dalam response HTTP) hanya SATU per update.**

`ApiClient.call` memakai envelope hanya bila `canUseWebhookReply(method)` true dan
`!this.hasUsedWebhookReply`; setelah dipakai, flag `hasUsedWebhookReply = true` sehingga
panggilan kedua jatuh ke HTTP biasa.
(`adopt/grammyjs-grammY/src/core/client.ts#L284-L306`)
Default `canUseWebhookReply` adalah `() => false`, jadi tanpa konfigurasi eksplisit
semua panggilan Bot API tetap HTTP.
(`adopt/grammyjs-grammY/src/core/client.ts#L265`)

**3.4 Long polling (`bot.start`) — alur dan penanganan error.**

```mermaid
flowchart TD
  A[bot.start] --> B[bot.init -> getMe bila belum]
  B --> C[api.deleteWebhook]
  C --> D[options.onStart]
  D --> E[validateAllowedUpdates + this.use = noUseFunction]
  E --> F[loop: fetchUpdates offset=lastTried+1]
  F --> G{error?}
  G -->|401/409| H[rethrow -> bot berhenti]
  G -->|429| I[sleep retry_after]
  G -->|lain| J[sleep 3s lalu ulang]
  F --> K[handleUpdates: SEQUENTIAL for..of]
  K --> L[handleUpdate -> run middleware -> BotError]
  L --> M[errorHandler / bot.catch]
```

Bukti: `bot.ts#L430-L476` (`start`, `deleteWebhook` di `#L445-L449`, `noUseFunction` di
`#L470`), `#L547-L570` (`loop`), `#L580-L596` (`fetchUpdates` offset), `#L602-L622`
(`handlePollingError`: 401/409 rethrow, 429 `retry_after`, default 3 s), `#L334-L350`
(`handleUpdates` — komentar sumber: "handle updates sequentially (!)").

Batas skala dinyatakan sendiri di JSDoc: simple long polling tidak untuk >~5K pesan/jam;
untuk beban tinggi disarankan `@grammyjs/runner`.
(`bot.ts#L411-L426`)

**3.5 Middleware & error.** `handleUpdate` membuat `Api` baru per update, membangun `ctx`,
lalu `await run(this.middleware(), ctx)`; error apa pun dibungkus `BotError`.
(`bot.ts#L364-L394`; `run` = `await middleware(ctx, leaf)` di `composer.ts#L169-L174`)

**Penting untuk webhook:** `bot.catch` hanya dipakai jalur polling
(`bot.ts#L334-L350`). JSDoc menyatakan eksplisit: *"Calling `bot.catch` when using other
means of running your bot (or webhooks) has no effect."* (`bot.ts#L527-L541`)
Dan `webhookCallback` tidak membungkus `handleUpdate` dengan `try/catch`
(`webhook.ts#L181-L185`) → error middleware menjadi rejection dari route handler
(Next.js: 500), yang membuat Telegram mengirim ulang update yang sama.

### 4. Blueprint Adopsi

#### Copy-Paste Ready

**Bentuk route handler 20 baris yang dibuktikan oleh source + test library.**
Setiap baris yang menyentuh library ditandai dengan sitasi primitifnya; komentar
menandai bagian yang milik kita, bukan dari repo.

```ts
// src/app/api/telegram/webhook/route.ts
import { Bot, webhookCallback } from "grammy";                    // mod.ts#L2-L8, #L32

export const runtime = "nodejs";                                  // (kita) butuh node:crypto + pg
export const dynamic = "force-dynamic";                           // (kita) jangan pernah di-cache

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN!);             // bot.ts#L229-L239

bot.command("start", (ctx) => ctx.reply("connected"));            // composer: bot extends Composer
bot.command("digest", async (ctx) => {                            // (kita) kerja berat
  await ctx.reply("preparing…");
  await queueDigest(ctx.chat.id);                                 // panggilan DB kita
});

const handler = webhookCallback(bot, "std/http", {                // webhook.ts#L106-L158
  secretToken: process.env.TELEGRAM_WEBHOOK_SECRET,               // #L152-L158, #L170-L173
  onTimeout: "return",                                            // #L152-L155, #L191-L216
  timeoutMilliseconds: 25_000,                                    // default 10_000 terlalu pendek
});

export async function POST(req: Request) {                        // frameworks.ts#L255-L257
  return await handler(req);                                      // test L153-L159: handler(req)
}
```

Yang benar-benar terbukti di repo: `webhookCallback(bot, "std/http")` menerima satu
argumen `Request` dan mengembalikan `Promise<Response>`
(`frameworks.ts#L255-L257` + `#L602-L621`; dipakai sebagai `handler(req)` di
`test/convenience/webhook.test.ts#L153-L159`), opsi `secretToken` divalidasi constant-time
(`webhook.ts#L35-L72`, `#L170-L173`), dan `onTimeout` menerima `"return"`
(`webhook.ts#L74-L81`). Nama `queueDigest`/`bot.command` adalah bagian kita.

| apa | path + symbol | catatan kompatibilitas |
|---|---|---|
| Adapter App Router | `src/convenience/frameworks.ts#L602-L621` — `stdHttp` | `Request`/`Response` Web API; tidak butuh `req.body` pre-parsed seperti adapter `next-js` (`#L544-L557`, itu Pages Router). |
| Validasi secret Telegram | `src/convenience/webhook.ts#L35-L72` — `compareSecretToken` | Constant-time byte compare, header resmi `X-Telegram-Bot-Api-Secret-Token` (`frameworks.ts#L3`). Ini yang **tidak** dipakai Feed2040. |
| Guard "jangan polling + webhook bersamaan" | `webhook.ts#L141-L151` | Melempar error saat `new Bot` sudah `start()`; mencegah mode ganda yang membuat update hilang. |
| Init sekali per proses | `webhook.ts#L165-L169` → `bot.ts#L308-L325` | Satu `getMe` per instance server, bukan per request. |
| Chunking/escape Telegram | **tidak ada di grammY** — tetap ambil dari `adopt/0xhav0c-Feed2040/src/lib/telegram/bot.ts#L42-L108` | grammY mengirim apa adanya; pemecahan 4096 char & escaping HTML adalah tanggung jawab aplikasi. |

#### Perlu Adaptasi

**A. `next-js` adapter bukan untuk App Router.** Adapter bernama `"next-js"` bertipe
`NextAdapter = (req: {body: Update, headers: ...}, res: {status, send, end})`
(`frameworks.ts#L202-L216`, `#L544-L557`) — itu `NextApiRequest`/`NextApiResponse`
(Pages Router). Di test pun dipakai bersama `NextApiRequest`/`NextApiResponse`.
(`test/convenience/webhook.test.ts#L115-L123`)
Untuk App Router gunakan `"std/http"`.

**B. Timeout default 10 detik = duplikat.** `onTimeout: "throw"` (default) membuat route
melempar setelah 10.000 ms (`webhook.ts#L152-L155`, `#L191-L216`), Next.js membalas 500,
Telegram mengirim ulang update. Untuk pekerjaan LLM/digest, set `onTimeout: "return"`
supaya response 200 dikirim lebih dulu dan pekerjaan lanjut di background — atau
(lebih baik) akui bahwa pekerjaan itu milik cron, bukan webhook.

**C. `bot.catch` tidak berlaku di webhook.** Bungkus sendiri:

```ts
export async function POST(req: Request) {
  try { return await handler(req); }
  catch (e) { console.error("telegram webhook", e); return new Response(null, { status: 200 }); }
}
```

Mengembalikan 200 saat gagal mencegah retry beruntun; 5xx hanya untuk kegagalan yang
memang ingin diulang Telegram. Dasarnya: `bot.catch` tidak dipakai jalur webhook
(`bot.ts#L527-L541`) dan `webhookCallback` tidak menangkap error (`webhook.ts#L181-L185`).

**D. `bot.init()` butuh `getMe` sukses.** `handleUpdate` melempar bila `bot.botInfo`
belum ada (`bot.ts#L368-L374`); `webhookCallback` memanggil `init()` pada request pertama
(`webhook.ts#L165-L169`). Di container tanpa egress ke `api.telegram.org`, request pertama
gagal. Alternatif: isi `botInfo` di konstruktor (`bot.ts#L132`, `#L253-L255`) untuk
melewati `getMe` — pola yang juga disarankan untuk serverless (`bot.ts#L122-L131`).

**E. Konkurensi.** `webhookCallback` tidak membatasi konkurensi: tiap request adalah
`handleUpdate` independen. Test membuktikan tiga update konkuren diproses terpisah
(`test/convenience/webhook.test.ts#L451-L518`). Artinya dedup/ordering harus dari kita
(klaim slot DB), bukan dari library.

#### Jebakan / Hidden Dependency / Mismatch

- **M1 — `@grammyjs/runner` tidak ada di repo.** Klaim "baca `src/**` runner" tidak bisa
  dipenuhi: paketnya tidak ada. Yang tersedia hanya JSDoc yang menyarankannya untuk beban
  tinggi (`src/bot.ts#L415-L426`).
- **M2 — `@grammyjs/webhook` tidak ada sebagai paket.** Fungsinya ada di core
  (`src/convenience/webhook.ts`), diekspor lewat `src/mod.ts#L32`.
- **M3 — Build tidak memakai `tsc`.** `prepare`/`backport` memakai `deno2node`
  (`package.json#L15-L18`). Meng-`npm pack` repo ini di lingkungan Node tanpa Deno akan
  gagal pada `prepare`. Untuk dipakai sebagai dependency, ambil dari npm (`grammy@1.48.0`),
  jangan build dari source ini.
- **M4 — `node-fetch@2` adalah CJS dan hanya fallback.** Client memakai `options.fetch ?? fetch`
  (`core/client.ts#L253-L254`), jadi di Node 22 global `fetch` yang dipakai. Jangan
  mengandalkan `node-fetch` untuk sesuatu.
- **M5 — Webhook reply default mati.** Tanpa `canUseWebhookReply`, semua balasan adalah
  HTTP call terpisah (`core/client.ts#L265`, `#L296-L306`). Ini berarti latensi balasan
  = round-trip ke `api.telegram.org`, bukan response webhook.
- **M6 — `end()` pada `std/http` hanya resolve bila `resolveResponse` sudah ada.**
  `end: () => { if (resolveResponse) resolveResponse(ok()); }`
  (`frameworks.ts#L610-L612`). Aman untuk alur normal karena `handlerReturn` dibuat saat
  adapter dipanggil, tetapi jangan memanggil `end()` di luar request.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| — | — | — | `TIDAK DITEMUKAN DI KODE`: library tidak membaca satu pun `process.env`/`Deno.env`. Token diterima sebagai argumen konstruktor `new Bot(token)` (`src/bot.ts#L229-L231`, throw `"Empty token!"` bila kosong) |

Eksternal: satu-satunya dependensi jaringan adalah `https://api.telegram.org`
(`src/core/client.ts#L247` — `apiRoot ?? "https://api.telegram.org"`, dapat dioverride
lewat `ApiClientOptions.apiRoot`, mis. Bot API server lokal). Tidak ada DB, tidak ada Redis,
tidak ada port yang dibuka oleh library (webhook memakai server milik aplikasi).

### VERDICT: ADOPT WITH ADAPTATION
`webhookCallback(bot,"std/http",{secretToken})` adalah satu-satunya bentuk App Router yang
terbukti dari source+test di workspace ini, tetapi timeout default 10 s dan `bot.catch`
yang tidak berlaku di webhook wajib ditangani sendiri.
File paling berguna: `adopt/grammyjs-grammY/src/convenience/frameworks.ts` (`stdHttp`
adapter, L602-L621) — 20 baris yang menjawab seluruh pertanyaan transport.

---

## Perbandingan Langsung: Telegraf vs grammY untuk Next.js App Router (tanpa worker terpisah)

Target: satu proses `next start` (standalone, `next.config.ts#L4`), tanpa
`scripts/telegram-poll.js`, tanpa Redis. Semua klaim di bawah disitasi ke salah satu dari
dua repo yang dibaca.

### A. Apa yang benar-benar dipakai Feed2040 dari Telegraf

| pemakaian | sitasi | artinya |
|---|---|---|
| `new Telegraf(token)` + cache 50 entri | `adopt/0xhav0c-Feed2040/src/lib/telegram/bot.ts#L5-L30` | konstruktor saja |
| `bot.telegram.sendMessage(chatId, chunk, {parse_mode, link_preview_options})` | sama, `#L44-L66` | HTTP client |
| `bot.telegram.sendMessage` di alerts | `adopt/0xhav0c-Feed2040/src/lib/rss/alerts.ts#L94-L110`, `#L183-L196` | HTTP client |
| `bot.telegram.getMe()` | `adopt/0xhav0c-Feed2040/src/app/api/settings/telegram/bot-info/route.ts#L19` | HTTP client |
| `bot.command` / `bot.on` / `bot.launch` / `bot.handleUpdate` / `webhookCallback` | **TIDAK DITEMUKAN DI KODE** di seluruh repo | Telegraf **tidak** dipakai sebagai framework |

Konsekuensinya: routing command dilakukan manual dengan rantai `if`
(`adopt/0xhav0c-Feed2040/src/app/api/telegram/webhook/route.ts#L226-L236`) dan parsing
update manual (`#L13-L19`). Telegraf di repo ini setara dengan `fetch()`.

### B. Perbandingan per dimensi

| dimensi | Telegraf 4.16.3 (sebagaimana dibuktikan Feed2040) | grammY 1.48.0 | pemenang untuk App Router |
|---|---|---|---|
| bentuk handler App Router | tidak ada; route ditulis tangan 246 baris (`webhook/route.ts#L7-L246`) | `webhookCallback(bot,"std/http")` → `(req: Request) => Promise<Response>` (`frameworks.ts#L255-L257`, `#L602-L621`; test `webhook.test.ts#L153-L159`) | **grammY** — 1 baris wrapper |
| verifikasi secret Telegram (`secret_token`) | tidak ada; memakai header sendiri `x-webhook-secret`/Bearer `CRON_SECRET` (`cron-auth.ts#L30-L38`, `webhook/route.ts#L8-L10`) | built-in: header `X-Telegram-Bot-Api-Secret-Token` + constant-time compare (`webhook.ts#L35-L72`, `#L170-L173`; `frameworks.ts#L3`) | **grammY** |
| routing command | manual `text.startsWith("/start")` (`webhook/route.ts#L226-L236`) | `bot.command(...)` via Composer (`bot.ts#L161-L164`, `mod.ts#L35-L50`) | **grammY** |
| mengirim pesan | `bot.telegram.sendMessage` (`bot.ts#L56-L59`) | `bot.api.sendMessage` / `ctx.reply` (`bot.ts#L169-L179`) | seri — keduanya HTTP |
| inisialisasi | tidak perlu `getMe` untuk kirim pesan | `bot.init()` otomatis di request pertama = 1× `getMe` per proses (`webhook.ts#L165-L169` → `bot.ts#L308-L325`) | **Telegraf** (tidak ada panggilan tambahan) |
| error middleware di webhook | route try/catch → 500 (`webhook/route.ts#L239-L245`) | propagasi rejection → 500; `bot.catch` **tidak** berlaku (`bot.ts#L527-L541`, `webhook.ts#L181-L185`) | seri — keduanya butuh try/catch sendiri |
| timeout | tidak ada konsep timeout; route berjalan sampai selesai | `timeoutMilliseconds` default 10_000, `onTimeout` `"throw"`/`"return"` (`webhook.ts#L74-L81`, `#L152-L155`, `#L191-L216`) | **grammY** (eksplisit & bisa diatur) |
| konkurensi | manual, tanpa batas | tanpa batas di webhook (test 3 update konkuren, `webhook.test.ts#L451-L518`); polling sequential (`bot.ts#L334-L350`) — runner tidak ada di repo (M1) | seri |
| long polling sebagai alternatif | ditulis tangan 141 baris: `deleteWebhook`, `getUpdates?offset&timeout=25`, sleep 5 s (`scripts/telegram-poll.js#L55-L97`) | built-in `bot.start()`: `deleteWebhook`, offset `lastTriedUpdateId+1`, 401/409 rethrow, 429 `retry_after`, backoff 3 s (`bot.ts#L430-L476`, `#L580-L596`, `#L602-L622`) | **grammY** (bila polling benar-benar dibutuhkan) |
| dependency | `telegraf ^4.16.3` (`package.json#L38`); ukuran tree **TIDAK DITEMUKAN DI KODE** (tidak di-vendor) | 4 dep langsung (`package.json#L19-L24`) | tidak dapat dibandingkan secara adil |
| build dari source | tidak relevan (npm) | butuh Deno (`prepare: deno2node`, `package.json#L15-L18`) | **Telegraf** |

### C. Jawaban langsung: biaya adaptasi

**Bila target tetap "satu container Next.js, tanpa worker":**

1. **Jangan pakai long polling sama sekali.** Polling loop harus hidup selama proses
   (`while (running)`, `telegram-poll.js#L66`). Di Next.js App Router tidak ada tempat sah
   untuk itu kecuali `instrumentation.ts` — dan `instrumentation.ts` Feed2040 **tidak**
   menjalankan apa pun selain `console.warn` (`src/instrumentation.ts#L8-L33`). Menjalankan
   loop di situ berarti worker tersembunyi di dalam proses web, persis yang dihindari
   target. → pakai webhook.
2. **Dengan webhook, Telegraf tidak memberi apa pun yang dipakai Feed2040.** Semua yang
   dipakai (`new Telegraf`, `bot.telegram.sendMessage`, `bot.telegram.getMe`) bisa diganti
   `fetch("https://api.telegram.org/bot<token>/sendMessage")`. Biaya adaptasi Telegraf ke
   App Router = **menulis sendiri** handler + secret check + command routing, sama seperti
   menulis tanpa library.
3. **grammY memberi tiga hal yang harus ditulis sendiri bila tanpa library**, dan semuanya
   terbukti dari source: secret-token constant-time (`webhook.ts#L35-L72`), bentuk
   `Request→Response` (`frameworks.ts#L602-L621`), dan `onTimeout` (`webhook.ts#L191-L216`).
   Biaya = 1 dependency + ~6 baris route + menerima `getMe` sekali per proses.

**Rekomendasi berbasis bukti:** untuk 5 command (`/start /stop /digest /help /status`) dan
1 job digest, salin `adopt/0xhav0c-Feed2040/src/app/api/telegram/webhook/route.ts` +
`src/lib/telegram/bot.ts#L42-L108` dan ganti `bot.telegram.sendMessage` menjadi `fetch`
satu fungsi — nol dependency, dan itu **persis** yang dilakukan Feed2040 secara efektif.
Pakai grammY hanya bila jumlah command/penggunaan `ctx` tumbuh melebihi ~10 handler, karena
di titik itu Composer (`bot.ts#L161-L164`) lebih murah daripada rantai `if`.

### D. Status klaim dokumen riset

| # | klaim (sumber) | status | bukti |
|---|---|---|---|
| 1 | "Next.js App Router" (`open-source-adoption-research.md` L182) | **VERIFIED** | `src/app/api/**/route.ts` + `next ^16.2.4` (`package.json#L28`) |
| 2 | "PostgreSQL (`pgvector/pgvector:pg16`)" (L182) | **VERIFIED** | `docker-compose.yml#L3` |
| 3 | "Telegraf / grammY" (L182) | **VERIFIED untuk Telegraf**, **grammY TIDAK DITEMUKAN** di repo ini | `package.json#L38`; tidak ada `grammy` di dependencies |
| 4 | "Cron Worker + Distributed Lock" (L182) | **MISMATCH** untuk "Distributed Lock" | tidak ada SETNX/Redlock/`pg_try_advisory_lock`; guard = `refreshRunning` (`cron/refresh#L11`), `Set` (`cron/digest#L8`), `Map` (`schedule.ts#L45`), klaim kolom DB (`cron/digest#L60-L63`) |
| 5 | "Cron Worker" sebagai proses | **VERIFIED sebagai child process**, bukan container | `docker-entrypoint.sh#L49-L54`, `docker-compose.yml#L39-L69` (hanya 3 service: db/redis/app) |
| 6 | "Docker Compose" (L182) | **VERIFIED** | `docker-compose.yml#L1-L73` |
| 7 | "92% ... pola App Router + Cron Worker + Lock anti-duplikasi + Telegram Bot dalam satu stack" (L183) | **MISMATCH sebagian**: Lock anti-duplikasi tidak lintas-proses | E2/E4 di atas |
| 8 | "task lock" (L185) | **MISMATCH** | tabel di §3.3; `TIDAK DITEMUKAN` kode lock terdistribusi |
| 9 | "Telegram Bot linking flow `/start <roomCode>`" (L185) | **VERIFIED** (token, bukan roomCode) | `webhook/route.ts#L31-L116`; token 24 byte TTL 15 min: `connect-token/route.ts#L6-L20` |
| 10 | "ganti Redis lock dengan PostgreSQL Advisory Lock ... atau tabel `scheduled_alerts` dengan `UNIQUE(room_id, alert_window)`" (L186) | **MISMATCH pada premis** | tidak ada lock Redis untuk diganti (`src/lib/redis.ts#L17-L45`); tabel `scheduled_alerts` **TIDAK DITEMUKAN** di `prisma/schema.prisma` (21 model, L9-L382) |
| 11 | "`node-cron` di `instrumentation.ts` saat `NEXT_RUNTIME === 'nodejs'`" (L201) sebagai pola yang dicontohkan repo | **MISMATCH**: `node-cron` bukan dependency; `instrumentation.ts` hanya warning | `package.json#L44-L58` (hanya `@types/node-cron`); `src/instrumentation.ts#L8-L33` |
| 12 | cross-check: "Feed2040 = Next.js + Drizzle + PG advisory lock" (`adopt-cross-check.md` L15) | **MISMATCH** (dua bagian): bukan Drizzle, tidak ada advisory lock | Prisma `^7.7.0` (`package.json#L55`), `PrismaPg` (`src/lib/prisma.ts#L1-L25`) |
| 13 | cross-check: "Aktual: Prisma 7.7, Telegraf, ioredis (`src/lib/redis.ts`)" (L15) | **VERIFIED** | `package.json#L15-L16`, `#L24`, `#L38`; `src/lib/redis.ts#L1` |
| 14 | cross-check: file berguna `cron-auth.ts`, `digest-builder.ts`, `bot.ts` (L29) | **VERIFIED** | ketiga file ada dan berisi symbol yang diklaim (`cron-auth.ts#L30`, `digest-builder.ts#L80`, `bot.ts#L8`) |
| 15 | cross-check: "grammY SKIP — SPEC cukup `fetch()` ke `api.telegram.org`" (L38) | **VERIFIED sebagai keputusan**, dengan koreksi: grammY memang punya bentuk App Router yang nyata (`frameworks.ts#L602-L621`), dan `fetch()` cukup karena Feed2040 sendiri tidak memakai API framework Telegraf sama sekali (`src/lib/telegram/bot.ts#L27`, `#L56-L59`) | — |
| 16 | "webhook diamankan dengan `secret_token`" (asumsi umum pada batch ini) | **TIDAK DITEMUKAN DI KODE** di Feed2040; yang ada `CRON_SECRET` + `x-webhook-secret` | `cron-auth.ts#L30-L38`; grep `secret_token|setWebhook` → nol hasil di `src/` |

---

## Batch 6B — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| `0xhav0c-Feed2040` | ADOPT WITH ADAPTATION | MIT (`LICENSE#L1`) | tidak ada distributed lock (guard per-proses + klaim kolom non-CAS); scheduler hidup di skrip Node terpisah, bukan `instrumentation.ts` | `src/lib/telegram/bot.ts` (chunking 4000 char, `esc`, `safeAnchor`) |
| `grammyjs-grammY` | ADOPT WITH ADAPTATION | MIT (`LICENSE#L1`, `package.json#L6`) | `onTimeout` default 10 s → 500 → retry Telegram; `bot.catch` tidak berlaku di webhook; runner/webhook plugin tidak ada di repo | `src/convenience/frameworks.ts` (`stdHttp` adapter, L602-L621) |

**Peta penggantian Redis (eksplisit, per call site):**

| call Redis | di mana | diganti dengan |
|---|---|---|
| `r.get(key)` / `r.set(key, json, "EX", ttl)` | `src/lib/redis.ts#L21`, `#L30` | tidak perlu (hapus cache) atau `UNLOGGED TABLE` + `expires_at` |
| `r.scan(cursor,"MATCH",pattern,"COUNT",100)` + `r.del(...keys)` | `src/lib/redis.ts#L40-L42` | `DELETE FROM sidebar_cache WHERE user_id = $1` (tanpa SCAN pattern) |
| `redis.multi().incr(k).expire(k,w,"NX").exec()` | `src/lib/rate-limit.ts#L62` | `INSERT ... ON CONFLICT (key) DO UPDATE SET count = CASE WHEN reset_at <= now() THEN 1 ELSE count + 1 END RETURNING count, reset_at` |
| `redis.ttl(k)` | `src/lib/rate-limit.ts#L68` | `EXTRACT(EPOCH FROM reset_at - now())` dari baris yang sama |
| `SETNX`/Redlock untuk lock | **tidak ada** — jangan dibuat | `pg_try_advisory_xact_lock(hashtext('job'))` **di dalam** `db.transaction()` |
