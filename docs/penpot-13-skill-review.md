# 13-Skill UI/UX Design Review — Penpot (`Packing Bareng`)

> **Objek Audit:** 19 Board Penpot (`New File 1` / `Packing Bareng — UI/UX & Micro-Interactions`, 930 shapes, 324 teks `Outfit`, 41 interaksi prototipe, 0 containment violations) + [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) + [SPEC.md](./SPEC.md).  
> **Verdict Gabungan:** **NEEDS TOKEN & COPY POLISH BEFORE BUILD** — fondasi visual, 0 overflow, dan struktur 7 fase sudah sangat kuat, namun ditemukan **6 akar masalah sistemik** (kontras WCAG AA, ukuran *touch target* `<44px`, jargon teknis bocor ke UI, 22 ukuran font & 21 radius liar, *reduced-motion* untuk alarm Level 3, dan *edge misalignment* `4px`).

---

## Ringkasan 1-per-1 Ke-13 Skill

### Kelompok A — `jakubkrehel/skills` (9 Interface Skills)

#### 1. `better-interface` *(Orchestrator & Ranked Triage)*
* **Pass:** 0 *containment violations* di 19 board, 100% single font (`Outfit`), *safe-area* atas (`0–48px`) & bawah (`48px` clearance di Screens `07/08/13/15/16`) bersih.
* **Temuan Ranked:**
  1. **[HIGH]** 9 pasangan warna tombol/badge gagal WCAG 2.2 AA (`3.19:1–3.95:1`) + border input gagal 1.4.11 (`1.44:1`).
  2. **[HIGH]** 4 kontrol penting `<44×44px` + nihil guard `prefers-reduced-motion` pada layar pulsing merah Screen `17`.
  3. **[MEDIUM]** 22 ukuran font + 21 radius non-konsentris + absolute layout (`hasFlexLayout: false`) + misalignment `4px` HUD vs kartu + jargon teknis bocor.

#### 2. `better-ui` *(Surfaces, Concentric Radius, Optical Alignment, Shadows & Icons)*
* **Pass:** Mekanika tekan tombol taktil (`offsetY 5–6px → 1px`, `+4px Y`) konsisten; ikon Lucide vektor bersih (tanpa emoji kontrol).
* **Temuan & Fix Eksak:**
  * **Radius non-konsentris:** 21 nilai radius (`1.5–999`), bahkan *icon plate* `r=32px` di dalam focus card `r=28px` (`inner > outer`). → **Fix:** kunci 5 token konsentris: Focus Card `28px` (padding `12px` → *icon plate* `16px`; padding `16px` → elemen dalam `12px`), tombol `16px`, pill `999px`.
  * **Optical alignment:** Tombol full-width ber-ikon masih rata kiri (`left 18px`). → **Fix:** pusatkan blok `[icon + 8px gap + label]` di tengah dengan *optical nudge* `-2px` sisi ikon.
  * **Stroke & Shadow:** Seragamkan stroke ikon (`2.0px` untuk teks 500–600, `2.5px` untuk tombol bold) dan kombinasikan hard shadow `0 6px 0 0 #D8D4CC` + ambient lembut `0 12px 24px rgba(24,24,27,0.06)`.

#### 3. `better-layout` *(Grouping, Alignment, Touch Targets, Localization & Flex)*
* **Pass:** Thumb Deck inti (`165×58px` gap `12px`, `196×74px`, `130×74px` gap `16px`) dan tombol back (`44×44px`) sudah ergonomis.
* **Temuan & Fix Eksak:**
  * **Edge misalignment `4px`:** HUD Screens `07/08/13–16` pakai margin `20px`, sedangkan kartu di bawahnya `24px`. → **Fix:** kunci margin horizontal global **`24px`**.
  * **Touch target `<44px`:** `DEMO` (`46×40`), `Settings` (`86×28`), `EN | ID` (`80×28`), `Close` Drawer (`58×36`), serta switch Settings (`54×32` belum mencakup baris `76px`). → **Fix:** minimal **`44×44px`** untuk semua kontrol (atau perluas hit-area) & jadikan seluruh baris Settings (`342×76px`) tappable.
  * **Ekspansi terjemahan `ID`:** 4 tile Bento Screen `12` (`81×66px`, lebar teks `73px`) rawan overflow untuk `"Jarak Tempuh"` / `"Ringkasan Cuaca"`. → **Fix:** ubah jadi grid **2×2 (`165×72px`, gap `12px`)**.
  * **Static layout & OTP:** Ganti absolute `x,y` ke Flex/Grid di kode; ubah `482 • 910` (Screen `06`) jadi 6 kotak input OTP `48×56px` gap `8px`.

