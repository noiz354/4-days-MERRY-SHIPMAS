# 10a — Core Trip Screen (`/trip`): Focus Card, 6 Phase Aktif & Thumb Deck

Rujukan wajib: `docs/prompts/STACK-CONTRACT.md` (§3–§5, §8), `GLOSSARY.md`, `docs/FLOW.md` §1–§6, `docs/SPEC.md` §4 P0 butir 3–4 & P1 butir 7–8, `docs/DESIGN-SYSTEM.md` §2–§6, `docs/adr/0001`–`0003`.

> **Catatan pemecahan `/trip`:** Brief ini membangun **Screen** inti `/trip` beserta loop **Focus Card**, **Thumb Deck**, **Transition Card**, HUD **Stop**, Role Switcher, Offline Queue, dan Wake Lock. **Overlay** Walkie-Talkie PTT ada di `10b-trip-voice-ptt.md`, sedangkan **Overlay** **Alert Level** 1/2/3 & Demo Controls ada di `10c-trip-alerts-demo.md`.

## 1. Tujuan

**Screen** inti **zero-typing, one-focus** untuk **Member** `ADULT` yang mengadaptasi 6 **Phase** aktif (`PRE_DEPARTURE`, `TRANSIT`, `ARRIVAL_OFFLOADING`, `STAY`, `PRE_CHECKOUT`, `FINAL_SWEEP`). Jika **Phase** = `DRAFT` → alihkan ke `/plan`; jika `COMPLETED` → `/debrief`; jika **Member** adalah `KID`/`TODDLER` → alihkan ke `/kid`. Hanya **1 Focus Card** tampil di tengah pada satu waktu; seluruh aksi utama berada di **Thumb Deck** sepertiga bawah, tersinkron real-time lintas HP via SSE (`Last-Event-ID` replay), dan 100% tahan offline lewat antrean lokal + auto-sync.

Berkas utama yang dibuat brief ini:

| Berkas | Isi |
|---|---|
| `app/trip/page.tsx` | Server Component tipis yang me-render `<TripScreen />` |
| `components/trip/TripScreen.tsx` | tata letak 3 zona kaku (HUD atas, zona tengah **Focus Card** / **Transition Card**, **Thumb Deck** bawah) + integrasi `10b` & `10c` |
| `components/trip/TripHud.tsx` | 2 pil kontras tinggi `--hud-pill` (kiri adaptif per **Phase** & cuaca/countdown, kanan peran + progres `3/5` + tap buka Role Switcher / `/family`) + tombol pintasan `Demo` & `/settings` |
| `components/trip/StopHudStrip.tsx` | HUD timer **Stop** aktif (`TRANSIT`/`AT_STOP`) dengan hitung mundur `tabular-nums`, tombol `+ Stop` cepat & `Lanjut Jalan` (`POST`/`PATCH /stops`) |
| `components/trip/FocusCardDeck.tsx` | tumpukan **Focus Card** interaktif (swipe kanan = `SUDAH`, swipe kiri = `NANTI`, press spring, opsional flip detail lokasi memori `pgvector`, badge *perishable*/cuaca/kendaraan) |
| `components/trip/TransitionCard.tsx` | **Overlay**/kartu transisi 1-tap saat semua barang wajib di 1 **Phase** selesai (menawarkan **Vision Sweep** `/trip/vision` bila relevan atau pindah **Phase** berikutnya lewat `PATCH /phase`) |
| `components/trip/ThumbDeck.tsx` | baris 1 `[NANTI]` (50%) + `[SUDAH]` (50%); baris 2 tombol bulat besar `[TAHAN BICARA]` (membuka `10b`) + tombol bulat `[Kamera]` (`/trip/vision`) |
| `components/trip/RoleSwitcherOverlay.tsx` | **Overlay** sheet pilih filter tampilan (`Semua`, `Ayah`, `Ibu`, `Anak`) + tautan cepat ke `/family` |
| `lib/use-trip-events.ts` | hook SSE (`Last-Event-ID`, dedupe, backoff reconnect, fallback polling 5 dtk) diadaptasi dari `adopt/buildsense-ai-sumi` |

