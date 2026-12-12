# keenthemes-reui

**Niche:** Katalog komponen "ReUI" (Keenthemes) untuk aplikasi bisnis: event calendar, gantt, signature pad, time picker, questionnaire — bukan sekadar primitif form. Kode disusun sebagai registry yang bisa di-*copy/pull* ke proyek shadcn-style, lengkap dengan situs katalog + customizer tema. Setiap komponen punya dua kembaran: `bases/base` dan `bases/radix`, sehingga pengguna memilih primitif aksesibilitas yang sudah dipakai proyeknya.

**Stack:** TypeScript, Next.js App Router (`app/**`), React, Radix UI/Base UI, `class-variance-authority`, Tailwind dengan token berprefiks `site-`, Jotai (`atomWithStorage`) untuk preferensi tema, script generator `.mts`.

**Entry point:** `app/layout.tsx` → `ThemeProvider` + `LayoutProvider` (locator dari blast radius, tanpa rentang baris); katalog dibaca lewat `lib/components-browse.server.ts:106` (`loadComponentNameIndex`) dan `lib/components.ts:184` (`ComponentIndexes`). Docs MDX dirakit di `mdx-components-registry.tsx:17`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `generate` / konstanta dir | `scripts/build-components.mts:37-75` | Memindai `registry-reui/bases/*`, menulis shard komponen + statistik |
| `ComponentRegistryItem` | `scripts/build-components.mts:68-75` | Bentuk item registry (`type: "registry:block"`, kategori, deps) |
| `loadComponentCategoryShard` | `lib/components-browse.server.ts:20-26,106` | Loader server-side per kategori, `server-only` |
| `buttonVariants` | `components/ui/button.tsx:1-15` | CVA + `Slot` Radix; kelas memakai token `site-*` |
| `useConfig` | `hooks/use-config.ts:1-12,187` | 63 pemanggil; state tema/font/grid via Jotai + cookie |
| `SignaturePad` / `SignaturePadApi` | `registry-reui/bases/base/reui/signature-pad.tsx:29-36,319,438` | Komponen andalan: stroke/point, undo/redo, serialize |
| `Button` (registry) | `registry/bases/{base,radix}/ui/button.tsx:5-6` | Dua varian primitif untuk distribusi |
| `getMDXComponents` | `mdx-components-registry.tsx:17` | Pemetaan komponen docs (Callout, Accordion, preview) |

**Alur kerja singkat:**
1. Komponen ditulis di `registry-reui/bases/<base>/{ui,reui,components}`; contoh pakai di `.../components/<nama>/c-<nama>-N.tsx`.
2. `scripts/build-components.mts` mem-parse file, membaca `meta.json` kategori, dan menghasilkan shard + loader preview (`COMPONENT_SHARDS_DIR`, `GENERATED_COMPONENT_PREVIEW_LOADERS_DIR`).
3. Loader server (`components-browse.server.ts`) menyajikan indeks dan detail per kategori.
4. Halaman `app/(create)/components/...` menampilkan preview iframe/inline dan kode sumber.
5. Customizer (`useConfig`) menyimpan pilihan base, font, style, grid di storage + cookie.
6. Pengguna menarik item registry ke repo sendiri (pola shadcn), bukan install npm.

**Yang menarik / gotcha:**
- Duplikasi `base` vs `radix` hampir total (mis. dua `signature-pad.tsx:319`, dua `time-picker.tsx`); perbaikan bug harus dua kali atau lewat generator — risiko drift tinggi.
- Prefix token `site-` (`components/ui/button.tsx:8`) adalah mekanisme isolasi tema; mengadopsi komponen tanpa token ini akan menghasilkan style rusak.
- Tidak ada test pada komponen registry ("no tests found" di semua blast radius); kualitas dijaga oleh metadata + preview visual.
- Registry item bertipe `registry:block` dengan `meta.previewHeight` (`components-browse.server.ts:14-18`) — preview iframe dan inline punya kontrak ukuran berbeda.
- Skala besar (38k node) berasal dari banyaknya contoh `c-*-N.tsx`, bukan kompleksitas komponen inti.

**Relevansi untuk Family Travel Co-Pilot:** Ambil selektif: `event-calendar`, `time-picker`, dan `signature-pad` (untuk consent/check-in) sangat relevan; tiru struktur `meta.json` + shard untuk katalog komponen internal. Jangan fork seluruh repo — pilih satu base (radix) dan rawat sendiri.