#### 4. `better-typography` *(Type Scale, Leading, Tabular Nums & Punctuation)*
* **Pass:** 100% single family `Outfit` dengan hierarki bobot jelas.
* **Temuan & Fix Eksak:**
  * **22 ukuran font acak** termasuk 5 pecahan (`10.5–14.5px`) dan 4 sub-12px (`10–11.5px`). → **Fix:** padatkan ke **7 token bulat (min `12px`)**: `32/1.15`, `24/1.2`, `20/1.25`, `16/1.3`, `15/1.5`, `13/1.35`, `12/1.3`.
  * **Nihil `tabular-nums`:** Wajib `font-variant-numeric: tabular-nums` di semua timer/counter (`30m`, `2.4s`, `3/5`, `72%`, `482 • 910`, `154 km`, `94/100`).
  * **Punctuation ASCII:** Ganti seluruh `->` menjadi **`→`** dan `"` menjadi **`“`/`”`**; tambah `text-wrap: balance` (heading) & `text-wrap: pretty` (deskripsi).

#### 5. `better-colors` *(Semantic Tokens & WCAG 2.2 Contrast — Terverifikasi Matematis)*
* **Pass:** Permukaan utama sangat kuat (`#18181B/#F7F6F2` = `16.38:1`, `#FFFFFF/#232325` = `15.69:1`, `#2D2D30/#E6E5E0` = `10.88:1`, `#FFFFFF/#DC2626` = `4.83:1`).
* **9 Kegagalan & Token Pengganti Terverifikasi AA:**
  * `--accent-voice`: `#EA580C` (`3.56:1`) → **`#C2410C`** (**5.18:1** PASS AA; shadow `#9A3412`).
  * `--action-done`: `#22A06B` (`3.33:1`) → **`#157F54`** (**5.01:1**; shadow `#0E5A3B`) atau **`#16744C`** (**5.77:1**).
  * `--badge-hitl`: `#D97706` + putih (`3.19:1`) → **`#B45309`** + `#FFFFFF` (**5.02:1**) atau `#D97706` + **`#18181B`** (**5.56:1**).
  * Teks aksen terang: `#EA580C/#FFF3EB` (`3.27:1`) → **`#9A3412`** (**6.71:1**); `#EA580C/#FFFFFF` (`3.56:1`) → **`#C2410C`** (**5.18:1**); `#DC2626/#FEE2E2` (`3.95:1`) → **`#B91C1C`** (**5.30:1**); footer Screen `17` `#FEE2E2/#DC2626` (`3.95:1`) → **`#FFFFFF`** (**4.83:1**).
  * Non-text 1.4.11 (`≥3.0:1`): border input `#D4CFC5/#F7F6F2` (`1.44:1`) → **`#8C867B`** (**3.34:1**); border kartu struktural `#E5E2DC/#FFFFFF` (`1.29:1`) → **`#948F86`** (**3.21:1**).

#### 6. `better-accessibility` *(WCAG 2.2, Focus, Vestibular, Forms & Screen Readers)*
* **Temuan & Fix Eksak:**
  * **Vestibular & Reduced Motion (WCAG 2.2.2):** Screen `17` (pulsing merah) & radial pulse `1200ms` wajib dibungkus `@media (prefers-reduced-motion: no-preference)`; mode *reduced-motion* pakai border merah statis + `role="alert"` + tombol `[Pause/Mute]`.
  * **Timed Toast:** Toast error/aksi jangan auto-dismiss `3s` (harus manual dismiss); toast status pakai `<div role="status">` persisten minimal `5s` + pause saat hover/focus.
  * **Keyboard & Alternatif Gestur:** Sediakan tap-to-toggle & `Enter`/`Space` untuk `HOLD TO TALK` dan swipe `DONE`/`LATER`; pakai `<dialog showModal()>` (focus trap + `Escape` + restore focus) untuk Demo Drawer & Screen `17`; wajib `:focus-visible` 2px (≥3:1).
  * **Semantics:** Screen `06` pakai `<input inputmode="numeric" autocomplete="one-time-code">`; tombol ikon (`SCAN`, Back) pakai `aria-label` berbasis aksi; ilustrasi dekoratif beri `aria-hidden="true"`.