Endpoint di **Screen** ini: `GET /api/trips/:tripId`, `POST /api/trips/:tripId/actions`, `PATCH /api/trips/:tripId/phase`, `POST /api/trips/:tripId/stops`, `PATCH /api/trips/:tripId/stops/:stopId`, dan SSE `GET /api/trips/:tripId/events?token=<encodeURIComponent(token)>` — semuanya lewat `lib/api.ts`.

Kontrak guard, penyaringan **Phase**, SSE & antrean offline yang mengikat:
- **Guard mount & role:** tanpa `pb.session` → `router.replace("/")` (0 request); `401`/`404` pada `GET` → `clearSession()` + `router.replace("/")`; `KID`/`TODDLER` → `router.replace("/kid")` (0 write), sedangkan `ADULT` & `SENIOR` mendapat akses penuh; `DRAFT` → `/plan`, `COMPLETED` → `/debrief`; `403 ROLE_LOCKED` pada `PATCH /phase` → `router.replace("/kid")` tanpa toast; `409 INVALID_TRANSITION` → toast error, tetap di `<TransitionCard />`.
- **Predikat filter per Phase (`phaseFilter`) & urutan deterministik Focus Card:**
  - `PRE_DEPARTURE`, `TRANSIT`, `STAY`: semua item `status !== "PACKED"`.
  - `ARRIVAL_OFFLOADING`: `offloadPolicy === "MUST_OFFLOAD"` (dengan `isPerishable === true` diprioritaskan paling atas + kartu **Cabin Clean Check** sebelum `<TransitionCard />`).
  - `PRE_CHECKOUT`, `FINAL_SWEEP`: `storageZone === "ROOM" || offloadPolicy === "CHECKOUT_ONLY"`.
  - Urutan deterministik: `rankStatus (PACKED=1, lainnya=0)` → (`isPerishable` di `ARRIVAL_OFFLOADING`) → `remindCount` naik (sehingga `LATER` konsisten ke belakang lintas reload) → `rankPriority (CRITICAL=0, HIGH=1, NORMAL=2)` → `serverIndex` naik. Transisi kartu hanya beranimasi saat `focus.id` berubah (target perpindahan ≤ `300 ms`).
- **Swipe & Double-Tap Guard:** Pointer Events `setPointerCapture`, `touch-action: pan-y`, commit `DONE` saat `dx >= 96px`, `LATER` saat `dx <= -96px`, selain itu *snap back* `150ms ease-out`, `pointercancel` batal bersih. Jaga double-tap tombol `SUDAH`/`NANTI` dengan `pendingRef` per `focus.id`. `clientActionId` memakai UUID v4 (`crypto.randomUUID()`).
- **Transisi Phase & Cek Kamera:** transisi strictly linear 1 langkah (`PRE_DEPARTURE → TRANSIT → ARRIVAL_OFFLOADING → STAY → PRE_CHECKOUT → FINAL_SWEEP → COMPLETED`); tombol `Cek Kamera` di `<TransitionCard />` hanya tampil pada `ARRIVAL_OFFLOADING` dan `FINAL_SWEEP` (0 API request saat diklik).
- **SSE & rekonsiliasi:** `EventSource` ke `/api/trips/:tripId/events?token=...` (biarkan browser mengirim `Last-Event-ID` otomatis); tangani event `item.updated`, `item.created`, `item.deleted`, `trip.phase`, `stop.created`, `stop.updated`, `alert.triggered`; jalankan tepat 1 `GET` rekonsiliasi saat `es.onopen` pasca-error dan saat `visibilitychange → visible` (`inFlightRef`); saat aksi lokal in-flight, terapkan SSE `item.updated` hanya jika `event.updatedAt >= local.updatedAt`.
- **Skema `pb.queue` (`localStorage`):** array `[{ clientActionId, itemId, action, at }]` (reset ke `[]` bila JSON rusak), aturan **last-wins per `itemId`**, flush berurutan saat `online`/mount (lewati jika item lokal sudah `PACKED`, terima `deduped: true` sebagai sukses, hapus item & lanjutkan loop pada `404 ITEM_NOT_FOUND` + toast, `break` pada gagal jaringan/`5xx`). Banner offline/antrean tampil selama `!navigator.onLine || queue.length > 0`.

## 2. Screen & state

Kanvas: satu kolom terkunci tinggi viewport (`min-h-dvh`, `mx-auto w-full max-w-[480px]`, padding horizontal `24px`), dibagi 3 zona tegas:

