# shadcn-ui-ui

**Niche:** Monorepo sumber komponen shadcn/ui: komponen disimpan sebagai item registry (JSON + source), disajikan lewat CLI `shadcn` yang menyalin kode ke project pengguna, bukan lewat npm dependency. Targetnya developer React/Next.js yang ingin ownership penuh atas kode UI. Di ekosistem ini ia adalah hulu dari semua block/variant yang di-adopt repo lain (kibo, untitleduico, dll).

**Stack:** TypeScript + React + Next.js (apps/v4 docs site) + pnpm/turbo monorepo; `class-variance-authority`, `radix-ui`, `zod`, Tailwind; CLI berbasis `prompts`+`commander`; build registry pakai `.mts` scripts.

**Entry point:** `packages/shadcn/src/index.ts` → daftar command CLI (`init`, `add`, `apply` terdaftar di `packages/shadcn/src/commands/{init,add}.ts`, dipanggil dari `index.ts`). `apps/v4/scripts/build-icons.ts:220` → generator aset ikon docs.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `registryItemSchema` | `packages/registry/src/registry/schema.ts:198` | kontrak utama tiap item registry; 38 caller (fetcher, validate, resolver, source) |
| `registryItemFileSchema` | `packages/registry/src/registry/schema.ts:119` | file yang disalin ke project user |
| `init` | `packages/shadcn/src/commands/init.ts:132` | bootstrap project (preset, base, config) |
| `add` | `packages/shadcn/src/commands/add.ts:60` | tarik item registry → tulis file |
| `STYLES` | `apps/v4/registry/styles.tsx:1` | matriks gaya yang dibangun (23 caller di build/config) |
| `Button` / `buttonVariants` | `apps/v4/registry/bases/radix/ui/button.tsx:6-59` | contoh komponen kanonik: cva + `Slot.Root` (`asChild`) |

**Alur kerja singkat:**
1. `schema.ts:198` memvalidasi item registry saat fetch (`fetcher.ts`, `validate.ts`).
2. `init.ts:132` resolve preset/base lalu tulis config project.
3. `add.ts:60` memanggil resolver → salin file dari `apps/v4/registry/bases/<base>/ui/*` ke project.
4. Kode komponen memakai `cva` + kelas `cn-button-*` (`button.tsx:7-33`), bergantung pada CSS variables tema, bukan Tailwind hardcoded.
5. Build/monitor registry dijalankan via script `apps/v4/scripts/monitor-registries.mts:22-30`.

**Yang menarik / gotcha:**
- Ada **4 basis paralel**: `radix`, `base`, `aria`, `ui-sdk` (`apps/v4/registry/bases/*/components/example.tsx`), masing-masing dengan ~512-534 pemakai `Example`; ini memungkinkan migrasi headless library tanpa ubah API block.
- Komponen sengaja **tidak** meng-import `cn` dari util lokal tapi dari alias `"cn"` (`button.tsx:3`) — di-resolve saat build registry.
- Schema punya catatan sinkronisasi manual ke `apps/v4/public/schema/registry-item.json` (`schema.ts:3-4`) — risiko drift.
- Test ada di level schema/CLI (`schema.test.ts`, `add.test.ts`), bukan visual; regresi styling tidak tertangkap.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola registry-as-source + `cva` varian untuk design system Co-Pilot; jangan adopsi monorepo-nya. Ambil `button.tsx` sebagai template komponen bila butuh `asChild`.
