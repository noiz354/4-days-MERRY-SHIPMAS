# INDEX — Peta Kebutuhan UI → Komponen `adopt/` (Family Travel Co-Pilot)

Status: hasil konsolidasi Grup A–F + gap layar 01/09 yang tidak tercakup TUGAS GRUP mana pun.
**Verdict final ada di `VERIFIED.md`** — audit balik menurunkan 15 dari 32 klaim AS-IS/AS-IS+CLI
(hasil akhir: AS-IS 13 · AS-IS+CLI 4 · ADAPT-LIGHT 40 · ADAPT 47 · SEARCH_ONLINE 1). Tabel §2 di
bawah adalah verdict pra-verifikasi; pakai angka `VERIFIED.md` untuk keputusan build.
Sumber kebenaran: kode di `adopt/<repo>/`. Setiap baris merujuk file+baris; detail per kebutuhan
(alternatif, dependency, catatan integrasi) ada di file grup masing-masing.
Tanggal: 12 Des 2026. Target stack: **Next 16, React 19.3, Tailwind 4**.

## 0. Ringkasan verdict

Total kebutuhan dipetakan: **105** — AS-IS 19 · AS-IS + CLI 13 · ADAPT-LIGHT 27 · ADAPT 45 · SEARCH_ONLINE 1.

| Grup | File | Kebutuhan | AS-IS | AS-IS+CLI | ADAPT-LIGHT | ADAPT | SEARCH_ONLINE |
|---|---|---|---|---|---|---|---|
| A | `A-primitives.md` | 19 | 1 | 0 | 15 | 3 | 0 |
| B | `B-motion.md` | 19 | 4 | 2 | 1 | 12 | 0 |
| C | `C-audio.md` | 14 | 1 | 8 | 0 | 5 | 0 |
| D | `D-overlay.md` | 6 | 4 | 0 | 1 | 1 | 0 |
| E | `E-data.md` | 17 | 7 | 2 | 1 | 6 | 1 |
| F | `F-platform.md` | 23 | 1 | 0 | 6 | 16 | 0 |
| I (gap) | `INDEX.md` §3 | 7 | 1 | 1 | 3 | 2 | 0 |

## 1. Peringatan sumber: `layout/` bukan desain

18 file di `layout/` (17 PNG + 1 SVG) semuanya **HTML document berukuran identik 9.466 byte** —
shell/error page, bukan raster desain. Verifikasi: `file layout/*` → `HTML document, ASCII text`;
`ls -l layout` → seluruh file 9466 byte; `head -c 200 layout/01*.png` → `<!doctype html>`.
Konsekuensi: kebutuhan pada matriks ini berasal dari tabel seed prompt + `docs/SPEC.md` +
`docs/DESIGN-SYSTEM.md` (mis. §4 `transition-[transform,box-shadow] duration-75 ease-out`,
§6 `MotionConfig reducedMotion="user"`), **bukan** dari membaca desain. Verdict "fit" di
VERIFIED.md harus dinilai terhadap seed/spec itu, bukan terhadap gambar yang tidak ada.

## 2. Matriks kebutuhan → verdict → sumber → versi

Kolom Versi = `next / react / tailwind / motion` repo sumber, dibaca dari `package.json`
(detail baris di §1 tiap file grup). G = grup; **I** = gap yang dipetakan konsolidator.
† `shadcn-ui-ui`: angka dari `apps/v4`; root repo masih Tailwind 3.4.18.

