# Grup D — Overlay, Navigasi, Emoji/Ikon

Read-only. Sumber kebenaran: kode di `adopt/`. Target: Next 16, React 19.3, Tailwind 4.
Layar yang dipetakan: 07 Focus Card Pre-Checkout, 12 Trip Debrief, 17 L3 ADHD Alarm,
18 Demo Controls. `adopt/` tidak diubah.

Catatan sumber desain: 17 file `layout/*.png` dan `layout/00 — ... .svg` adalah dokumen
HTML placeholder 9.466 byte identik (`file` mendeteksi "HTML document"), bukan render
desain. Kebutuhan layar diambil dari tabel seed prompt ini + `docs/SPEC.md` +
`docs/DESIGN-SYSTEM.md`.

## Ringkasan

| | |
|---|---|
| Item dipetakan | 6 |
| Verdict AS-IS (tanpa edit) | 4 |
| Verdict AS-IS + CLI | 0 |
| Verdict ADAPT-LIGHT | 1 |
| Verdict ADAPT | 1 |
| Verdict SEARCH_ONLINE | 0 |
| Emoji | `<img src="...webp">` praraster dari CDN, bukan WebGL/three |
| WebXR | tidak diusulkan (layar 07/12/17/18 seluruhnya DOM 2D) |

Konfirmasi emoji: `FluentEmoji` merender elemen gambar (`as = 'img'`, `src` dari CDN)
di `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103`. Gaya `3d` dan
`anim` memakai ekstensi `webp` di `adopt/lobehub-fluent-emoji/src/getFluentEmojiCDN/utils.ts#L25-L39`.
Tidak ada `three`, `canvas`, atau `WebGL` di `src/` (lihat Log Pencarian).

URL CDN default (aliyun): `https://registry.npmmirror.com/@lobehub/fluent-emoji-3d/latest/files/assets/1f600.webp`
Alternatif unpkg: `https://unpkg.com/@lobehub/fluent-emoji-3d@latest/assets/1f600.webp`
Keduanya dibentuk di `adopt/lobehub-fluent-emoji/src/getFluentEmojiCDN/index.tsx#L18-L31`.

## Versi dan Lisensi Repo

| Repo | next | react | tailwindcss | motion | Status vs target |
|---|---|---|---|---|---|
| shadcnblocks-kibo (apps/docs) | 16.1.6 | ^19.2.4 | ^4.2.1 | 12.35.1 | Cocok; React 19.2 vs target 19.3 |
| shadcnblocks-kibo (packages/deck) | — | ^19.2.0 | — | ^12.23.24 | motion 12, bukan 13 |
| lobehub-fluent-emoji | — | peer ^19.0.0 | — | 13.0.0 (devDependency, runtime tidak pakai) | Cocok |
| microsoft-fluentui-emoji | — | — | — | — | Aset saja, tanpa package.json |
| pmndrs-xr | — | ^19 (dev) | — | — | Library WebXR, three sebagai peer |
| google-xrblocks | — | — | — | — | SDK WebXR 0.25.0 |

Bukti versi: `adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L78`,
`adopt/shadcnblocks-kibo/apps/docs/package.json#L101-L101`,
`adopt/shadcnblocks-kibo/packages/deck/package.json#L10-L11`,
`adopt/lobehub-fluent-emoji/package.json#L136-L136`,
`adopt/pmndrs-xr/package.json#L39-L41`,
`adopt/google-xrblocks/package.json#L3-L3`.

| Repo | Lisensi | Bukti |
|---|---|---|
| shadcnblocks-kibo | MIT (teks MIT, tanpa field SPDX) | `adopt/shadcnblocks-kibo/license.md#L1-L7` |
| lobehub-fluent-emoji | MIT | `adopt/lobehub-fluent-emoji/LICENSE#L1-L1`, `adopt/lobehub-fluent-emoji/package.json#L19-L19` |
| lobehub/fluent-emoji-3d | MIT | `adopt/lobehub-fluent-emoji/packages/3d/package.json#L17-L17` |
| microsoft-fluentui-emoji | MIT | `adopt/microsoft-fluentui-emoji/LICENSE#L1-L1` |
| pmndrs-xr | MIT | `adopt/pmndrs-xr/package.json#L3-L3` |
| google-xrblocks | Apache-2.0 | `adopt/google-xrblocks/package.json#L42-L42` |

Perawatan (git log terakhir di checkout): kibo 2026-05-04, lobehub 2026-12-10,
microsoft 2026-08-24, pmndrs 2026-10-15, xrblocks 2026-12-11.