| # | Zona | Isi & ukuran |
|---|---|---|
| 1 | Zona Atas (HUD) | 2 pil `--hud-pill` teks putih `44px` (`rounded-full`): kiri konteks **Phase** (`Berangkat • 26°C`, `Rest Area KM 57 • 25m`, `Offloading • 6 barang`, `Mode Senyap`, `Check-Out • 30m`, `Cek Akhir`), kanan `Ayah 3/5` (`tabular-nums`). Di bawahnya strip kondisional: `OfflineBanner` + `"N Aksi Mengantre"` atau `StopHudStrip` |
| 2 | Zona Tengah (~55% tinggi) | **1 Focus Card** (`rounded-[28px]`, `--surface-card`, shadow `6px`): ilustrasi `FluentEmoji` (`128–160px`), nama barang (`24px` 700, maks 2–3 kata), badge kontekstual (`Perishable` `--info-weather`, `Posisi: Jok Tengah`, `Via Suara`, `Cek Kendaraan`), tombol balik kartu opsional untuk catatan lokasi & pemilik. Saat semua kartu wajib **Phase** selesai → tampil `<TransitionCard />` |
| 3 | Zona Bawah (**Thumb Deck**) | Baris 1: `[NANTI]` (`--action-later`, `58px`) + `[SUDAH]` (`--action-done`, `58px`), radius `16px`, hard shadow `5px`, `active:translate-y-[4px]`. Baris 2: tombol bulat raksasa `[TAHAN BICARA]` (`74×74 px`, `--accent-voice`) di tengah + tombol bulat `[Kamera]` (`58×58 px`, `--action-camera`) di kanan |

Aturan **Phase** & penyaringan kartu:
- **Agen tidak pernah memindah Phase diam-diam**: tiap perpindahan lewat klik 1-tap di `<TransitionCard />` (`PATCH /api/trips/:tripId/phase`).
- Di `ARRIVAL_OFFLOADING`, urutkan `isPerishable: true` paling atas, saring `MUST_OFFLOAD`, tampilkan `locationNote` dari `pgvector`, dan akhiri dengan kartu **Cabin Clean Check** sebelum `<TransitionCard />`.
- Screen Wake Lock (`useWakeLock`) aktif otomatis saat `/trip` terbuka agar layar HP tidak padam di mobil/kamar.

| State | Pemicu | Tampilan | Aksi |
|---|---|---|---|
| Ideal | Ada kartu tersisa di **Phase** aktif | 1 **Focus Card** aktif + HUD + **Thumb Deck** + SSE tersambung | Tap/swipe `SUDAH`/`NANTI` → optimistic UI + haptic + SSE broadcast |
| Phase Selesai (Empty antrean) | Semua kartu wajib di **Phase** ini sudah `PACKED` | `<TransitionCard />` muncul dengan tinggi dinamis & tombol 1-tap `Lanjut ke {nextPhase}` (+ pintasan **Vision Sweep** di `ARRIVAL_OFFLOADING`/`FINAL_SWEEP`) | 1 tap memanggil `PATCH /phase` |
| Loading | Muat awal `/api/trips/:tripId` | Skeleton kartu fokus & HUD (`audiocn-ui/Skeleton`) | — |
| Error SSE / API | SSE putus atau `POST /actions` gagal `5xx` | Strip kuning/merah ringan + auto-reconnect SSE; aksi tetap masuk antrean lokal agar tidak hilang | Retry otomatis / tombol `Sambung ulang` |
| Offline | `navigator.onLine === false` | Banner `Mode Offline — N aksi mengantre`; `SUDAH`/`NANTI` 100% jalan lokal di `lib/offline-queue.ts`, auto-sync dengan `clientActionId` (dedupe) saat sinyal kembali | Semua aksi kartu tetap mulus tanpa internet |

## 3. Copy EN/ID