#### 7. `better-motion` *(Timing, Easing, Springs, Interruptibility & Reduced Motion)*
* **Temuan & Fix Eksak:**
  * **Hapus `transition-all`:** Ganti menjadi `transition-[transform,box-shadow] duration-75 ease-out` hanya pada `:not(:disabled):active`.
  * **Durasi & Kurva Eksplisit:** Toast enter/exit `150ms`; Card enter `250ms` / exit `150ms`; Demo Drawer enter `350–450ms` (`spring duration 0.45, bounce 0` atau `cubic-bezier(0.2,0,0,1)`) / exit `200ms`; `Prev`/`Back` bergerak ke arah berlawanan (`translateX(-8px)`).
  * **Card Stack Scale & Interruptibility:** Scale kartu belakang `0.94 → 1.0` terlalu agresif → ubah ke **`0.98 → 1.0`**; bungkus `<AnimatePresence mode="popLayout" initial={false}>` ber-`key={item.id}`; drag swipe `dragMomentum={false}`, `dragElastic={0.05}`, commit threshold `50%`.
  * **Loop & Icon Swap:** Radial pulse `1200ms` wajib `linear`; swap ikon (mic→stop, copy→copied) pakai `scale 0.25→1`, `opacity 0→1`, `blur 4px→0` (`300ms`) + `<MotionConfig reducedMotion="user">` & `useReducedMotion()` untuk `filter`.

#### 8. `better-writing` *(Plain Copy, Zero Jargon, Consistent Voice & i18n)*
* **Jargon Teknis yang Harus Dihapus dari UI Keluarga:**
  * `SSE LIVE SYNC` (07) → **`Live sync`** / **`Sinkron langsung`**
  * `pgvector: Middle Seat Cooler Bag` (08) → **`Saved spot: Middle seat cooler bag`**
  * `Memory (pgvector): Plugged in near Hotel TV` (17) → **`Last seen: Near hotel TV`**
  * `HITL GUARDRAIL (68%)` (09) → **`Needs your check (68% match)`**
  * `SAVED TO PGVECTOR MEMORY` (12) → **`Saved for next trip`** (`Leaflet • OSM` → atribusi kecil `© OpenStreetMap`)
  * `save_memory()`, `add_custom_item()`, `log_trip_stop()` (14) → **`Location saved`**, **`Item added`**, **`Stop logged`**
  * `New Destination (Cold-Start)` (15) → **`First time here`** / **`Destinasi baru`**
  * `Alarm repeats vibrate([250,100,250,100,400]) until tapped` (17) → **`Keeps vibrating until you tap below.`**
  * `I AM AWARE — CHECK NOW` (17) → **`Got it — check item`** (`EN`) / **`Oke — cek barang`** (`ID`)
* **Konsistensi:** Gunakan **sentence case** untuk semua tombol/label (uppercase hanya badge status ≤2 kata), pisahkan copy juri hanya di Entry Spotlight & Demo Drawer, dan tulis string i18n utuh via `Intl.PluralRules`.

#### 9. `interface-review` *(Diff-Based Gatekeeper)*
* **Skop & Verdict:** Karena belum ada PR/diff kode (masih desain statis Penpot), `interface-review` meneruskan audit menyeluruh ke `better-interface` dan mencatat **4 Escalation Blockers** sebelum implementasi: (1) 9 kegagalan kontras token global, (2) motion tanpa `prefers-reduced-motion`, (3) risiko reflow 320px/200% zoom pada absolute layout & tile `81×66px`, (4) kelengkapan state `:focus-visible`, `disabled`, `loading`, `error` inline. *Runtime checks* (Tab order, a11y tree, slow-motion 0.1×) berstatus **`Not verified`** hingga build berjalan di browser.

---

### Kelompok B — `hallmark`, `design-taste-frontend`, `scroll-world`, `frontend-slides`

