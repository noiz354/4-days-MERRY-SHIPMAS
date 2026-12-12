# Grup B — Motion & Micro-Interaction

Pemetaan read-only dari `layout/` ke kode di `adopt/`. Fokus: enter/exit kartu, press/spring,
swipe-to-dismiss, shared layout, skeleton, toast, reduced-motion, haptic. Layar 13, 16, 17, 18,
transisi kartu 07/08.

Target: **Next 16, React 19.3, Tailwind 4**. Semua verdict di bawah mengacu ke kode aktual; file
`.md`/demo hanya dipakai untuk menemukan nama file.

## 1. Versi repo (dibaca dari manifest, bukan asumsi)

| Repo | next | react | tailwindcss | motion | Bukti |
|---|---|---|---|---|---|
| `codse-animata` | `^16.4.6` | `^19` (lock 19.2.5) | `^4.3.0` | `^12.38.0` | adopt/codse-animata/package.json#L75-L83, #L119 |
| `imskyleen-animate-ui` (apps/v2) | `16.5.0` | `^19.3.0` | `^4.3.3` (catalog) | catalog `^15.0.2`, resolusi 15.0.2 | adopt/imskyleen-animate-ui/apps/v2/package.json#L29-L34 |
| `imskyleen-animate-ui` (packages/react) | — (library) | `^19.0.0` (peer) | — | peer `^14.0.0 \|\| ^15.0.0` | adopt/imskyleen-animate-ui/packages/react/package.json#L65-L69 |
| `scrolltide-components-skill` | tidak ada | `19.2.4` (devDep) | tidak ada | tidak ada | adopt/scrolltide-components-skill/package.json#L16-L17 |
| `scrolltide-shaders-skill` | tidak ada | `19.2.4` (devDep) | tidak ada | tidak ada | adopt/scrolltide-shaders-skill/package.json#L16-L17 |
| `emilkowalski-sonner` | tidak ada | peer `^18 \|\| ^19` | tidak ada | tidak ada | adopt/emilkowalski-sonner/package.json#L61-L64 |
| `shadcnblocks-kibo` (alternatif, deck) | `16.1.6` (apps/docs) | `^19.2.4` | `^4.2.1` | `^12.23.24` (packages/deck) | adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101 |
| `shadcn-ui-ui` (alternatif, drawer) | `16.4.5` (apps/v4) | `19.2.3` | `^4.3.0` (apps/v4) | `^12.12.1`, vaul `1.1.2` | adopt/shadcn-ui-ui/apps/v4/package.json#L81-L106, #L125 |
| `audiocn-ui` (alternatif, skeleton) | `16.3.8` | `19.3.0` | `^4.3.3` | `^13.4.6` | adopt/audiocn-ui/package.json#L31-L40, #L67 |