| Elemen | EN | ID |
|---|---|---|
| Tombol NANTI / SUDAH | `LATER` / `DONE` | `NANTI` / `SUDAH` |
| Tombol PTT | `HOLD TO TALK` | `TAHAN BICARA` |
| Label Kamera (aria) | `Open Vision Sweep` | `Buka Vision Sweep` |
| Kartu Transisi judul | `All essentials checked!` | `Semua barang wajib beres!` |
| Kartu Transisi CTA | `Move to {phase}` | `Lanjut ke {phase}` |
| Kartu Transisi Vision | `Run quick camera sweep` | `Cek cepat pakai kamera` |
| Badge Perishable | `Perishable — take first` | `Cepat basi — turunkan dulu` |
| Antrean offline | `{n} actions queued — syncing when online` | `{n} aksi mengantre — tersinkron saat online` |
| Label 8 Phase | `Draft plan` · `Before departure` · `On the road` · `Unloading` · `Staying` · `Checkout soon` · `Final sweep` · `Done` | `Rencana` · `Sebelum Berangkat` · `Di Jalan` · `Bongkar Barang` · `Menginap` · `Siap Check-Out` · `Sapu Akhir` · `Selesai` |
| Countdown & Badge | `T-{h}h {m}m` · `Critical` · `At: {locationNote}` · `×{quantity}` | `T-{h}j {m}m` · `Kritis` · `Posisi: {locationNote}` · `×{quantity}` |
| Toast status & error | `Live connection lost — retrying.` · `That item is already gone.` · `Couldn't move to the next phase.` | `Koneksi langsung terputus — mencoba lagi.` · `Barang itu sudah tidak ada.` · `Gagal pindah fase.` |
| Role switcher judul | `Filter by family member` | `Filter per anggota keluarga` |

## 4. Sumber spesialisasi & teknologi `adopt/*`

Primitif UI dasar (`Button`, `Card`, `Badge`, `Drawer`/`Sheet`) **bebas dipilih coding agent** (ADR-0003). Komponen spesialisasi & teknologi `adopt/*` untuk **Screen** ini:

| Kebutuhan | Sumber `adopt/*` | Catatan adopsi |
|---|---|---|
| Swipe kartu fokus (`SUDAH`/`NANTI`) | `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L42-L57`, `#L207-L267` (`DeckCard`) | Swipe kanan = `SUDAH` (`150ms`), kiri = `NANTI`; selalu sedia tombol tap setara di **Thumb Deck** |
| Press spring & promote kartu | `adopt/codse-animata/animata/card/card-stack.tsx#L46-L67`, `#L333-L358` | Konstanta spring tekan + transisi kartu berikutnya `0.98 → 1.0` |
| Flip detail lokasi (opsional) | `adopt/codse-animata/animata/card/flip-card.tsx#L38-L77` | Balik kartu untuk melihat catatan lokasi `pgvector` & pemilik |
| Kartu masuk *perishable* | `adopt/codse-animata/animata/card/notification-card.tsx#L27-L38` | Animasi masuk untuk kartu prioritas `isPerishable` saat `ARRIVAL_OFFLOADING` |
| Ikon 3D matte barang (`128–160px`) | `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L103` | Self-host/cache aset + fallback unicode agar instan offline |
| Tombol fase 1-tap & tinggi dinamis | `adopt/codse-animata/animata/button/status-button.tsx#L8-L58`, `adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/auto-height/index.tsx#L21-L69` | State idle → loading → selesai pada `<TransitionCard />` |
| Efek klik taktil & haptic | `adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/click/index.tsx#L64-L129`, `adopt/google-xrblocks/src/addons/phone-companion/PhoneControllerPage.ts#L519` | Haptic `SUDAH` `[30]`, `NANTI` `[15,40,15]` (guard `typeof navigator.vibrate`) |
| SSE realtime + replay `Last-Event-ID` | `adopt/buildsense-ai-sumi/lib/use-ui-events.ts#L37-L111` | Dedupe by event id, reconnect backoff, fallback polling 5 dtk |
| Antrean offline + auto-sync | `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-sync/components/BackgroundSyncExample.tsx#L272-L339` | Daftar pending/completed + auto-flush `clientActionId` saat event `online` |
| Screen Wake Lock | `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts#L13-L99` | Aktif otomatis selama di `/trip`, reacquire saat tab kembali visible |

## 5. Yang ditulis sendiri

| Bagian | Alasan singkat |
|---|---|
| `TripScreen.tsx`, `TripHud.tsx`, `ThumbDeck.tsx` | Layout 3 zona kaku mobile-first & adaptasi teks HUD untuk 6 **Phase** aktif. |
| `StopHudStrip.tsx` | Timer mundur **Stop** (`TRANSIT`/`AT_STOP`) + pengingat `T-5m` mini-sweep. |
| Logika penyaringan antrean per **Phase** & Role | Prioritas `isPerishable`, `MUST_OFFLOAD`, Cabin Clean Check, dan redirect `DRAFT`/`COMPLETED`/`KID`. |

