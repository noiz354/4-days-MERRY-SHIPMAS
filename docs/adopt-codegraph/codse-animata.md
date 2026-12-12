# codse-animata

**Niche:** Library komponen animasi UI "copy-paste" (gaya shadcn) + situs dokumentasi: kartu interaktif, skeleton, transisi, widget, semuanya bersifat animasi-dekoratif. Masalah yang dipecahkan: developer butuh potongan animasi siap pakai (tanpa npm package) yang bisa disalin ke proyek. Targetnya frontend dev yang membangun landing page / dashboard. Ini **registry + site** (komponen di docs, dibangun jadi JSON registry untuk `shadcn add`), bukan library yang di-publish.

**Stack:** TypeScript, React, Tailwind + `clsx`/`tailwind-merge` (`scripts/test-registry-apps.mjs:29-35`), Storybook stories (`animata/card/*.stories.tsx`), MDX docs. Aplikasi sedang bermigrasi: masih ada `app/(main)/...` (Next.js) **dan** `start/routes/_main.tsx` + `start/shims/next-dynamic.tsx` (TanStack Start dengan shim kompatibilitas Next). Tooling: `scripts/build-registry.js`, validator `scripts/test-registry-apps.mjs`.

**Entry point:** `start/routes/_main.tsx:56` → `MainLayout` app yang baru; `app/(main)/_landing/_archive/widget-section.tsx` → sisa app lama; `scripts/build-registry.js:10` → build registry dari MDX.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `MainLayout` | `start/routes/_main.tsx:56` | Layout utama (TanStack Start) |
| `buildItem` | `scripts/build-registry.js:127` | Ubah satu file MDX jadi item registry (kategori + nama) |
| `walkMdx` | `scripts/build-registry.js:21-33` | Telusuri `docs/` dan lewati `index/setup/changelog` |
| `extractBlocks` / `extractCssAndVars` | `scripts/build-registry.js:95-113` | Ambil blok `css` dan variabel `@theme` dari MDX |
| `pinVersion` | `scripts/build-registry.js:16-19` | Sematkan versi dependency yang terpasang ke install command |
| `toRegistryItemName` | `scripts/build-registry.js:115-117` | `category-name` sebagai id registry |
| `testApp` | `scripts/test-registry-apps.mjs:252` | Bangun app percobaan & jalankan registry di `localhost:4310` |
| `CollabCard` | `animata/card/collab-card.tsx:199` | Kartu animasi kolaborasi (contoh komponen unggulan) |
| `SpreadCard`, `NoticeCard`, `EmailCard` | `animata/card/card-spread.tsx:5`, `notice-card.tsx:14`, `email-feature-card.tsx:9` | Komponen kartu animasi |
| `LibraryLink`/`useSlidingPill` | `components/library-transitions.tsx` | Navigasi library dengan pill geser + keyboard |
| `MdxContent` | `start/lib/mdx-run.tsx:5` | Render MDX terkompilasi di runtime |

**Alur kerja singkat:**
1. Kontributor menulis `docs/<kategori>/<nama>.mdx` berisi demo + blok `css`.
2. `walkMdx` + `buildItem` menghasilkan item registry; `pinVersion` menyematkan versi dep (`build-registry.js:16`).
3. `extractCssAndVars` memisahkan CSS & variabel tema agar ikut ter-install.
4. Output registry dites dengan `testApp` — membuat app React baru, menjalankan server lokal di port 4310 (`test-registry-apps.mjs:22-23`), lalu memverifikasi hasil install.
5. Situs merender MDX via `MdxContent`/`runMdx` (`start/lib/mdx-run.tsx:5`) dan `DocSourceData` (`start/server/docs.ts:34`).
6. `scripts/inject-registry-install.js:54` menyuntikkan blok perintah install ke halaman docs.

**Yang menarik / gotcha:**
- Migrasi framework setengah jalan: `start/shims/next-dynamic.tsx` meniru `next/dynamic`, dan `app/(main)/_archive/*` masih ada. Dua sistem routing hidup bersamaan — sumber kebingungan saat menambah halaman.
- Ada **validator end-to-end** yang benar-benar membuat app baru dan meng-install registry (`scripts/test-registry-apps.mjs:252,285-288`). Ini jarang dan berharga: menguji artefak distribusi, bukan unit.
- `pinVersion` (`build-registry.js:16-19`) mengunci versi dependency situs ke command install pengguna — bisa jadi bug kalau situs memakai versi lebih baru dari yang kompatibel.
- Test yang ada adalah story (`*.stories.tsx`) dan script registry; tidak ada unit test perilaku komponen (codegraph: "no tests found within 3 caller hops" untuk semua komponen kartu).
- Registry digenerate dari **MDX**, bukan dari source TSX langsung; komponen asli di `animata/card/*` jadi sumber, MDX jadi kemasan.

**Relevansi untuk Family Travel Co-Pilot:** Tiru **pola registry + validator install** (`build-registry.js` + `test-registry-apps.mjs`) kalau Co-Pilot mendistribusikan komponen/plugin yang disalin user. Abaikan animasi dekoratifnya. Kalau butuh komponen kartu animasi untuk landing, `animata/card/*` bisa jadi referensi visual.
