# shadcnblocks-kibo

**Niche:** Kibo UI — kumpulan komponen "advanced" (kanban, editor, color picker, dialog stack, cursor presence) yang didistribusikan sebagai **shadcn registry** siap `shadcn add`. Pembeda dari shadcn resmi: komponen interaktif berat (drag-drop, collaborative) yang bergantung pada package internal monorepo, bukan sekadar primitif UI. Target: tim yang butuh blok fungsional tanpa memasang dependency runtime milik vendor.

**Stack:** TypeScript + React + Next.js (apps/docs) + pnpm/turbo; `@dnd-kit`, `postcss` (parsing CSS registry), `shadcn/schema` sebagai tipe kontrak, `schema-dts` untuk JSON-LD.

**Entry point:** `apps/docs/app/r/[component]/route.ts` → `GET` yang menyalurkan `getPackage` (6 caller: route komponen, `r/registry.json`, `api/mcp/[transport]`). Docs page: `apps/docs/app/(docs)/[[...slug]]/page.tsx` → render `Preview` + `Installer`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `getPackage` | `apps/docs/lib/package.ts:8-70` | ubah folder package → `RegistryItem` (file, target `components/kibo-ui/<pkg>/...`) |
| `GET` / `handler` | `apps/docs/app/r/[component]/route.ts` + `app/api/mcp/[transport]/route.ts` | serving registry via HTTP **dan** MCP transport |
| `KanbanBoard`/`KanbanProvider` | `packages/kanban/index.tsx:72-89,185` | contoh komponen berat: context + `useDroppable`, dnd-kit |
| `useColorPicker`/`ColorPickerSelection` | `packages/color-picker/index.tsx:133-147` | komponen terkontrol via context, bukan props drilling |
| `CursorPointer` | `packages/cursor/index.tsx:17` | presence kursor realtime, 14 caller contoh |

**Alur kerja singkat:**
1. `getPackage` (`package.ts:8`) baca `packages/<name>` + `package.json`.
2. Dependency `@repo/*` diubah jadi `registryDependencies` URL `https://www.kibo-ui.com/r/<pkg>.json` (`package.ts:65-69`).
3. File `.tsx` dijadikan `registry:ui` dengan `target: components/kibo-ui/...` (`package.ts:49-54`).
4. File `.css` di-parse PostCSS → JSON `css` (`package.ts:71-100`).
5. Route `r/[component]` menyajikan JSON; CLI shadcn pengguna meng-`add` → menyalin source.

**Yang menarik / gotcha:**
- **Tanpa test** di jalur registry (`getPackage` 6 caller, "no tests found within 3 caller hops") — salah mapping target tidak tertangkap otomatis.
- Komponen bergantung pada package internal lain → install butuh fetch berantai ke `kibo-ui.com/r/*.json`; offline/self-host rusak.
- Ada jalur **MCP** (`app/api/mcp/[transport]/route.ts`) memakai `getPackage` juga — registry bisa dibaca agen, bukan hanya CLI.
- `Kanban` memakai dnd-kit dengan state context + `activeCardId` (`kanban/index.tsx:51-64`), bukan library kanban penuh — ringan tapi tanpa virtualisasi.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola "package → registry item" untuk mengekspos blok itinerary/kanban internal; abaikan MCP route dan coupling antar-package.