#### 10. `hallmark` *(Designed, Not Generated — Anti-Slop)*
* **Relevansi:** Tinggi (~70%) untuk Entry (01) & Debrief (12); Sedang (~40%) untuk Core (07).
* **Temuan:** Entry (01) masih terasa seperti template hackathon karena mencampur label juri & produk, 22 ukuran font + 21 radius merusak kesan *crafted*, dan jargon `SSE`/`PGVECTOR` mematahkan ilusi perangkat keras Teenage Engineering.
* **Fix:** Rapikan Entry (01) agar terasa seperti produk keluarga asli dengan 1 banner demo yang bersih, kunci skala tipografi & radius konsentris, dan bersihkan seluruh jargon.

#### 11. `design-taste-frontend` *(tasteskill 2.5.1 — One System, Equal Edges, Plain Copy, Finish Gate)*
* **Relevansi:** Sangat Tinggi (~80%) untuk craft PWA; bagian company site/photography/shaders tidak berlaku.
* **Temuan:** Pelanggaran *equal edges* (`HUD 20px` vs `Card 24px` di Screen 07), kegagalan kontras CTA putih di oranye/hijau, minus `tabular-nums`, dan 4×1 metrik Screen 12 terlalu sempit untuk `EN/ID`.
* **Fix:** Kunci *equal edges* `24px`, terapkan token warna AA, ubah metrik Debrief ke `2×2`, dan jalankan *real-browser finish gate* di viewport `390×844` saat Fase 1–3.

#### 12. `scroll-world` *(Scroll-Scrubbed 3D Diorama Fly-Through via Higgsfield/Monid)*
* **Relevansi:** **0% / Out-of-Scope untuk Core Mobile PWA** — memaksakan video scrubbing 3D justru kontraproduktif untuk PWA zero-scroll, offline-resilient, dan ramah ADHD (serta memakan waktu & biaya di sprint 48 jam).
* **Insight Zero-Bloat yang Diambil:** Pinjam konsep *"continuous journey without cuts"* lewat 1 animasi ringan `stroke-dashoffset` (<2 KB, jalan offline) pada garis rute oranye `#EA580C` di Layar 12 (*Garmin Debrief*).

#### 13. `frontend-slides` *(Animation-Rich HTML Pitch Presentations)*
* **Relevansi:** **0% untuk Core Mobile PWA**, tetapi **Sangat Tinggi (~90%) untuk Hackathon Pitch Deck (`lablab.build`)**.
* **Aksi:** Jangan disentuh di Jam 0–36; alokasikan di **Jam 40–44** untuk membuat **6–8 slide HTML** memakai token desain identik (`#F7F6F2`, `#232325`, `#C2410C`, `Outfit`) untuk mendampingi video demo 2,5 menit & tautan langsung ke *1-Click Jury Demo Mode*.

---

## Top 6 High-Leverage Fixes (Terapkan Sekali di Token & Komponen Global)

1. **Patch 5 Token Warna (WCAG 2.2 AA & 1.4.11):** `#EA580C → #C2410C` (`5.18:1`), `#22A06B → #157F54` (`5.01:1`), `#D97706 → #B45309` (`5.02:1`), teks aksen terang `#9A3412`/`#B91C1C`, border input `#8C867B` (`3.34:1`).
2. **Kunci 7-Step Type Scale + 5-Step Concentric Radius:** Hapus semua ukuran `<12px` & pecahan `.5px`, tambah `tabular-nums`, ganti `->` → `→`; perbaiki *icon plate* `r=32 → r=16` di dalam card `r=28`.
3. **Equal Edges `24px` + Touch Targets `≥44×44px` + Grid Debrief `2×2`:** Samakan margin HUD & kartu `24px`, perbesar `DEMO`/`Settings`/`EN|ID`/`Close` ke `≥44px`, ubah metrik Debrief `4×1` → `2×2`.
4. **Sanitasi 9 Copy Jargon Engineering:** Hapus `SSE`, `pgvector`, `HITL`, `save_memory()`, `Cold-Start`, `vibrate([...])` dari layar pengguna keluarga; ubah `I AM AWARE — CHECK NOW` → `Got it — check item`.
5. **Hardening Motion & Accessibility:** Hapus `transition-all`, ubah scale kartu belakang `0.94 → 0.98`, tambah `<MotionConfig reducedMotion="user">` + fallback statis alarm Level 3 + `<dialog showModal()>` + `:focus-visible`.
6. **Gunakan `frontend-slides` di Jam 40–44** (bukan `scroll-world`) untuk pitch deck companion hackathon, plus 1 animasi ringan `stroke-dashoffset` pada peta Garmin Debrief.
