# irsyadadl-intentui

**Niche:** Situs dokumentasi + registry komponen "Intent UI": kumpulan komponen React di atas **React Aria Components** dengan styling Tailwind via `tailwind-variants`, didistribusikan salin-tempel lewat registry JSON, bukan npm package. Targetnya tim yang butuh komponen aksesibel (React Aria) tapi ingin kode berada di repo sendiri. Ada juga paket skill desain (`skills/intentui-design`) untuk memvalidasi registry.

**Stack:** TypeScript, Next.js App Router (`src/app/**`), React Aria Components, Tailwind CSS + `tailwind-variants` (`tv`), `sonner`, Node scripts `.mjs`/`.ts` untuk generator registry.

**Entry point:** `src/app/(home)/partials/design-intentui.tsx:9` → komponen landing yang dipakai lintas halaman (`src/app/(app)/components/page.tsx`, `colors/page.tsx`, dst.); UI shell Next berada di `src/app/**/page.tsx`. Tooling: `src/scripts/generate-registry.ts` dan `src/scripts/make-registry.ts:15`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `buttonStyles` / `Button` | `src/components/ui/button.tsx:1-15` | Basis varian seluruh UI; memakai CSS var `--btn-*` + `react-aria-components/Button` |
| `rewritePrivatesToRegistry` | `src/scripts/generate-registry.ts:315` | Menulis ulang import privat → prefix registry saat membangun item |
| `makeRegistry` | `src/scripts/make-registry.ts:15` | Menyusun `RegistryItem` dari komponen/hook/example |
| `PullRegistry` | `src/components/docs/pull-registry.tsx:11,60` | Tombol "pull" komponen dari registry + copy perintah |
| `DocHow` → `fetchRegistryFile` | `src/components/docs/doc-how.tsx` | Mengambil file registry untuk ditampilkan di docs |
| `CommandPalette` / `ColorItem` | `src/components/command-palette.tsx:35-39,252-255` | Pencarian docs + swatch warna, copy hex |
| `findComponentsUsingClasses` | `src/scripts/identify-color.ts:19-54` | Audit token warna (`bg-primary`, dst.) di seluruh `components/ui` |
| `inspectRegistry` | `skills/intentui-design/scripts/inspect-registry.mjs:5` | Validator registry dipakai skill agent |

**Alur kerja singkat:**
1. Komponen ditulis di `src/components/ui/*.tsx` dengan `tv()` (`button.tsx:10`).
2. `make-registry.ts` mengumpulkan item; `generate-registry.ts` menulis ulang import privat (`:315`) agar bisa dikonsumsi proyek lain.
3. Docs menampilkan perintah pull dan source via `PullRegistry`/`fetchRegistryFile`.
4. Pengguna menyalin file + dependency ke repo sendiri.
5. `identify-color.ts` memindai pemakaian token warna untuk menjaga konsistensi tema.
6. Skill `skills/intentui-design/scripts/audit-registry.mjs` meng-expand dependency registry dari URL untuk audit.

**Yang menarik / gotcha:**
- Distribusi berbasis **copy file**, sehingga tidak ada version pinning; update komponen tidak otomatis sampai user menarik ulang.
- `button.tsx` menaruh hampir semua styling di CSS custom properties (`--btn-bg`, `--btn-overlay`) sehingga varian dibuat dengan mengganti variabel, bukan menambah class — perubahan token berdampak global.
- Ada lapisan "skill" agent di dalam repo (`skills/intentui-design/scripts/*.mjs`; test `skills/tests/validate.mjs`, locator dari blast radius tanpa baris) — jarang pada repo UI; ini yang menjaga registry tetap valid.
- Komponen UI utama tidak punya unit test dalam 3 hop caller (semua "no tests found"); jaminan utama ada di validator registry, bukan test komponen.
- `discount.tsx:1-15` menyimpan kode promo & URL pricing hardcoded — logika bisnis bercampur dengan shell UI.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola registry + audit token warna untuk komponen itinerary/booking yang harus konsisten secara visual; adopsi React Aria jika butuh aksesibilitas form tanggal/pencarian. Abaikan bagian promo/discount dan skill validator kecuali registry dipakai serius.