## Layar 07 — Focus Card Pre-Checkout

### 07 Focus Card Pre-Checkout — gestur swipe kartu fokus (SUDAH/NANTI)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L42-L57` (`DeckCards`), `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L207-L267` (`DeckCard`) |
| Alternatif | `Card` + `Button` (Grup A) AS-IS tanpa deck; deck dilepas karena desain hanya satu kartu |
| Dependency | `motion` ^12.23.24, `@radix-ui/react-use-controllable-state` ^1.2.2, `react` |
| Versi | Next 16.1.6, React 19.2.4, Tailwind 4.2.1, motion 12.35.1 (workspace deck memakai 12.23.24) |
| Lisensi | MIT (teks MIT, tanpa field SPDX) `adopt/shadcnblocks-kibo/license.md#L1-L7` |
| Catatan integrasi | Edit `DeckCard` (#L207-L267): tambah `useReducedMotion` dan set `transition={{ duration: 0 }}` saat aktif. `handleSwipe` (#L105-L131) memanggil `onSwipe(index, "left"\|"right")` sehingga arah kiri/kanan dipetakan ke NANTI/SUDAH. `DeckCards` memotong children ke `stackSize` (#L133-L136) dan mengembalikan `null` setelah kartu terakhir (#L138-L140), jadi indeks wajib di-reset per item fokus. Tombol SUDAH/NANTI tetap kontrol utama (akses keyboard); swipe adalah jalur opsional. Tidak ada guard reduced-motion dan tidak ada jalur keyboard di file (rg `useReducedMotion\|prefers-reduced` nihil). |

### 07 Focus Card Pre-Checkout — ikon 3D matte barang
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` (`FluentEmoji`), `adopt/lobehub-fluent-emoji/src/index.ts#L1-L1` |
| Alternatif | `microsoft-fluentui-emoji` PNG 256×256 sebagai aset statis; verdict ADAPT (salin aset ke `public/`, tanpa komponen React) |
| Dependency | `@lobehub/fluent-emoji` 5.0.1 (`@lobehub/emojilib`, `emoji-regex`, `url-join`) |
| Versi | next N/A, react peer ^19.0.0, tailwind N/A, motion N/A (runtime tidak mengimpor motion) |
| Lisensi | MIT `adopt/lobehub-fluent-emoji/LICENSE#L1-L1` |
| Catatan integrasi | Pakai `type="3d"` dan `size={128}`–`160` (prop `size` di #L31). Komponen default `as='img'` (#L52) sehingga cukup impor paket. Karena aset diambil dari CDN, mode offline (SPEC) butuh self-host paket `@lobehub/fluent-emoji-3d` atau `type="pure"`; kegagalan muat jatuh ke karakter emoji native lewat `onError` (#L98-L101). |

## Layar 12 — Trip Debrief

### 12 Trip Debrief — badge skor dan ikon barang terselamatkan
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` (`FluentEmoji`), `adopt/lobehub-fluent-emoji/src/getFluentEmojiCDN/index.tsx#L18-L31` (`getFluentEmojiCDN`) |
| Alternatif | `getFluentEmojiCDN` langsung tanpa komponen (#L26-L31) untuk `<Image>` Next; verdict ADAPT-LIGHT (tambah `remotePatterns` untuk host CDN) |
| Dependency | `@lobehub/fluent-emoji` 5.0.1 |
| Versi | next N/A, react peer ^19.0.0, tailwind N/A, motion N/A |
| Lisensi | MIT `adopt/lobehub-fluent-emoji/LICENSE#L1-L1` |
| Catatan integrasi | Dipakai sebagai badge dekoratif, bukan ikon kontrol: DESIGN-SYSTEM menetapkan ikon kontrol memakai Lucide SVG dan melarang emoji sebagai ikon kontrol (`docs/DESIGN-SYSTEM.md#L58-L58`). Ukuran default 40px (#L50), badge skor memakai `size={24}`–`32`. Peta rute pada layar ini bukan komponen Grup D; Grup E menangani Leaflet/OSM. |

## Layar 17 — L3 ADHD Alarm

### 17 L3 ADHD Alarm — fullscreen takeover + dismiss gate
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L47-L81` (`DialogContent`), `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L132-L143` (export) |
| Alternatif | `DialogStackOverlay` `adopt/shadcnblocks-kibo/packages/dialog-stack/index.tsx#L155-L187`; verdict ADAPT (harus menghapus `onClick={handleClick}` di #L183 dan melepas ketergantungan context di #L159-L163) |
| Dependency | `radix-ui` (Dialog), `lucide-react` (XIcon), `clsx`, `tailwind-merge` |
| Versi | Next 16.1.6, React 19.2.4, Tailwind 4.2.1, motion 12.35.1 |
| Lisensi | MIT (teks MIT, tanpa field SPDX) `adopt/shadcnblocks-kibo/license.md#L1-L7` |
| Catatan integrasi | `DialogContent` menerima `className` yang digabung lewat `twMerge` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/lib/utils.ts#L4-L6`), jadi takeover penuh dicapai dengan `className="h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none border-0"` di atas kelas default #L63. `showCloseButton={false}` (#L52, #L69-L77) menghapus tombol X. Gate: `open` dikendalikan state alarm dan hanya tombol `[SAYA SADAR]` yang menutup; `DialogContent` meneruskan seluruh props Radix Content (#L54-L66) sehingga `onEscapeKeyDown`/`onInteractOutside` dapat memanggil `preventDefault()` tanpa mengubah file. Kedua nama prop itu berasal dari API Radix Content, bukan simbol lokal repo. `DialogOverlay` dirender tanpa prop (#L59) dan tidak perlu diubah karena konten menutupi viewport. |

## Layar 18 — Demo Controls Drawer

### 18 Demo Controls — drawer bawah berisi 6 pintasan
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L48-L73` (`DrawerContent`), `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L124-L135` (export) |
| Alternatif | `Sheet` `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/sheet.tsx#L47-L70` (`SheetContent`, `side="bottom"` di #L51 dan #L68-L70); verdict AS-IS, tanpa gesture drag vaul |
| Dependency | `vaul` ^1.1.2 (import #L4), `clsx`, `tailwind-merge` |
| Versi | Next 16.1.6, React 19.2.4, Tailwind 4.2.1, motion 12.35.1 |
| Lisensi | MIT (teks MIT, tanpa field SPDX) `adopt/shadcnblocks-kibo/license.md#L1-L7` |
| Catatan integrasi | Cukup ganti import ke `@/components/ui/drawer`. Varian arah bawah sudah disiapkan lewat `data-[vaul-drawer-direction=bottom]` (#L61); handle drag ada di #L68. Daftar 6 pintasan diisi sebagai children `DrawerContent`. `DrawerTitle`/`DrawerDescription` (#L98-L122) wajib dipakai agar dialog punya nama aksesibel. `DrawerFooter` (#L88-L96) menampung tombol trigger alarm/debrief. Tidak ada guard reduced-motion di file. |

### 18 Demo Controls — label pintasan keyboard
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/kbd.tsx#L3-L16` (`Kbd`), `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/kbd.tsx#L18-L28` (`KbdGroup`) |
| Alternatif | tidak ada kandidat lain di `adopt/` untuk elemen `<kbd>` |
| Dependency | `clsx`, `tailwind-merge` (tanpa paket UI tambahan) |
| Versi | Next 16.1.6, React 19.2.4, Tailwind 4.2.1, motion 12.35.1 |
| Lisensi | MIT (teks MIT, tanpa field SPDX) `adopt/shadcnblocks-kibo/license.md#L1-L7` |
| Catatan integrasi | Elemen `<kbd>` native, aman untuk SSR, tanpa `"use client"`. Dipakai untuk label seperti `⌘K` pada daftar pintasan drawer. |

## Micro-interaction

| Kebutuhan | Trigger | Durasi/easing | Reduced-motion | Haptic | Bukti |
|---|---|---|---|---|---|
| Exit kartu fokus saat swipe | Drag melewati `threshold` 150px | `duration: 0.3`, `easeOut`; kartu keluar ke x ±500 lalu opacity 0 | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L47-L47`, `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L231-L258` |
| Angkat kartu saat digenggam | `whileDrag` | `scale: 1.05` | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L257-L257` |
| Rotasi kartu mengikuti jari | Motion value `x` | `useTransform(x, [-200, 200], [-25, 25])` | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L214-L220` |
| Masuk takeover alarm | `open` Dialog | `zoom-in-95` + fade, `duration-200` | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L63-L63` |
| Buka/tutup drawer | Trigger vaul | Nilai durasi tidak ditulis di file; overlay memakai `animate-in`/`fade-in-0` | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L32-L73` |
| Pulse penanda alarm | Status aktif | `animate-ping` (keyframe milik Tailwind, bukan nilai di repo) | Tidak ada guard di file | Tidak ada | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L23-L32` |

Reduced-motion: `rg -n 'useReducedMotion|prefers-reduced' adopt/shadcnblocks-kibo/packages/{deck,dialog-stack} adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/{dialog,drawer}.tsx` → nihil. Guard wajib ditambah di lapisan aplikasi untuk tiga animasi otomatis (exit kartu, takeover, ping).
Haptic: `rg -n 'navigator.vibrate' adopt/shadcnblocks-kibo` → nihil. Pola getar alarm `[250, 100, 250, 100, 400]` berasal dari desain (`docs/SPEC.md#L140`), bukan dari kode `adopt/`; implementasi berada di lapisan aplikasi.

## Repo yang tidak diusulkan

- `dialog-stack` — tidak dipakai. Wadahnya `max-w-lg` di tengah viewport (`adopt/shadcnblocks-kibo/packages/dialog-stack/index.tsx#L219-L227`), bukan takeover fullscreen (17) atau drawer (18); layar 07/12 tidak memakai wizard modal bertingkat. Navigasi Next/Previous-nya (`#L377-L429`, `#L431-L484`) tidak menggantikan alur antar layar penuh.
- `kanban` — tidak dipakai. `KanbanBoard` adalah kolom droppable dengan dnd-kit (`adopt/shadcnblocks-kibo/packages/kanban/index.tsx#L66-L90`); tidak ada papan/kolom pada 07/12/17/18.
- `calendar` — tidak dipakai. `CalendarBody` merender grid bulan dari `features` (`adopt/shadcnblocks-kibo/packages/calendar/index.tsx#L189-L310`); tidak ada pemilih tanggal pada 07/12/17/18.
- WebXR (`pmndrs/xr`, `google/xrblocks`) — tidak diusulkan. `requestSession` menolak jalan tanpa `navigator.xr` dan tanpa manajer three.js (`adopt/pmndrs-xr/packages/xr/src/store.ts#L786-L796`), sedangkan `xrblocks` mengimpor `three` (`adopt/google-xrblocks/src/singletons.ts#L1-L1`) dan mensyaratkan `WebGLRenderer` (`adopt/google-xrblocks/src/xrblocks.ts#L38-L38`). Keempat layar adalah DOM 2D; peta layar 12 adalah Leaflet/OSM 2D (`docs/SPEC.md#L23-L23`), bukan scene WebGL.

## Catatan integrasi lintas repo

- Semua komponen kibo yang dipakai berstatus `"use client"`: `DeckCards` (`adopt/shadcnblocks-kibo/packages/deck/index.tsx#L1-L1`), `DialogContent` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L1-L1`), `Drawer` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L1-L1`). Impor di dalam client boundary.
- Kibo sudah Tailwind 4 dan motion 12; jangan menaikkan ke motion 13 karena `DeckCard` memakai API `motion/react` 12 (`adopt/shadcnblocks-kibo/packages/deck/index.tsx#L4-L9`).
- Registry CLI kibo: `npx -y shadcn@latest add https://www.kibo-ui.com/r/deck.json`, dibentuk dari `new URL(\`r/${packageName}.json\`, "https://www.kibo-ui.com")` di `adopt/shadcnblocks-kibo/scripts/index.ts#L21-L26`. Komponen shadcn-ui memakai format registry `components.json` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/components.json#L1-L21`), jadi `drawer`/`dialog`/`kbd` dapat diambil lewat `npx shadcn@latest add`.
- `FluentEmoji` tidak butuh Tailwind dan tidak terikat Next; satu-satunya penyesuaian adalah host CDN bila memakai `next/image` (`remotePatterns`). Untuk mode offline, self-host paket aset.

## Log pencarian (klaim absen)

1. `rg -n 'three|canvas|webgl|WebGLRenderer' adopt/lobehub-fluent-emoji/src` → nihil.
2. `rg -n 'navigator.vibrate' adopt/shadcnblocks-kibo` → nihil.
3. `rg -n 'useReducedMotion|prefers-reduced' adopt/shadcnblocks-kibo/packages/{deck,dialog-stack} adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/{dialog,drawer}.tsx` → nihil.
4. `rg -n 'deck|dialog-stack' adopt/shadcnblocks-kibo/packages --glob package.json` → hanya `packages/deck` dan `packages/dialog-stack` (tidak ada paket bottom-sheet lain).