## 6. Acceptance Criteria

1. **Given** tanpa `pb.session`, **When** `/trip` dibuka, **Then** redirect ke `/` (0 request); `KID`/`TODDLER` → `/kid`, `DRAFT` → `/plan`, `COMPLETED` → `/debrief` (0 write); `ADULT`/`SENIOR` pada `ARRIVAL_OFFLOADING` melihat HUD offloading (`Ayah 2/8`), **1 Focus Card** dengan `isPerishable: true` di urutan paling atas, dan **Thumb Deck** lengkap.
2. **Given** **Focus Card** aktif tampil, **When** `SUDAH` diklik (atau geser kanan `dx >= 96px`; geser `40px` harus *snap back* dengan 0 request), **Then** haptic `[30]` terpicu, kartu berganti ≤ `300 ms`, `POST /api/trips/:tripId/actions` (`action: "DONE"`, UUID v4 `clientActionId`) terkirim (double-tap cepat hanya mengirim 1 `POST`), dan tab kedua terbarui via SSE (`?token=`, tanpa header `Authorization`) dalam ≤ `1 dtk`.
3. **Given** **Focus Card** aktif tampil, **When** `NANTI` diklik (atau geser kiri `dx <= -96px`), **Then** haptic `[15,40,15]` terpicu, `action: "LATER"` dikirim, `remindCount` bertambah, dan kartu pindah ke belakang antrean secara persisten lintas reload.
4. **Given** seluruh kartu wajib di **Phase** aktif sudah `PACKED`, **When** kartu terakhir diselesaikan, **Then** `<TransitionCard />` tampil (tombol `Cek Kamera` hanya muncul di `ARRIVAL_OFFLOADING` & `FINAL_SWEEP`); **When** tombol 1-tap diklik, **Then** `PATCH /api/trips/:tripId/phase` berpindah maju (`409` menampilkan toast error & mempertahankan kartu; `COMPLETED` → `/debrief`).
5. **Given** DevTools `Offline`, **When** user klik `SUDAH` pada 2 kartu, **Then** antrean tersimpan di `pb.queue` (last-wins per `itemId`), banner menampilkan `"2 actions queued"`, dan saat `Online` flush berurutan mengirim `clientActionId` (menerima `deduped: true` aman; `404 ITEM_NOT_FOUND` menghapus item + toast sambil melanjutkan sisa antrean).
6. **Given** user tap pil HUD kanan (`Ayah 3/5`), **When** `RoleSwitcherOverlay` terbuka dan user memilih `Ibu`, **Then** antrean **Focus Card** terfilter ke item milik `Ibu` (dengan tautan ke `/family`).
7. **Given** user berada di **Phase** `TRANSIT`, **When** **Stop** aktif (`SPBU KM 88` atau baru ditambah), **Then** `StopHudStrip` menampilkan hitung mundur `tabular-nums` dan tombol selesai **Stop** (`PATCH /stops/:id`); di `PRE_CHECKOUT`/`FINAL_SWEEP`, filter hanya menampilkan item `ROOM`/`CHECKOUT_ONLY`.
8. **Given** SSE terputus lalu tersambung kembali atau tab kembali `visible`, **When** reconnect terjadi, **Then** tepat 1 `GET` rekonsiliasi dijalankan tanpa memutus state lokal.
9. **Given** viewport `360×740`, **When** `/trip` dibuka, **Then** `scrollWidth <= 360`, tinggi tombol **Thumb Deck** `58–74px`, tidak ada `transition-property: all`, dan `prefers-reduced-motion: reduce` menonaktifkan animasi meluncur/spring berlebihan.

## 7. Guardrail Mutu & Degradasi

- **Aksesibilitas & Token:** patuh 12 token `STACK-CONTRACT.md` §3, setiap aksi swipe wajib punya tombol tap & akses keyboard setara (`NANTI`/`SUDAH`), `tabular-nums` pada counter & countdown.
- **Satu Pintu Data:** seluruh mutasi item, fase, **Stop**, dan SSE hanya lewat `lib/api.ts`.
- **Degradasi Mulus:** tanpa dukungan Wake Lock, Vibration API, atau jaringan internet, antrean **Focus Card** tetap berfungsi 100% lokal tanpa error console.
- **Kosakata Kanonik:** gunakan `Trip`, `Member`, `Phase`, `Focus Card`, `Transition Card`, `Thumb Deck`, `Zone`, `Offload Policy`, `Stop`, `Overlay`, `Screen` sesuai `GLOSSARY.md`.