| # | Layar | Kebutuhan | Verdict | Sumber (file#L, simbol) | Versi sumber | G |
|---|---|---|---|---|---|---|
| 1 | 02 Onboarding Step 1 | input teks | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input.tsx#L4-L18` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 2 | 02 Onboarding Step 1 | progress step | **AS-IS** | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/stepper.tsx#L77-L477` | N16.3.8 R19.2.7 TW4.3.1 m12.38 | A |
| 3 | 02 Onboarding Step 1 | segmented control peran | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/toggle-group.tsx#L22-L83` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 4 | 03 Step 2 Roster | chip kebutuhan khusus | **ADAPT-LIGHT** | `adopt/irsyadadl-intentui/src/components/ui/tag-group.tsx#L16-L60` | N16.4.6 R19.2.6 TW4.3.5 m12.38 | A |
| 5 | 03 Step 2 Roster | list dinamis (tambah/hapus anggota) | **ADAPT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/examples/form-rhf-array.tsx#L46-L160` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 6 | 04 Step 3 Route | date/time picker | **ADAPT-LIGHT** | `adopt/irsyadadl-intentui/src/components/ui/date-picker.tsx#L25-L76` | N16.4.6 R19.2.6 TW4.3.5 m12.38 | A |
| 7 | 04 Step 3 Route | field rute | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-group.tsx#L11-L170` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 8 | 04 Step 3 Route | select kendaraan | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/select.tsx#L9-L189` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 9 | 05 Step 4 Plan Ready | badge Flashback | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/badge.tsx#L6-L47` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 10 | 05 Step 4 Plan Ready | kartu cuaca | **ADAPT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L15` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 11 | 05 Step 4 Plan Ready | kartu ringkasan | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L91` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 12 | 06 Join Family | input kode 6 digit | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/input-otp.tsx#L8-L76` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 13 | 06 Join Family | kartu konfirmasi identitas | **ADAPT-LIGHT** | `adopt/irsyadadl-intentui/src/components/ui/card.tsx#L3-L90` | N16.4.6 R19.2.6 TW4.3.5 m12.38 | A |
| 14 | 07 Focus Card | Flip kartu (opsional) | **ADAPT** | `adopt/codse-animata/animata/card/flip-card.tsx#L38-L77` (`FlipCard`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 15 | 07 Focus Card | Kartu fokus tunggal, dua aksi (SUDAH / NANTI) | **ADAPT** | `adopt/codse-animata/animata/card/card-stack.tsx#L333-L358` (`advance`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 16 | 07 Focus Card | gestur swipe kartu fokus (SUDAH/NANTI) | **ADAPT** | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L42-L57` | N16.1.6 R19.2.4 TW4.2.1 m12.35 | D |
| 17 | 07 Focus Card | ikon 3D matte barang | **AS-IS** | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | lib npm; React peer ^19 | D |
| 18 | 08 Arrival Offloading | Kartu perishable masuk (enter card) | **ADAPT** | `adopt/codse-animata/animata/card/notification-card.tsx#L27-L38` (`NotificationCard`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 19 | 10 Bento Overview | angka metrik yang menghitung naik | **AS-IS** | `adopt/codse-animata/animata/text/counter.tsx#L50-L88` (`Counter`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 20 | 10 Bento Overview | badge peran/status kecil di kartu | **ADAPT** | `adopt/untitleduico-react/components/base/badges/badges.tsx#L129-L165` (`Badge`) | N16.3.6 R19.3.0 TW4.3.3 m13.4 | E |
| 21 | 10 Bento Overview | grid bento (kartu peran berukuran beda) | **ADAPT** | `adopt/codse-animata/animata/bento-grid/eleven.tsx#L16-L81` (`Modern`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 22 | 10 Bento Overview | kartu peran / anggota keluarga | **AS-IS** | `adopt/codse-animata/animata/list/avatar-list.tsx#L48-L93` (`AvatarList`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 23 | 10 Bento Overview | progress bar progres pengemasan | **AS-IS** | `adopt/codse-animata/animata/graphs/progress.tsx#L15-L67` (`Progress`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 24 | 10 Bento Overview | progress ring skor (satu nilai, ada angka tengah) | **AS-IS** | `adopt/codse-animata/animata/graphs/gauge-chart.tsx#L21-L104` (`GaugeChart`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 25 | 10 Bento Overview | ring bertumpuk untuk 3 sub-skor | **AS-IS** | `adopt/codse-animata/animata/graphs/ring-chart.tsx#L72-L115` (`RingChart`) | N16.4.6 R19 TW4.3.0 m12.38 | E |
| 26 | 10 Bento Overview | tile ikon di dalam kartu bento | **AS-IS** | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/icon-tile.tsx#L29-L60` (`iconTileVariants`) | N16.3.8 R19.2.7 TW4.3.1 m12.38 | E |
| 27 | 11 Settings & Hardware | list toggle | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/switch.tsx#L7-L34` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 28 | 11 Settings & Hardware | status koneksi | **ADAPT-LIGHT** | `adopt/shadcnblocks-kibo/packages/status/index.tsx#L5-L62` | N16.1.6 R19.2.4 TW4.2.1 m12.35 | A |
| 29 | 11 Settings & Hardware | tombol pairing | **ADAPT-LIGHT** | `adopt/irsyadadl-intentui/src/components/ui/button.tsx#L97-L112` | N16.4.6 R19.2.6 TW4.3.5 m12.38 | A |
| 30 | 12 Trip Debrief | badge skor dan ikon barang terselamatkan | **AS-IS** | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | lib npm; React peer ^19 | D |
| 31 | 12 Trip Debrief | badge skor/grade (A/B/C) di header debrief | **ADAPT-LIGHT** | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/badge.tsx#L80-L97` (`Badge`) | N16.3.8 R19.2.7 TW4.3.1 m12.38 | E |
| 32 | 12 Trip Debrief | donut total dengan angka di tengah | **ADAPT** | `adopt/keenthemes-reui/registry-reui/bases/radix/components/chart/c-chart-19.tsx#L20-L37` (`Pie`) | N16.3.8 R19.2.7 TW4.3.1 m12.38 | E |
| 33 | 12 Trip Debrief | gantt fase perjalanan (bar horizontal per fase) | **ADAPT** | `adopt/shadcnblocks-kibo/packages/gantt/index.tsx#L71-L78` (`GanttFeature`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | E |
| 34 | 12 Trip Debrief | heatmap aktivitas harian trip | **AS-IS + CLI** | `adopt/shadcnblocks-kibo/packages/contribution-graph/index.tsx#L226-L240` (`ContributionGraphProps`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | E |
| 35 | 12 Trip Debrief | kalender tanggal trip (30 hari terakhir) | **ADAPT** | `adopt/shadcnblocks-kibo/packages/calendar/index.tsx#L46-L47` (`useCalendarMonth`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | E |
| 36 | 12 Trip Debrief | peta rute perjalanan | **SEARCH_ONLINE** | `TIDAK DITEMUKAN DI KODE` (6 query rg nihil; jejak registry `directory.json#L2299-L2301`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | E |
| 37 | 12 Trip Debrief | radial skor multi-metrik (3–5 sub-skor) | **ADAPT** | `adopt/keenthemes-reui/registry-reui/bases/radix/components/chart/c-chart-25.tsx#L22-L33` (`RadialBarChart`) | N16.3.8 R19.2.7 TW4.3.1 m12.38 | E |
| 38 | 12 Trip Debrief | tabel rincian metrik per anggota | **AS-IS + CLI** | `adopt/shadcnblocks-kibo/packages/table/index.tsx#L59-L93` (`TableProvider`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | E |
| 39 | 12 Trip Debrief | timeline fase trip (Diambil → Tiba → Selesai) | **AS-IS** | `adopt/keenthemes-reui/registry-reui/bases/radix/reui/timeline.tsx#L36-L76` (`Timeline`) | N16.3.8 R19.2.7 TW4.3.1 m12.38 | E |
| 40 | 13 Micro Press/Swipe | Haptic pada aksi (dismiss / konfirmasi) | **ADAPT** | `adopt/google-xrblocks/src/addons/phone-companion/PhoneControllerPage.ts#L519` | SDK WebXR 0.25.0 (bukan app Next) | B |
| 41 | 13 Micro Press/Swipe | Press feedback 1-tap pada tombol (ripple/ring) | **ADAPT** | `adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/click/index.tsx#L64-L129` (`Click`) | N16.5.0 R19.3 TW4.3.3 m15.0.2 | B |
| 42 | 13 Micro Press/Swipe | Press pada kartu (scale spring + release) | **AS-IS** | `adopt/codse-animata/animata/card/card-stack.tsx#L46-L67` (`PROMOTE_SPRING`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 43 | 13 Micro Press/Swipe | Swipe-to-dismiss kartu | **ADAPT** | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L207-L267` (`DeckCard`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | B |
| 44 | 16 Phase Complete | Konten sheet berganti fase (tinggi dinamis) | **ADAPT** | `adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/auto-height/index.tsx#L21-L69` (`AutoHeight`) | N16.5.0 R19.3 TW4.3.3 m15.0.2 | B |
| 45 | 16 Phase Complete | Sheet fase dengan snap point | **AS-IS + CLI** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134` (`Drawer`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | B |
| 46 | 16 Phase Complete | Tombol fase 1-tap (idle → loading → selesai) | **ADAPT** | `adopt/codse-animata/animata/button/status-button.tsx#L8-L58` (`StatusButton`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 47 | 17 L3 Alarm Overlay | Dismiss gate (tidak bisa ditutup tanpa aksi sadar) | **ADAPT** | `adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L1059-L1063` (`dismissible`) | N16.5.0 R19.3 TW4.3.3 m15.0.2 | B |
| 48 | 17 L3 Alarm Overlay | Fullscreen takeover | **ADAPT** | `adopt/codse-animata/animata/overlay/modal.tsx#L8-L83` (`Modal`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 49 | 17 L3 Alarm Overlay | Pulsing (denyut peringatan) | **ADAPT** | `adopt/codse-animata/animata/button/icon-ripple.tsx#L30-L55` (`IconRipple`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 50 | 17 L3 Alarm Overlay | fullscreen takeover + dismiss gate | **ADAPT-LIGHT** | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L47-L81` | N16.1.6 R19.2.4 TW4.2.1 m12.35 | D |
| 51 | 18 Demo Controls | Drawer daftar pintasan + tombol trigger | **AS-IS + CLI** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134` (`Drawer`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | B |
| 52 | 18 Demo Controls | daftar pintasan | **ADAPT** | `adopt/irsyadadl-intentui/src/components/ui/keyboard.tsx#L6-L17` | N16.4.6 R19.2.6 TW4.3.5 m12.38 | A |
| 53 | 18 Demo Controls | drawer | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 54 | 18 Demo Controls | drawer bawah berisi 6 pintasan | **AS-IS** | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L48-L73` | N16.1.6 R19.2.4 TW4.2.1 m12.35 | D |
| 55 | 18 Demo Controls | label pintasan keyboard | **AS-IS** | `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/kbd.tsx#L3-L16` | N16.1.6 R19.2.4 TW4.2.1 m12.35 | D |
| 56 | 18 Demo Controls | tombol trigger | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L40-L63` | N16.4.5 R19.2.3 TW4.3.0 m12.12† | A |
| 57 | Lintas layar | Hook reduced-motion (dipakai lintas komponen) | **AS-IS** | `adopt/codse-animata/hooks/use-prefers-reduced-motion.ts#L1-L26` (`usePrefersReducedMotion`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 58 | Lintas layar | Shared layout transition (indikator pindah antar item) | **ADAPT** | `adopt/codse-animata/animata/navigation/nav-tabs.tsx#L26-L45` | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 59 | Lintas layar | Skeleton kartu kategori | **ADAPT-LIGHT** | `adopt/codse-animata/animata/skeleton/category-skeleton.tsx#L16-L44` (`CategorySkeleton`) | N16.4.6 R19 TW4.3.0 m12.38 | B |
| 60 | Lintas layar | Skeleton loading | **AS-IS** | `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13` (`Skeleton`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | B |
| 61 | Lintas layar | Toast (notifikasi selesai fase / undo) | **AS-IS** | `adopt/emilkowalski-sonner/src/index.tsx#L604-L899` (`Toaster`) | lib npm; React peer ^18\|\|^19 | B |
| 62 | Offline | Banner/kartu status koneksi persisten | **ADAPT-LIGHT** | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 63 | Offline | Daftar antrean offline (pending/completed/failed) + tombol sync | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-sync/components/BackgroundSyncExample.tsx#L272-L339` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 64 | Offline | Halaman fallback penuh saat dokumen gagal dimuat | **ADAPT-LIGHT** | `adopt/smarts-uz-js-next-pwa-serwist/app/offline/page.tsx#L6-L23` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 65 | Offline | Kartu detail koneksi (tipe, downlink, RTT, data saver) | **ADAPT-LIGHT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/network-info/components/NetworkInfo.tsx#L187-L237` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 66 | Offline | Wiring fallback dokumen di service worker | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/sw.ts#L22-L31` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 67 | Install | Banner bawah dengan tombol Install + dismiss | **ADAPT** | `adopt/bentwnghk-speakAI/src/components/install-prompt.tsx#L9-L50` | N15 R19 TW4 m12.38 | F |
| 68 | Install | Deteksi "sudah terinstall" dan tombol install inline | **ADAPT-LIGHT** | `adopt/smarts-uz-js-next-pwa-serwist/components/PWAInstallPrompt.tsx#L12-L81` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 69 | Install | Kartu panduan Add to Home Screen iOS | **ADAPT-LIGHT** | `adopt/david-randoll-push-notification-nextjs/src/components/IosInstallGuide.tsx#L9-L49` | N16.3.1 R19.2.8 TW4 | F |
| 70 | Notifikasi | Alert permission diminta + tombol aktifkan | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L384-L398` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 71 | Notifikasi | Alert permission ditolak (arahkan ke setelan browser) | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L400-L408` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 72 | Notifikasi | Banner versi baru tersedia + tombol Refresh | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L452-L466` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 73 | Notifikasi | Kartu status langganan + tombol Subscribe | **ADAPT** | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L6-L54` | N16.3.1 R19.2.8 TW4 | F |
| 74 | Notifikasi | Kontrol App Badge (set/clear) | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/badge/components/BadgeApiExample.tsx#L34-L100` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 75 | Notifikasi | Panduan khusus Brave (push service nonaktif) | **ADAPT** | `adopt/david-randoll-push-notification-nextjs/src/components/BraveGoogleServicesGuide.tsx#L12-L85` | N16.3.1 R19.2.8 TW4 | F |
| 76 | Notifikasi | Pesan browser tidak mendukung / konteks tidak aman | **ADAPT** | `adopt/david-randoll-push-notification-nextjs/src/components/UnsupportedNotificationMessage.tsx#L4-L40` | N16.3.1 R19.2.8 TW4 | F |
| 77 | Wake lock | Hook logika request/release | **AS-IS** | `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts#L13-L99` | lib npm; React peer 16.8-19 | F |
| 78 | Wake lock | Kartu status + tombol aktif/nonaktif + auto-release | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L119-L220` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 79 | 11 Settings & Hardware | Alert "install dulu" untuk notifikasi (sidebar) | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L415-L423` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 80 | 11 Settings & Hardware | Badge status koneksi (online/offline + kualitas) | **ADAPT-LIGHT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/network-info/components/NetworkInfo.tsx#L123-L240` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 81 | 11 Settings & Hardware | Baris toggle settings (label + deskripsi + kontrol) | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L342-L364` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 82 | 11 Settings & Hardware | Kartu info perangkat (baterai, servis, karakteristik) | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L330-L399` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 83 | 11 Settings & Hardware | Panel settings bergrup (kartu Notifications/Appearance) | **ADAPT** | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L70-L99` | Vite SPA + MUI; GPL-2.0/Apache-2.0 | F |
| 84 | 11 Settings & Hardware | Tombol pairing + status perangkat terhubung | **ADAPT** | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L261-L316` | N14.2 R18.3 TW4.0 (di bawah target; tanpa LICENSE) | F |
| 85 | 14 Voice PTT | Badge/indikator visual status mic | **ADAPT** | `adopt/audiocn-ui/components/blocks/mic-setup/mic-setup.tsx#L306-L318` (`active`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 86 | 14 Voice PTT | Haptic saat PTT ditekan | **ADAPT** | `adopt/audiocn-ui/hooks/use-copy-to-clipboard.ts#L47-L50` | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 87 | 14 Voice PTT | Level meter dB | **AS-IS + CLI** | `adopt/audiocn-ui/components/ui/level-meter.tsx#L710` (`LevelMeter`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 88 | 14 Voice PTT | Pemutar TTS alternatif (lobe) | **ADAPT** | `adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx#L53-L179` (`AudioPlayer`) | lib npm; React peer ^19 | C |
| 89 | 14 Voice PTT | Pemutar balasan TTS | **AS-IS + CLI** | `adopt/audiocn-ui/components/ui/audio-player.tsx#L210-L253` (`AudioPlayer`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 90 | 14 Voice PTT | Pola walkie-talkie utuh (rekam → kirim → putar balasan → rekam lagi) | **ADAPT** | `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L299-L341` | — | C |
| 91 | 14 Voice PTT | Readout dB numerik | **AS-IS + CLI** | `adopt/audiocn-ui/components/ui/db-readout.tsx#L96-L120` (`DbReadout`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 92 | 14 Voice PTT | Rekam PTT jadi blob | **AS-IS** | `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79` (`useAudioRecorder`) | lib npm; React peer ^19 | C |
| 93 | 14 Voice PTT | Ring pulse saat tombol PTT ditekan | **ADAPT** | `adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L491-L502` | — | C |
| 94 | 14 Voice PTT | Status mic (idle / acquiring / active / denied / unavailable / error) | **AS-IS + CLI** | `adopt/audiocn-ui/hooks/use-microphone.ts#L5-L11` (`MicrophoneStatus`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 95 | 14 Voice PTT | Sumber sinyal mic → frame (Web Audio) | **AS-IS + CLI** | `adopt/audiocn-ui/hooks/use-microphone.ts#L96-L103` (`useMicrophone`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 96 | 14 Voice PTT | Waveform live | **AS-IS + CLI** | `adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375` (`LiveWaveform`) | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 97 | 14 Voice PTT | scroll riwayat level | **AS-IS + CLI** | `adopt/audiocn-ui/components/examples/live-waveform-microphone.tsx#L9-L20` | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 98 | Lintas layar | Ballistics level meter (naik/turun + peak hold) | **AS-IS + CLI** | `adopt/audiocn-ui/components/ui/level-meter.tsx#L710` | N16.3.8 R19.3.0 TW4.3.3 m13.4 | C |
| 99 | 01 Entry Screen | 3 CTA besar (Mulai / Gabung / Demo) | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/button.tsx#L40-L63` (`Button`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | I |
| 100 | 01 Entry Screen | toggle bahasa EN/ID | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/toggle-group.tsx#L22-L83` (`ToggleGroup, ToggleGroupItem`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | I |
| 101 | 01 Entry Screen | kartu pilihan (Mulai / Gabung) | **ADAPT-LIGHT** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/card.tsx#L4-L91` (`Card`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | I |
| 102 | 09 AI Vision Sweep | upload / drag-drop foto (jepret = input capture) | **AS-IS** | `adopt/shadcnblocks-kibo/packages/dropzone/index.tsx#L36-L202` (`Dropzone, DropzoneContent, DropzoneEmptyState`) | N16.1.6 R19.2.4 TW4.2.1 m12.35 | I |
| 103 | 09 AI Vision Sweep | kamera live + loop inferensi | **ADAPT** | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L287-L341` (`CameraFeed`) | Vite R19 (tanpa LICENSE) | I |
| 104 | 09 AI Vision Sweep | overlay bounding box di canvas | **ADAPT** | `adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx#L485-L530` (`CameraFeed (overlayCanvas, strokeRect)`) | Vite R19 (tanpa LICENSE) | I |
| 105 | 09 AI Vision Sweep | guardrail HITL (konfirmasi sebelum simpan) | **AS-IS + CLI** | `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/alert-dialog.tsx#L183-L196` (`AlertDialog, AlertDialogAction, AlertDialogCancel`) | N16.4.5 R19.2.3 TW4.3.0 m12.12† | I |

## 3. Gap yang tidak tercakup TUGAS GRUP

Layar 01 (Entry Screen) dan 09 (AI Vision Sweep) tidak ada di fokus Grup A–F. Baris I di
matriks berasal dari sumber berikut, dibuka langsung oleh konsolidator:

- 01 CTA/toggle/kartu: file `apps/v4` milik `shadcn-ui-ui` yang sama dengan baris Grup A.
- 09 upload: `adopt/shadcnblocks-kibo/packages/dropzone/index.tsx#L36-L202` — paket internal kibo,
  dependency `react-dropzone ^14.3.8` + `lucide-react` (`packages/dropzone/package.json#L8-L13`),
  import hanya `@/components/ui/button` + `@/lib/utils` (L7-L8) → AS-IS dengan ganti alias impor.
- 09 kamera + bounding box: `adopt/darknecrocities-GeminiHackathon-Crowdsense-/components/CameraFeed.tsx`
  (`#L287-L341` loop inferensi, `#L485-L530` `strokeRect` overlay). Repo **tanpa LICENSE** → ADAPT
  (tulis ulang idenya), bukan AS-IS.
- 09 guardrail HITL: `alert-dialog.tsx` registry shadcn (`npx shadcn add alert-dialog`),
  dependency `radix-ui` (`alert-dialog.tsx#L5`).

## 4. SEARCH_ONLINE (tersisa)

| Kebutuhan | Layar | Bukti nihil | String pencarian siap pakai |
|---|---|---|---|
| Peta rute perjalanan (polyline + marker) | 12 Trip Debrief | 6 query rg ke seluruh `adopt/` nihil; jejak terdekat hanya entri registry `adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301` (`@mapcn`, MapLibre) | `shadcn map component maplibre mapcn.dev registry` · `react-leaflet leaflet marker polyline route map component` |

Kriteria wajib saat memilih online: dukung polyline + marker berlabel, React 19, CSS tidak bocor
global, dan bisa `dynamic(..., { ssr: false })` (Next 16 App Router).

## 5. Bentrok versi nyata

| Konflik | Fakta (bukti) | Dampak |
|---|---|---|
| Tailwind 3 vs 4 | `shadcn-ui-ui` root `^3.4.18`, tetapi file yang dipakai berasal dari `apps/v4` `^4.3.0` (`adopt/shadcn-ui-ui/apps/v4/package.json`) | jangan salin config root repo itu; ambil file registry v4 |
| motion 12 vs 13 vs 15 | `codse-animata` 12.38, `irsyadadl` 12.38, `keenthemes` 12.38, `kibo` 12.35, `shadcn-ui-ui` 12.12; `untitleduico-react` 13.4, `audiocn-ui` 13.4; `imskyleen-animate-ui` catalog 15.0.2 (peer `^14\|\|^15`) | pin satu major di target (12.38 paling banyak dipakai) atau isolasi per komponen |
| `AnimatePresence` di motion 13 | dipakai di `audiocn-ui` (13.4.6) dan `untitleduico-react` (13.4.4) | premis prompt "AnimatePresence hanya motion 12" gugur; bukan alasan menolak komponen |
| Next/React di bawah target | `smarts-uz` Next 14.2/React 18.3; `bentwnghk-speakAI` Next 15/React 19.0; `ntfy` Vite/MUI; `Crowdsense` Vite/React 19 | komponen dari repo ini butuh adaptasi/rewrite; `smarts-uz` juga tanpa LICENSE |
| React 19.2 vs 19.3 | mayoritas repo 19.2.x; `untitleduico-react`, `audiocn-ui`, `animate-ui` 19.3 | audiocn wajib React ≥19.2 (`useEffectEvent`), aman di 19.3 |

## 6. Lisensi (cek file, bukan README)

| Repo | SPDX | Bukti | Boleh AS-IS? |
|---|---|---|---|
| shadcn-ui-ui, irsyadadl-intentui, untitleduico-react, keenthemes-reui, codse-animata | MIT | `LICENSE`/`LICENSE.md`#L1 | ya |
| shadcnblocks-kibo | MIT (teks, tanpa header SPDX) | `license.md#L1-L7` | ya |
| audiocn-ui, lobehub-lobe-tts, lobehub-fluent-emoji, microsoft-fluentui-emoji, pmndrs-xr, emilkowalski-sonner, jorisre-react-screen-wake-lock, david-randoll-push-notification-nextjs | MIT | file LICENSE masing-masing | ya |
| imskyleen-animate-ui | MIT + Commons Clause | `LICENSE.md#L1-L15` | ya untuk produk; dilarang jual ulang komponen |
| bentwnghk-speakAI, google-xrblocks | Apache-2.0 | `LICENSE#L1` | ya, wajib notice |
| web-push-libs-web-push | MPL-2.0 | `LICENSE#L1-L5` | ya, file yang dimodifikasi tetap MPL |
| binwiederhier-ntfy | Apache-2.0 (utama) + GPLv2 (bagian) | `LICENSE#L1-L2`, `LICENSE.GPLv2#L1-L2` | **tidak** untuk disalin ke produk tertutup; tulis ulang UI-nya |
| smarts-uz-js-next-pwa-serwist | MIT hanya di `package.json`, tanpa file LICENSE | `package.json#L51-L63` | tidak (aturan: tanpa file = tidak) |
| PankajKumardev-ai-voice-agent, Crowdsense, David-Pjs-Aide, vercel-ai-sdk-rag-starter | tidak ada file LICENSE | `ls` root kosong | tidak; maksimal tulis ulang ide |

## 7. Bentrok verdict antar grup (wajib diputuskan G)

- **Drawer** layar 18: Grup A menilai `ADAPT-LIGHT` (`shadcn-ui-ui/.../drawer.tsx#L7-L134`), Grup B
  menilai `AS-IS + CLI` untuk file yang sama. Satu harus turun; alasan A: butuh kelas/varian
  ukuran; alasan B: registry item bisa dipasang apa adanya.
- **Dialog takeover** layar 17: Grup D `ADAPT-LIGHT` (`kibo dialog.tsx#L47-L81`), Grup B `ADAPT`
  (`animata modal.tsx#L8-L83`) — dua sumber berbeda, bukan konflik file, tetapi pilih satu.
- **Swipe fokus kartu** 07/13: Grup B `ADAPT` (animata `card-stack`), Grup D `ADAPT` (kibo `deck`)
  — verdict sama, sumber berbeda; pilih deck (sudah punya drag constraints + exit).

## 8. Validasi mekanis

Perintah: `python3 docs/ui-component-map/_validate_citations.py docs/ui-component-map/*.md`

| File | Sitasi | Error | Warning |
|---|---|---|---|
| A-primitives.md | 119 | 0 | 0 |
| B-motion.md | 114 | 0 | 0 |
| C-audio.md | 106 | 0 | 0 |
| D-overlay.md | 56 | 0 | 0 |
| E-data.md | 108 | 0 | 0 |
| F-platform.md | 76 | 0 | 0 |
| **Total** | **579** | **0** | **0** |

Aturan tambahan yang dicek: `Lend` ≤ panjang file, file harus ada, tidak ada hedge word
(pola daftar ada di `_validate_citations.py`), dan setiap blok AS-IS/AS-IS+CLI memuat sitasi.

## 9. Risiko & open questions untuk Subagent G

1. Layar 01/09 dipetakan konsolidator, bukan subagent grup — audit 100% seperti klaim lain.
2. `dropzone` kibo: file memakai `Button` dari `@/components/ui/button`; pastikan versi Button
   target kompatibel (file yang sama ada di `apps/v4` shadcn-ui-ui).
3. `smarts-uz`, `Pankaj`, `Crowdsense` tanpa LICENSE → tidak boleh lolos AS-IS apa pun verdict.
4. `ntfy` GPL: tiga item layar 11 berasal dari repo ini (ADAPT). G wajib menandai risiko lisensi
   meski verdict ADAPT.
5. Runtime tidak diuji (read-only): perilaku `vaul`, mic, WebXR, dan push hanya dinilai dari kode.

## 10. File

| File | Isi |
|---|---|
| `A-primitives.md` | primitives, form, wizard (19 kebutuhan) |
| `B-motion.md` | motion & micro-interaction (19) |
| `C-audio.md` | audio/voice/waveform + 4 micro (14) |
| `D-overlay.md` | overlay, drawer, emoji (6) |
| `E-data.md` | bento, chart, debrief, peta (17) |
| `F-platform.md` | PWA, offline, install, notifikasi (23) |
| `_validate_citations.py` | validator sitasi mekanis |
| `VERIFIED.md` | (belum) hasil Subagent G |
