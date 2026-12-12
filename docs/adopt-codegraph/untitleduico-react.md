# untitleduico-react

**Niche:** Port React dari Untitled UI (design system komersial): salinan komponen siap pakai ke codebase pengguna, bukan npm package. Bedanya dari shadcn: seluruh komponen memakai **token warna semantik** Untitled UI (`bg-primary`, `text-secondary`, `ring-primary`) yang didefinisikan sekali di tema, bukan `cva` + nama varian, dan primitif interaktifnya dibangun di atas **react-aria-components**, bukan radix. Target: produk SaaS yang butuh UI konsisten tingkat desain agency.

**Stack:** TypeScript + React 19 (`"use client"`) + `react-aria-components` + Tailwind v4 + `@untitledui/icons`; helper kelas `cx` (tailwind-merge yang diperluas untuk skala teks display) dan `sortCx`; Storybook (file `*.story.tsx`).

**Entry point:** `components/base/buttons/button.tsx:163-177` → `Button`/`ButtonProps` dengan **83 caller** (entry de-facto seluruh library). Helper kelas: `utils/cx.ts:15`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `cx` / `sortCx` | `utils/cx.ts:1-24` | merge kelas Tailwind; `sortCx` hanya no-op agar IntelliSense mengurutkan |
| `Button` | `components/base/buttons/button.tsx:177` | 83 caller; API `ButtonProps` (`:163`) |
| `styles` (`sortCx`) + `AriaToggleButton` | `components/base/button-group/button-group.tsx:13-27` | varian sebagai objek kelas bertingkat, primitif react-aria |
| `Table` / `TableCardRoot` | `components/application/table/table.tsx:50-68` | tabel aplikasi; `TableContext` untuk density `sm|md` |
| `BadgeGroup` | `components/base/badges/badge-groups.tsx:14-127` | pola `theme` × `color` × `size`, kelas di-lookup bukan cva |
| `InputTags` / `InputTagsOuter` | `components/base/input/input-tags.tsx:79` + `input-tags-outer.tsx:20` | dua varian input tag (inner vs composed dengan `TagGroup`) |

**Alur kerja singkat:**
1. Konsumen menyalin `components/` + `utils/` + konfigurasi token tema.
2. Komponen mengambil warna dari token semantik (mis. `bg-primary shadow-xs ring-1 ring-secondary`, `table.tsx:63`), bukan hex/`gray-800`.
3. Interaksi (toggle, tag group, date picker) didelegasikan ke `react-aria-components` untuk keyboard/focus.
4. Varian dihitung dengan objek `sortCx({...})` lalu digabung `cx(...)` (`button-group.tsx:13-24`).
5. Demo/story memakai komponen yang sama (`table.demo.tsx`, `buttons.demo.tsx`).

**Yang menarik / gotcha:**
- **`sortCx` adalah fungsi identitas** (`cx.ts:22-24`) yang hanya ada demi pemformatan kelas — mudah disalahpahami sebagai logika runtime.
- Tidak ada test otomatis; verifikasi lewat Storybook/demo ("no tests found" di Button 83 caller sekalipun).
- Token semantik (`text-fg-quaternary`, `bg-primary_hover`) berarti **wajib** menyalin definisi tema; tanpa itu semua komponen tampak rusak — coupling tersembunyi ke design token.
- Ada beberapa komponen dengan varian ganda manual (`input-tags.tsx` vs `input-tags-outer.tsx`) yang menduplikasi `toEntries` (`:20`) — risiko drift.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pendekatan token semantik + react-aria untuk aksesibilitas (tanggal/itinerary form), bukan `cva` per-komponen; jangan salin seluruh library.