## 8. Protokol Implementasi, Verifikasi Agent Skills & Eskalasi Uji Manual

Coding agent **wajib** mematuhi `STACK-CONTRACT.md` §8.0–§8.2 secara penuh:
- **Skill implementasi (anti-God-mode & anti-AI-slop):** `writing-plans`, `codebase-design`, `setup-ts-deep-modules`, `vercel-composition-patterns`, `vercel-react-best-practices`, `typescript-patterns`, `typescript-advanced-types`, `nextjs-app-router-patterns`, `react-performance`, `better-layout`, `better-ui`, `better-typography`, `better-colors`, `better-motion`, `better-writing`, `better-accessibility`, `better-interface`, `adopt/scrolltide-components-skill` (plus `nextjs-turbopack` bila mengubah `next.config.ts`).
- **Gerbang statis & scan anti-AI-slop:** `npm run typecheck:fast` (`tsgo`) saat iterasi, lalu wajib exit `0` untuk `npm run typecheck`, `npm run deps:check`, `npm run lint`, `npm run build`, cek `wc -l` (`page.tsx` ≤ 30 baris, komponen UI ≤ 180 baris), dan `rg` 0 hit (`\bany\b`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, `fetch(` di luar `lib/api.ts`), plus `code-review`.
- **Screenshot wajib & Paket Verifikasi Manusia:** simpan 6 PNG state wajib (`360×740`, DPR 2, > 5 KB, ditinjau visual) di `docs/qa-screenshots/10a-trip-core/` (`01-ideal-en.png` s.d. `06-empty-or-overlay.png`) dan serahkan Paket Verifikasi Manusia 5 blok di akhir laporan.
- **Skill verifikasi khusus Screen ini:**
- **Audit AC & bukti akhir:** `eval-plan` + `plan-eng-review` + `plan-design-review` + `verification-before-completion` + `verification-methodology`.
- **Verifikasi browser nyata:** `webapp-testing` + `qa-only` pada viewport `360×740` dengan **2 tab browser paralel** (cek seluruh guard mount, prioritas `isPerishable` di `ARRIVAL_OFFLOADING`, filter `ROOM`/`CHECKOUT_ONLY` di `PRE_CHECKOUT`/`FINAL_SWEEP`, latensi ganti kartu ≤ `300 ms`, double-tap guard, sinkronisasi SSE `SUDAH`/`NANTI` antar 2 tab via `?token=` dalam ≤ `1 dtk`, `pb.queue` offline 2 aksi → auto-flush deduped + penanganan `404 ITEM_NOT_FOUND`, `<TransitionCard />` + visibilitas `Cek Kamera` hanya di `ARRIVAL_OFFLOADING`/`FINAL_SWEEP`, `409 INVALID_TRANSITION`, HUD **Stop**, Role Switcher, dan `prefers-reduced-motion: reduce`).
- **Audit UI & a11y:** `web-design-guidelines` + `better-accessibility` + `better-interface` (tinggi **Thumb Deck** `58–74px`, tombol alternatif keyboard untuk swipe, nol `transition-property: all`).

**Eskalasi Uji Manual (`MANUAL-TEST-REQUIRED` — langsung beri tahu user bila tidak bisa diuji otomatis):**
- **Gestur drag/swipe sentuh jari di `motion`/`kibo/deck`:** seperti tercatat di `RUNTIME-VERIFIED.md` §6, `PointerEvent` sintetis sering ditolak oleh `motion` — pastikan tombol `SUDAH`/`NANTI` & ambang `±96px` terverifikasi di unit/kode, lalu laporkan uji swipe jari nyata di HP/touchscreen sebagai `MANUAL-TEST-REQUIRED`.
- **Getar fisik motor haptic HP (`navigator.vibrate`) & Screen Wake Lock mencegah layar mati selama ≥ 2 menit di HP fisik:** uji otomatis cukup memverifikasi pemanggilan API/mock; sensasi fisik & wake lock nyata dilaporkan ke user.
