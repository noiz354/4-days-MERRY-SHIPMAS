# imskyleen-animate-ui

**Niche:** Distribusi komponen UI beranimasi di atas shadcn/ui + Radix/reka-ui, bukan library runtime tunggal. Repo berisi monorepo: situs dokumentasi (apps/v1, apps/v2), paket komponen React/Vue, dan CLI `animate-ui` yang menukar primitif statis shadcn dengan versi beranimasi di proyek pengguna. Target: developer React/Vue yang ingin micro-interaction siap pakai tanpa merakit motion sendiri.

**Stack:** TypeScript/JavaScript, React + Next (apps/v2), Vue 3 SFC (apps/vue-demos, packages/vue), Radix UI + reka-ui, motion/motion-v, Node CLI (`node:util parseArgs`), Playwright-style test runner.

**Entry point:** `packages/cli/src/index.ts:1-20` → CLI `animate-ui`, mengimpor command `animate`, `audit`, `migrate`; dispatch di `COMMANDS`/`main` (`packages/cli/src/index.ts:74-81`). Entry web: `apps/v2/components/mdx.tsx` merangkai `VueRegistryInstallation` (`apps/v2/components/docs/registry-installation.tsx:70`); `ComponentInstallation` hidup di jalur v1 (`apps/v1/apps/www/components/docs/component-installation.tsx:15`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `main` / `COMMANDS` | `packages/cli/src/index.ts:74-81` | Router CLI, help, dispatch command |
| `animate` / `audit` / `migrate` | `packages/cli/src/commands/*` (import di `:5-7`) | Tiga operasi: swap primitif, audit, migrasi |
| `Clipboard` + `animations` | `apps/v2/registry/vue/hugeicons/clipboard/Clipboard.vue:1-60` | Contoh komponen ikon: varian `motion-v` per path SVG |
| `IconWrapper` | dipakai `Clipboard.vue:40-51` | Slot provider `variants/controls/size/attrs` untuk semua ikon |
| `GlyphBackground` | `apps/v2/registry/vue/backgrounds/glyph/GlyphBackground.vue:273-345` | Background canvas interaktif; state diteruskan via objek `{ current }` agar mirip React |
| `Accordion` (shadcn) | `apps/v1/packages/ui/src/components/ui/accordion.tsx:1-20` | Pembungkus tipis Radix + `cn`, versi "statis" yang di-swap CLI |
| `buildRegistryIndex` | `apps/v1/apps/www/scripts/build-registry.mts:6-11,108` | Generator `public/r/registry.json` untuk distribusi |
| `PageTransition.animation` | `apps/v2/registry/components/page-transition/index.tsx:422-427` | Dispatch efek runtime `EFFECTS[...]` (fade/named) |

**Alur kerja singkat:**
1. `build-registry.mts` memindai folder komponen → `registry.json`, path di-rewrite (`replaceRegistryPaths`, `:18`).
2. Situs docs membaca registry dan menampilkan perintah install per package manager (`VueRegistryInstallation`, `registry-installation.tsx:70`).
3. User menjalankan `animate-ui animate <components|all>` (`packages/cli/src/index.ts:16-19`).
4. CLI menukar file primitif shadcn terpasang dengan versi registry beranimasi; `migrate` untuk format lama.
5. Komponen runtime memakai `motion`/`motion-v`; ikon memakai `IconWrapper` + tabel `animations`.
6. Test suite `test()` (`apps/v2/tests/test.ts:27`, 258 pemanggil) memverifikasi docs, a11y, dan interaksi.

**Yang menarik / gotcha:**
- Bukan dependency yang di-import: unit distribusinya adalah **salinan file** via CLI, jadi versi komponen di app user tidak otomatis ter-update.
- Ada dua generasi kode hidup berdampingan (`apps/v1` vs `apps/v2`) dengan komponen duplikat; perbaikan bisa mendarat di salah satu saja.
- Port React→Vue dilakukan manual dengan trik `containerRef = { get current() {...} }` (`GlyphBackground.vue:288-303`) supaya kode gambar bersama tetap jalan — coupling tinggi ke bentuk API React.
- Test tersebar sebagai spec docs (`a11y.spec.ts`, `claims.spec.ts`, dst.); dari pencarian, command CLI inti (`packages/cli/src/index.ts`) hanya tersentuh test migrasi (`packages/cli/test/migrate.test.ts:25`) — `animate`/`audit` tampak kurang teruji.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola registry + CLI copy-in kalau ingin komponen travel (kartu itinerary, timeline) dapat dipasang tanpa lock-in; jangan adopsi seluruh monorepo. Nilai utama = contoh motion per-interaksi dan pola varian ikon.