Catatan struktur:
- `scrolltide-components-skill` dan `scrolltide-shaders-skill` bukan app Next. Isinya skill
  maintainer: `skills/*/patterns/*.md` + `demo/` (adopt/scrolltide-components-skill/demo/src/App.tsx#L1-L51).
  Tidak ada komponen React yang bisa dipasang; nilai pakainya hanya sebagai referensi angka spring
  dan matematika drag di dokumen.
- `emilkowalski-sonner` adalah paket npm mandiri (`exports` di
  adopt/emilkowalski-sonner/package.json#L5-L16). Tidak mendeklarasikan `next`/`tailwindcss`; React
  peer `^18 || ^19`. Relevan: tidak ada coupling ke Tailwind atau Next.

## 2. Lisensi

| Repo | Lisensi | Bukti | Konsekuensi |
|---|---|---|---|
| `codse-animata` | MIT | adopt/codse-animata/LICENSE.md#L1-L3 | boleh |
| `imskyleen-animate-ui` | MIT + Commons Clause | adopt/imskyleen-animate-ui/LICENSE.md#L1-L15 | boleh dipakai di produk; **dilarang menjual/mendistribusikan komponennya dalam bentuk asli** |
| `scrolltide-components-skill` | MIT | adopt/scrolltide-components-skill/LICENSE#L1-L3 | boleh |
| `scrolltide-shaders-skill` | MIT | adopt/scrolltide-shaders-skill/LICENSE#L1-L3 | boleh |
| `emilkowalski-sonner` | MIT | adopt/emilkowalski-sonner/LICENSE.md#L1-L3, package.json#L41 | boleh |
| `shadcnblocks-kibo` | MIT (teks MIT, tanpa baris SPDX) | adopt/shadcnblocks-kibo/license.md#L1-L7 | boleh |
| `shadcn-ui-ui` | MIT | adopt/shadcn-ui-ui/LICENSE.md#L1-L2 | boleh |
| `audiocn-ui` | MIT | adopt/audiocn-ui/license.md#L1-L3 | boleh |
| `google-xrblocks` (haptic ref) | Apache-2.0 | adopt/google-xrblocks/LICENSE#L1-L2 | boleh, wajib notice |
| `smarts-uz-js-next-pwa-serwist` (haptic ref) | **tidak ada LICENSE** | tidak ada file `LICEN*` di root repo | tidak boleh AS-IS; tulis ulang idenya |

Empat repo tanpa LICENSE dari brief (`David-Pjs-Aide`, `PankajKumardev-ai-voice-agent`,
`Crowdsense`, `vercel-ai-sdk-rag-starter`) tidak dipakai di dokumen ini. Inventaris penuh
menunjukkan empat repo lain juga tanpa LICENSE (termasuk `smarts-uz-js-next-pwa-serwist`).

## 3. Konflik `motion` — hasil cek, bukan asumsi

Fakta yang terbukti di kode:

1. Grup B tidak memuat repo ber-motion 13. `codse-animata` memakai `^12.38.0`
   (adopt/codse-animata/package.json#L75). `imskyleen-animate-ui` memakai catalog `^15.0.2` dan
   lock meresolusi `motion 15.0.2` untuk `packages/react`
   (adopt/imskyleen-animate-ui/pnpm-workspace.yaml#L16,
   adopt/imskyleen-animate-ui/pnpm-lock.yaml#L347-L349).
2. `motion 13.4.x` ada di repo lain: `audiocn-ui` `^13.4.6`
   (adopt/audiocn-ui/package.json#L36, lock `motion@13.4.6`) dan `untitleduico-react` `^13.4.4`
   (adopt/untitleduico-react/package.json#L41).
3. `AnimatePresence` dipakai bersama `motion` 12, 13, dan 15:
   - motion 12: adopt/codse-animata/animata/overlay/modal.tsx#L4-L21.
   - motion 13: adopt/audiocn-ui/components/icon-swap.tsx#L4-L7 (repo pin `^13.4.6`).
   - motion 13: adopt/untitleduico-react/components/application/app-navigation/sidebar-navigation/sidebar-slim.tsx#L6-L130 (repo pin `^13.4.4`).
   - motion 15: adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L5-L14.

Kesimpulan yang bisa dipertanggungjawabkan: **`AnimatePresence` bukan batas kompatibilitas 12 vs 13**.
Klaim "komponen `AnimatePresence` motion 12 tidak kompatibel dengan motion 13" bertentangan dengan
kode di `adopt/` (dua repo ber-motion 13 memakainya). Batas nyata di Grup B adalah deklarasi peer
`imskyleen-animate-ui`: `motion ^14.0.0 || ^15.0.0`
(adopt/imskyleen-animate-ui/packages/react/package.json#L65). Dengan `motion 12.38.0`, seluruh
komponen animate-ui berada di luar rentang peer yang dideklarasikan.

Yang **tidak** bisa diverifikasi dari `adopt/`: API motion 14/15 yang tidak ada di 12 (tidak ada
`node_modules` untuk dibaca). Karena itu tidak ada klaim API-spesifik di dokumen ini; risikonya
dicatat sebagai open question.

Rekomendasi versi: pin **motion 12.38.0** (cocok untuk `codse-animata` 12.38.0,
`shadcnblocks-kibo/packages/deck` 12.23.24, `shadcn-ui-ui/apps/v4` 12.12.1). Jangan mencampur
animate-ui (14/15) di app yang sama. Kalau target pindah ke motion 15, file animata/kibo harus
diuji ulang; tidak ada bukti uji di `adopt/`.

---

## 4. Layar 13 — Micro: Tactile Press & Card Swipe

### 13 — Press pada kartu (scale spring + release)

| | |
|---|---|
| Verdict | AS-IS |
| Sumber | adopt/codse-animata/animata/card/card-stack.tsx#L46-L67 (`PROMOTE_SPRING`, `PRESS_SPRING`, `PRESS_SCALE_FACTOR`, `THROW_SPRING`); #L595-L638 (`CardStackCard`) |
| Alternatif | adopt/imskyleen-animate-ui/packages/react/src/utils/motion/index.tsx#L29-L31 (`spring.press` 550/30) — ADAPT, butuh motion 15 |
| Dependency | `motion` (12.38.0), `react`; file pendukung `hooks/use-prefers-reduced-motion.ts` |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Set file = `card-stack.tsx` + `hooks/use-prefers-reduced-motion.ts`; nol edit. Props wajib: `items` (`{id}`) dan `children` berupa render function, lihat pemakaian adopt/codse-animata/animata/card/card-stack.stories.tsx#L94-L133. Ganti import `@/lib/utils` → `@/lib/utils` target. |
| Trigger | `pointerdown` pada `CardStack.Trigger` → `setPressActive(true)`; dilepas pada `pointerup`/`pointerleave`/`pointercancel` adopt/codse-animata/animata/card/card-stack.tsx#L458-L475 |
| Durasi/easing | spring `visualDuration: 0.1`, `bounce: 0` (press) dan `0.22`/`0` (promote) adopt/codse-animata/animata/card/card-stack.tsx#L46-L57; skala 0.985 #L59 |
| Reduced-motion | ditangani: layer & exit jadi `{duration: 0}`, press dinonaktifkan #L94, #L112-L125, #L168-L170, #L609 |
| Haptic | tidak ada di file (0 hit `navigator.vibrate`) |

### 13 — Press feedback 1-tap pada tombol (ripple/ring)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/click/index.tsx#L64-L129 (`Click`, `ClickInner`, varian `ripple\|ring\|crosshair\|burst\|particles`) |
| Alternatif | adopt/codse-animata/animata/button/icon-ripple.tsx#L47-L55 (hanya `animate-ping`, tanpa ripple titik) — ADAPT |
| Dependency | `motion/react`, `react-dom` (`createPortal`), `utils/motion` (357 baris) |
| Versi | next 16.5.0 / react 19.3.0 / tailwind 4.3.3 / motion catalog ^15.0.2 (resolusi 15.0.2) |
| Lisensi | MIT + Commons Clause — adopt/imskyleen-animate-ui/LICENSE.md#L1 |
| Catatan integrasi | Edit yang perlu: salin `utils/motion/index.tsx` atau ganti `ReducedMotionConfig`/`useShouldReduceMotion` dengan hook sendiri; `motion` harus naik ke 15 (peer ^14\|\|^15) — konflik dengan 12.38.0. |
| Trigger | `pointerup` pada `scope` atau `document` adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/click/index.tsx#L127 |
| Durasi/easing | prop `duration` default `400` ms #L78; tidak ada easing eksplisit di file |
| Reduced-motion | `if (disabled \|\| reduce) return;` — efek tidak dibuat saat reduce #L87-L90; wrapper `ReducedMotionConfig` #L64-L70 |
| Haptic | tidak ada |

### 13 — Swipe-to-dismiss kartu

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/shadcnblocks-kibo/packages/deck/index.tsx#L207-L267 (`DeckCard`: `drag="x"`, `dragConstraints`, `onDragEnd`, rotasi, exit) |
| Alternatif | adopt/emilkowalski-sonner/src/index.tsx#L327-L370 (swipe toast, lihat bagian toast) — AS-IS untuk toast, bukan kartu; adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L1040-L1150 (swipe sheet) — ADAPT |
| Dependency | `motion` 12.23.24, `@radix-ui/react-use-controllable-state` ^1.2.2, `lucide-react` ^0.545.0 — adopt/shadcnblocks-kibo/packages/deck/package.json#L6-L13 |
| Versi | next 16.1.6 / react 19.2.4 / tailwind 4.2.1 / motion ^12.23.24 (adopt/shadcnblocks-kibo/apps/docs/package.json#L73-L101) |
| Lisensi | MIT — adopt/shadcnblocks-kibo/license.md#L1-L7 |
| Catatan integrasi | Edit minimum: tambah `useReducedMotion` dan lewati `drag`/`animate` exit saat reduce (0 hit `reduce`/`motion-reduce` di file). Props opsional semua: `threshold` default 150, `stackSize` 3, `perspective` 1000, `scale` 0.05 #L42-L57. Tombol keyboard untuk swipe belum ada; sediakan aksi eksplisit di app. |
| Trigger | drag horizontal; dismiss bila `\|info.offset.x\| > threshold` adopt/shadcnblocks-kibo/packages/deck/index.tsx#L222-L229 |
| Durasi/easing | exit `duration: 0.3, ease: "easeOut"` #L256; rotasi dipetakan dari x [-200,200] → [-25,25] #L215 |
| Reduced-motion | **tidak ada** di file (0 hit) — wajib edit |
| Haptic | tidak ada |

### 13 — Haptic pada aksi (dismiss / konfirmasi)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/google-xrblocks/src/addons/phone-companion/PhoneControllerPage.ts#L519 (`navigator.vibrate?.(message.duration)`) |
| Alternatif | adopt/smarts-uz-js-next-pwa-serwist/app/features/vibration/components/VibrationExample.tsx#L19-L51 (`navigator.vibrate(duration)` + pola getar) — repo **tanpa LICENSE**, Next 14 / React 18: hanya boleh ditulis ulang idenya |
| Dependency | tidak ada (Web Vibration API) |
| Versi | xrblocks 0.25.0 (bukan app Next; SDK, `main: build/xrblocks.js`) adopt/google-xrblocks/package.json#L1-L6 |
| Lisensi | Apache-2.0 — adopt/google-xrblocks/LICENSE#L1-L2; `smarts` tanpa LICENSE |
| Catatan integrasi | Tulis helper 3 baris: `if ("vibrate" in navigator) navigator.vibrate(ms)`. API tidak didukung iOS Safari → panggilan harus no-op, jangan jadi syarat alur. Tidak ada komponen React di sumber, jadi ini tulis ulang, bukan copy. |
| Trigger | aksi app (mis. setelah kartu ter-dismiss atau fase selesai) |
| Durasi/easing | durasi dari pemanggil; contoh pola `[100,50,100,50,100]` adopt/smarts-uz-js-next-pwa-serwist/app/features/vibration/components/VibrationExample.tsx#L15 |
| Reduced-motion | tidak relevan untuk `prefers-reduced-motion`; gate dengan preferensi pengguna di Settings |
| Haptic | ya — inti kebutuhan ini |

## 5. Layar 16 — Micro: Phase Complete (1-tap + sheet)

### 16 — Tombol fase 1-tap (idle → loading → selesai)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/button/status-button.tsx#L8-L58 (`StatusButton`) |
| Alternatif | adopt/codse-animata/animata/button/animated-follow-button.tsx#L53-L96 (toggle 2 state, `AnimatePresence mode="wait"`) — ADAPT |
| Dependency | `motion`, `lucide-react` |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Edit: teks status hardcoded `"Add to cart"`/`"Added to cart"` #L10 dan siklus `await wait(1500)` #L18-L22; ganti dengan prop label + callback `onComplete` agar 1-tap memajukan fase. Tombol sudah `disabled` saat transisi #L29. |
| Trigger | `onClick` #L28 |
| Durasi/easing | teks `duration: 0.075` #L38; ikon centang `type: "spring"` #L46; lama fase 1500 ms #L19-L21 |
| Reduced-motion | **tidak ada** (0 hit) — tambah `useReducedMotion`/`motion-reduce` |
| Haptic | tidak ada (pasangkan dengan baris 13 haptic) |

### 16 — Sheet fase dengan snap point

| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134 (`Drawer`, `DrawerContent`, wrapper `vaul`) |
| Alternatif | adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L245-L300 (snapPoints + fadeFromIndex) — ADAPT, motion 15 |
| Dependency | `vaul` 1.1.2, `cn`, `tw-animate-css` (kelas `animate-in`/`fade-in-0` #L39; dependensi adopt/shadcn-ui-ui/apps/v4/package.json#L126) |
| Versi | next 16.4.5 / react 19.2.3 / tailwind 4.3.0 / motion 12.12.1 (drawer tidak memakai motion) adopt/shadcn-ui-ui/apps/v4/package.json#L81-L106, #L125 |
| Lisensi | MIT — adopt/shadcn-ui-ui/LICENSE.md#L1 |
| Catatan integrasi | Ambil via `npx shadcn@latest add drawer` (file registry v4, bukan copy). `snapPoints` diteruskan ke `vaul` lewat `{...props}` #L7-L11; contoh `snapPoints={['148px','355px',1]}` adopt/shadcnblocks-kibo/packages/patterns/drawer/bottom/drawer-bottom-4.tsx#L18. Root `shadcn-ui-ui` masih TW3.4.18 (adopt/shadcn-ui-ui/package.json#L75); pakai app `apps/v4` yang TW4.3.0. |
| Trigger | drag handle / `DrawerTrigger`; snap mengikuti `vaul` |
| Durasi/easing | tidak ada nilai di wrapper; animasi milik `vaul` (tidak ada di `adopt/`) |
| Reduced-motion | tidak ada di wrapper; `vaul` tidak di-vendor — tidak bisa dibuktikan dari `adopt/` |
| Haptic | tidak ada |

### 16 — Konten sheet berganti fase (tinggi dinamis)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/auto-height/index.tsx#L21-L69 (`AutoHeight`) |
| Alternatif | adopt/codse-animata/animata/card/staggered-card.tsx#L63-L127 (enter/exit panel) — ADAPT |
| Dependency | `motion/react`, `utils/motion` (357 baris), `internal/` |
| Versi | next 16.5.0 / react 19.3.0 / tailwind 4.3.3 / motion 15.0.2 |
| Lisensi | MIT + Commons Clause — adopt/imskyleen-animate-ui/LICENSE.md#L1 |
| Catatan integrasi | Edit: ganti `useTempoTransition`/`useShouldReduceMotion` dengan hook motion 12 sendiri, atau naikkan motion ke 15. Spring tinggi: stiffness 300, damping 30, bounce 0 adopt/imskyleen-animate-ui/packages/react/src/utils/motion/index.tsx#L40-L46. |
| Trigger | perubahan konten anak (React render) |
| Durasi/easing | spring `motionTokens.spring.height` (300/30) #L21 |
| Reduced-motion | `reduce ? { duration: 0 } : spring` #L49-L53 |
| Haptic | tidak ada |

## 6. Layar 17 — Overlay: L3 ADHD Alarm

### 17 — Fullscreen takeover

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/overlay/modal.tsx#L8-L83 (`Modal`) |
| Alternatif | adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/dialog.tsx#L10-L158 (Radix Dialog, a11y lengkap) — AS-IS + CLI |
| Dependency | `motion`, `lucide-react`; alternatif: `radix-ui`, `button` registry |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | `fixed inset-0` + backdrop button #L22-L28 sudah takeover. Yang harus diedit: tidak ada scroll lock (`useLockBody` tidak diimpor), tidak ada focus trap, tidak ada handler `Escape`, dan konten hardcoded #L51-L75. Untuk alarm, ambil shell a11y dari Dialog registry lalu pakai animasi spring dari file ini. |
| Trigger | state `isOpen` (`onClick` tombol) #L9-L18 |
| Durasi/easing | spring `bounce: 0.25` tanpa durasi eksplisit #L38-L41; exit `scale 0.95`, `rotate 180deg` #L43 |
| Reduced-motion | **tidak ada** (0 hit) |
| Haptic | tidak ada |

### 17 — Pulsing (denyut peringatan)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/button/icon-ripple.tsx#L30-L55 (`IconRipple`, `animate-ping`) |
| Alternatif | adopt/codse-animata/animata/widget/study-timer.tsx#L59 (`before:animate-pulse` pada ring) — ADAPT, konteks widget |
| Dependency | `lucide-react`, `cn` |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Edit: tambah `motion-reduce:animate-none` pada div #L50-L53; nilai durasi tidak ada di kode (kelas Tailwind `animate-ping`). Komponen menerima `icon`, `iconSize`, `iconColor`, `borderColor`, `inset` #L30-L36 — cocok untuk halo alarm. |
| Trigger | selalu aktif selama alarm |
| Durasi/easing | tidak ada nilai eksplisit; kelas `animate-ping` #L51 |
| Reduced-motion | **tidak ada** (0 hit) |
| Haptic | tidak ada; pola getar berulang bisa memakai baris 13 haptic |

### 17 — Dismiss gate (tidak bisa ditutup tanpa aksi sadar)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L1059-L1063, #L1095-L1101, #L1311-L1316 (`dismissible`) |
| Alternatif | adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/alert-dialog.tsx#L9-L196 (`AlertDialog`, hanya tombol eksplisit yang menutup) — AS-IS + CLI |
| Dependency | `radix-ui` 1.6.7, `motion` 14/15, `internal/modal-motion` |
| Versi | next 16.5.0 / react 19.3.0 / tailwind 4.3.3 / motion 15.0.2 |
| Lisensi | MIT + Commons Clause — adopt/imskyleen-animate-ui/LICENSE.md#L1 |
| Catatan integrasi | `dismissible={false}` hanya memblokir drag (#L1059-L1063), rilis (#L1096), snap (#L1128-L1141), dan siklus handle (#L1315). Pointer di luar **tidak** dicek terhadap `dismissible` #L1260-L1271, dan tidak ada handler `Escape` di file. Untuk gate penuh pakai `AlertDialog` (tanpa tombol close) atau tambah `onPointerDownOutside`/`onEscapeKeyDown` preventDefault. |
| Trigger | upaya drag/klik luar/Escape |
| Durasi/easing | `CLOSE_THRESHOLD` 0.25, `VELOCITY_THRESHOLD` 0.4, `MAX_THROW_DURATION` 360 ms #L33-L41 |
| Reduced-motion | `useShouldReduceMotion` → transisi `instant`/`jump` #L837-L877 |
| Haptic | tidak ada |

## 7. Layar 18 — Overlay: Demo Controls

### 18 — Drawer daftar pintasan + tombol trigger

| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134 (`Drawer` + `DrawerHeader/Footer/Title/Description/Close`) |
| Alternatif | adopt/codse-animata/animata/overlay/modal.tsx#L8-L83 — ADAPT (tidak ada sheet/drag); adopt/imskyleen-animate-ui/packages/react/src/primitives/radix-ui/drawer/drawer.tsx#L245-L300 — ADAPT, motion 15 |
| Dependency | `vaul` 1.1.2, `cn`, `tw-animate-css` |
| Versi | next 16.4.5 / react 19.2.3 / tailwind 4.3.0 / motion 12.12.1 |
| Lisensi | MIT — adopt/shadcn-ui-ui/LICENSE.md#L1 |
| Catatan integrasi | `npx shadcn@latest add drawer`. Satu-satunya penyesuaian adalah isi (daftar kontrol + tombol) di app, bukan di file. Sweep handle `vaul` ada di #L67. |
| Trigger | tombol trigger / drag handle |
| Durasi/easing | milik `vaul` (tidak ada di `adopt/`) |
| Reduced-motion | tidak ada di wrapper; tidak bisa dibuktikan dari `adopt/` |
| Haptic | tidak ada |

---

## 8. Transisi kartu 07/08

### 07 — Kartu fokus tunggal, dua aksi (SUDAH / NANTI)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/card/card-stack.tsx#L333-L358 (`advance`), #L457-L490 (`useCardStackTriggerHandlers`) |
| Alternatif | adopt/shadcnblocks-kibo/packages/deck/index.tsx#L207-L267 (swipe kiri/kanan sebagai SUDAH/NANTI) — ADAPT |
| Dependency | `motion` 12.38.0, `react`, `hooks/use-prefers-reduced-motion.ts` |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Edit: API hanya punya satu aksi `advance()`; `NANTI` butuh aksi kedua (tunda ke belakang) dan `advance` no-op saat item ≤ 1 #L334. Tambah handler defer + izinkan exit kartu terakhir. Enter/exit, throw, dan press sudah lengkap dan reduced-motion-aware. |
| Trigger | `onClick`/`Enter`/`Space` #L476-L489 |
| Durasi/easing | exit `THROW_SPRING` `visualDuration 0.24`, `bounce 0.06`; opacity tween 0.16 #L61-L67, #L181-L187; cooldown 260 ms #L37 |
| Reduced-motion | ya — durasi 0 dan exit tanpa throw #L94, #L168-L170 |
| Haptic | tidak ada |

### 08 — Kartu perishable masuk (enter card)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/card/notification-card.tsx#L27-L38 (`NotificationCard`: slide-in `y -50 → 0`) |
| Alternatif | adopt/codse-animata/animata/card/flip-card.tsx#L38-L57 (flip 3D) — ADAPT; adopt/codse-animata/animata/card/staggered-card.tsx#L63-L72 — ADAPT |
| Dependency | `motion` 12.38.0, `react` |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Edit: hanya ada animasi masuk; tidak ada `exit`, tidak ada reduced-motion, dan props konten kaku (`title`, `message`, `userInfo`, `RosettaLogo`) #L12-L17. Tambah `exit` + `useReducedMotion`; ganti logo dengan aset app. Layout badge zona/lokasi mobil tetap ditulis di app. |
| Trigger | mount komponen |
| Durasi/easing | `duration: 0.5, ease: "easeOut"` #L30 |
| Reduced-motion | **tidak ada** (0 hit) |
| Haptic | tidak ada |

### 07/08 — Flip kartu (opsional)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/card/flip-card.tsx#L38-L77 (`FlipCard`, `FlipCardFront`, `FlipCardBack`) |
| Alternatif | — |
| Dependency | `react`, `cn` (tanpa motion) |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Trigger hanya `group-hover/card` + `rotate-x/y-180` #L15-L24; tidak ada state/klik. Untuk 1-tap perlu edit kelas/state. `motion-reduce:transition-none` sudah ada #L49. |
| Trigger | hover (CSS), bukan tap |
| Durasi/easing | `duration-500 ease-out` #L49 |
| Reduced-motion | ya, `motion-reduce:transition-none` #L49 |
| Haptic | tidak ada |

## 9. Lintas layar

### X — Shared layout transition (indikator pindah antar item)

| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/codse-animata/animata/navigation/nav-tabs.tsx#L26-L45 (`layoutId="tabs"`) |
| Alternatif | adopt/imskyleen-animate-ui/packages/react/src/primitives/effects/highlight/index.tsx#L667-L725 (`layoutId` dinamis) — ADAPT, motion 15 |
| Dependency | `motion` 12.38.0 |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | `layoutId` tunggal + `transition={{type:"spring", duration:0.5}}` #L38-L41. Untuk kartu fase, ganti wrapper tab dengan kartu; tidak ada API komponen "shared card layout" — `layoutId` hanya muncul sebagai detail internal (nav-tabs, highlight). Tidak ada reduced-motion di file. |
| Trigger | perubahan `selected` (klik) |
| Durasi/easing | spring `duration: 0.5` #L40 |
| Reduced-motion | **tidak ada** (0 hit) |
| Haptic | tidak ada |

### X — Skeleton loading

| | |
|---|---|
| Verdict | AS-IS |
| Sumber | adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13 (`Skeleton`) |
| Alternatif | adopt/codse-animata/animata/skeleton/category-skeleton.tsx#L16-L44 (placeholder SVG) — ADAPT-LIGHT |
| Dependency | `cn` (`^0.4.0`, adopt/audiocn-ui/package.json#L31) |
| Versi | next 16.3.8 / react 19.3.0 / tailwind 4.3.3 / motion 13.4.6 (file tidak mengimpor motion) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | Nol edit; ganti `cn` ke util lokal atau pasang `cn@0.4.0`. Props: `className` + atribut div. Tidak ada reduced-motion; untuk skeleton statis dampaknya kecil. Coupling motion 13 tidak berlaku karena file tidak memakai motion. |
| Trigger | render saat data belum ada |
| Durasi/easing | kelas `animate-pulse` #L7 (nilai di Tailwind, bukan di repo) |
| Reduced-motion | tidak ada |
| Haptic | tidak ada |

### X — Skeleton kartu kategori

| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | adopt/codse-animata/animata/skeleton/category-skeleton.tsx#L16-L44 (`CategorySkeleton`) |
| Alternatif | — |
| Dependency | `react`, `cn`, `CategoryGlyph` (file saudara) |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Hanya `variant` + `className` #L6-L9; viewBox tetap 358×201 #L11-L12. Ubah ukuran lewat `className`/prop, bukan isi file. Sudah `motion-safe:` #L22. |
| Trigger | render |
| Durasi/easing | `motion-safe:duration-300` #L22 |
| Reduced-motion | ya — `motion-safe:` #L22 |
| Haptic | tidak ada |

### X — Toast (notifikasi selesai fase / undo)

| | |
|---|---|
| Verdict | AS-IS |
| Sumber | adopt/emilkowalski-sonner/src/index.tsx#L604-L899 (`Toaster`, `toast`, `useSonner`); swipe #L327-L370 |
| Alternatif | adopt/audiocn-ui/components/ui/sonner.tsx#L1-L46 (wrapper `<Toaster />` + tema next-themes + ikon Phosphor) — ADAPT; adopt/shadcnblocks-kibo/packages/patterns/sonner/standard/sonner-standard-1.tsx#L1-L14 (contoh pemakaian, bukan komponen) |
| Dependency | `react`, `react-dom` (peer `^18 \|\| ^19`); CSS ikut paket (`./dist/styles.css`) |
| Versi | tanpa `next`/`tailwindcss`; react peer `^18 \|\| ^19`; sonner `2.0.8` adopt/emilkowalski-sonner/package.json#L1-L5, #L61-L64 |
| Lisensi | MIT — adopt/emilkowalski-sonner/LICENSE.md#L1, package.json#L41 |
| Catatan integrasi | Pasang `sonner@2.0.8`, render `<Toaster />` di root, panggil `toast()`. Tidak ada prop wajib (`position?`, `dismissible?`, `swipeDirections?`) adopt/emilkowalski-sonner/src/types.ts#L73-L146. Tailwind tidak dibutuhkan; styling dari CSS paket. |
| Trigger | `toast()`; dismiss: swipe, tombol close, timeout |
| Durasi/easing | swipe threshold 45 px + velocity > 0.11, unmount 200 ms, lifetime 4000 ms adopt/emilkowalski-sonner/src/index.tsx#L31-L43, #L348 |
| Reduced-motion | ya — `@media (prefers-reduced-motion)` mematikan transition/animation adopt/emilkowalski-sonner/src/styles.css#L708-L715 |
| Haptic | tidak ada |

### X — Hook reduced-motion (dipakai lintas komponen)

| | |
|---|---|
| Verdict | AS-IS |
| Sumber | adopt/codse-animata/hooks/use-prefers-reduced-motion.ts#L1-L26 (`usePrefersReducedMotion`) |
| Alternatif | adopt/imskyleen-animate-ui/packages/react/src/utils/motion/index.tsx#L278-L328 (`ReducedMotionConfig`, `useShouldReduceMotion`) — ADAPT, motion 15 |
| Dependency | `react` (`useSyncExternalStore`) |
| Versi | next 16.4.6 / react 19 / tailwind 4.3.0 / motion 12.38.0 |
| Lisensi | MIT — adopt/codse-animata/LICENSE.md#L1 |
| Catatan integrasi | Nol edit; import path saja. Snapshot SSR `false` #L25 sehingga tidak ada mismatch hidrasi. Ini yang dipakai `card-stack` dan `split-reveal`. |
| Trigger | perubahan media query `(prefers-reduced-motion: reduce)` #L6 |
| Durasi/easing | tidak ada (boolean) |
| Reduced-motion | inti kebutuhan |
| Haptic | tidak ada |

## 10. Log pencarian `SEARCH_ONLINE`

Tidak ada verdict `SEARCH_ONLINE` di Grup B. Query yang dijalankan ke seluruh `adopt/` dan hasilnya:

| Query | Hasil |
|---|---|
| `rg -l 'snapPoints'` (tanpa md/node_modules) | ada: `shadcn-ui-ui` drawer, `shadcnblocks-kibo` drawer pattern, `imskyleen-animate-ui` drawer |
| `rg -li 'vaul'` | ada: `shadcn-ui-ui` (dependency `vaul 1.1.2`), `smarts-uz-js-next-pwa-serwist` wrapper (tanpa LICENSE) |
| `rg -l 'onDragEnd='` | ada: `shadcnblocks-kibo/packages/deck`, `untitleduico-react` file-upload, `shadcnblocks-kibo` kanban/list |
| `rg -in 'drag.{0,20}dismiss\|dismiss.{0,20}drag'` | ada: drawer animate-ui + dokumentasinya |
| `rg -n 'useDragControls'` | nihil (0 baris) — bukan blocker karena `drag` + `onDragEnd` sudah ada |
| `rg -n 'navigator\.vibrate'` | ada: `google-xrblocks`, `smarts-uz-js-next-pwa-serwist` |

## 11. Ringkasan verdict

| Kebutuhan | Verdict | Sumber utama |
|---|---|---|
| 13 press kartu | AS-IS | animata `card-stack` adopt/codse-animata/animata/card/card-stack.tsx#L46-L67 |
| 13 press ripple tombol | ADAPT | animate-ui `effects/click` |
| 13 swipe-to-dismiss kartu | ADAPT | kibo `packages/deck` |
| 13 haptic | ADAPT | xrblocks `PhoneControllerPage` (Apache-2.0) |
| 16 tombol fase 1-tap | ADAPT | animata `status-button` |
| 16 sheet snap point | AS-IS + CLI | shadcn v4 `drawer` adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134 |
| 16 konten sheet dinamis | ADAPT | animate-ui `auto-height` |
| 17 fullscreen takeover | ADAPT | animata `overlay/modal` |
| 17 pulsing | ADAPT | animata `icon-ripple` |
| 17 dismiss gate | ADAPT | animate-ui `drawer` (`dismissible`) |
| 18 drawer demo controls | AS-IS + CLI | shadcn v4 `drawer` adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134 |
| 07 kartu fokus dua aksi | ADAPT | animata `card-stack` |
| 08 kartu perishable masuk | ADAPT | animata `notification-card` |
| 07/08 flip | ADAPT | animata `flip-card` |
| X shared layout | ADAPT | animata `nav-tabs` |
| X skeleton loading | AS-IS | audiocn adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13 |
| X skeleton kategori | ADAPT-LIGHT | animata `category-skeleton` |
| X toast | AS-IS | sonner adopt/emilkowalski-sonner/src/index.tsx#L604-L899 |
| X hook reduced-motion | AS-IS | animata adopt/codse-animata/hooks/use-prefers-reduced-motion.ts#L1-L26 |

Jumlah item: **20**. Sebaran: **AS-IS 4**, **AS-IS + CLI 2**, **ADAPT-LIGHT 1**, **ADAPT 13**,
**SEARCH_ONLINE 0**.

## 12. Open questions (butuh keputusan, bukan klaim)

1. **Motion 12 vs 15.** Semua komponen animate-ui di luar peer `^14 || ^15`. Tidak ada
   `node_modules` di `adopt/`, jadi perbedaan API 12 vs 15 tidak bisa dibuktikan. Pilih salah satu:
   pin 12.38 (animata + kibo + shadcn) atau 15 (animate-ui) — jangan campur.
2. **Vaul tidak di-vendor.** Perilaku reduced-motion dan Escape pada `vaul 1.1.2` tidak bisa
   dibaca dari `adopt/`; uji di app target sebelum mengandalkan dismiss gate.
3. **Deck tanpa keyboard.** Swipe kiri/kanan di `packages/deck` hanya pointer; tombol
   SUDAH/NANTI harus disediakan terpisah di app.
4. **Haptic di iOS.** `navigator.vibrate` tidak tersedia; pastikan gate tidak memblokir alur.
5. **Lisensi animate-ui** memuat Commons Clause: aman untuk produk, tetapi komponennya tidak boleh
   dijual ulang dalam bentuk asli.
