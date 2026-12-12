# VERIFIED — Audit Balik Peta Komponen UI (Subagent G)

Status: hasil verifikasi adversarial atas `INDEX.md` + `A-primitives.md` … `F-platform.md`.
Tanggal: 12 Des 2026. Target stack: **Next 16, React 19.3, Tailwind 4**.
Semua verdict di file ini **hanya boleh turun**; sumber yang lebih baik dicatat di §7, tidak menaikkan verdict.

## 0. Batasan yang mengikat seluruh penilaian

1. **`layout/` bukan desain.** 18 berkas di `layout/` adalah HTML shell 9.466 byte, bukan PNG/SVG desain.
   Karena itu kolom "fit" dinilai **hanya** terhadap tabel seed prompt
   (`docs/prompts/ui-component-map-agents.md#L81-L101`) + `docs/SPEC.md` +
   `docs/DESIGN-SYSTEM.md`. Tidak ada bukti visual yang dipakai, dan tidak ada bukti visual yang dikarang.
2. **Design system target memakai token sendiri.** `docs/DESIGN-SYSTEM.md#L34-L47` mendefinisikan
   `--bg-canvas`, `--surface-card`, `--border-input`, `--hud-pill`, `--accent-voice`, `--action-done`,
   `--action-later`, `--action-camera`, `--alert-missing`, `--warn-hitl`, `--info-weather`.
   **Tidak ada** `--background`, `--muted`, `--card`, `--primary`, `--accent`, `--input`, `--ring`.
   Repo kerja ini juga tidak punya `app/`, `globals.css`, atau `tailwind.config.*` (root hanya
   `adopt/ docs/ layout/`), jadi lapisan token shadcn belum ada.
3. **Gerbang AS-IS yang dipakai (4 syarat, semua wajib):**
   a. simbol benar-benar diekspor pada rentang baris yang dikutip;
   b. tidak ada file pendukung yang belum ikut (import internal di luar paket npm);
   c. dependency yang dipakai sudah dideklarasikan di `package.json` repo sumber;
   d. **tidak ada node yang diwarnai token yang tidak ada di §0.2 dan tidak terjangkau prop
      `className`/`*ClassName`.** Jika token hanya ada di simpul akar, `className` cukup → AS-IS tetap.
      Jika token ada di simpul dalam (header/footer/baris/bar), pewarnaan wajib lewat tema → **turun ke ADAPT-LIGHT**.
   Path import (`cn`, `@repo/...`, `@/components/ui/...`) dihitung **boleh** diubah, sesuai KONTRAK.
4. **Perawatan** dinilai dari tanggal commit terakhir yang terbaca (`git log -1 --format=%cs`),
   bukan dari versi paket. Hari ini 2026-12-12; nilai 5 hanya untuk commit ≤ 30 hari.

### 0.1 Versi repo sumber (dibaca ulang dari `package.json`, bukan disalin dari file grup)

| Repo | next | react | tailwindcss | motion | Catatan |
|---|---|---|---|---|---|
| shadcn-ui-ui (`apps/v4/package.json`) | 16.4.5 | 19.2.3 | 4.3.0 | 12.12.1 | root repo masih 3.4.18 |
| irsyadadl-intentui | 16.4.6 | 19.2.6 | 4.3.5 | 12.38.0 | — |
| untitleduico-react | 16.3.6 | 19.3.0 | 4.3.3 | 13.4.4 | motion major beda |
| keenthemes-reui | 16.3.8 | 19.2.7 | 4.3.1 | 12.38.0 | `cn@^0.3.0`, `radix-ui@^1.4.3` |
| shadcnblocks-kibo (`apps/docs`) | 16.1.6 | 19.2.4 | 4.2.1 | 12.35.1 | commit 2026-05-04 |
| codse-animata | 16.4.6 | 19 | 4.3.0 | 12.38.0 | — |
| audiocn-ui | 16.3.8 | 19.3.0 | 4.3.3 | 13.4.4 | `cn@^0.4.0`, `@base-ui/react@^1.8.0` |
| imskyleen-animate-ui (`packages/react`) | — | 19.3 | 4.3.3 | peer 14\|\|15 | monorepo; tidak ada next di root |
| lobehub-fluent-emoji | — | peer ^19.0.0 | — | 13.0.0 | paket npm 5.0.1 |
| lobehub-lobe-tts | — | peer ^19.0.0 | — | — | paket npm 6.1.0, peer `@lobehub/ui ^6` |
| emilkowalski-sonner | — | peer 18\|\|19 | — | — | paket npm 2.0.8 |
| jorisre-react-screen-wake-lock | — | peer 16.8–19 | — | — | paket npm |
| david-randoll-push-notification-nextjs | 16.3.1 | 19.2.8 | 4 | — | — |
| bentwnghk-speakAI | 15.0.0 | 19.0.0 | 4.0.0 | 12.38.0 | Next di bawah target |
| smarts-uz-js-next-pwa-serwist | 14.2.26 | 18.3.1 | 4.0.12 | — | jauh di bawah target |
| binwiederhier-ntfy (`web/`) | — | latest | — | — | Vite + `@mui/material ^9` |
| PankajKumardev-ai-voice-agent (`frontend/`) | 16.0.1 | 19.2.0 | 4 | — | tanpa LICENSE |
| Crowdsense | — | 19.0.0 | — | — | Vite, tanpa LICENSE |
| google-xrblocks | — | SDK 0.25.0 | — | — | bukan aplikasi Next |

### 0.2 Lisensi (file dibuka sendiri, bukan dari README)

| Repo | File | SPDX | Boleh AS-IS |
|---|---|---|---|
| shadcn-ui-ui | `LICENSE.md#L1` | MIT | ya |
| irsyadadl-intentui | `LICENSE#L1` | MIT | ya |
| untitleduico-react | `LICENSE#L1` | MIT | ya |
| keenthemes-reui | `LICENSE.md#L1` | MIT | ya |
| shadcnblocks-kibo | `license.md#L1` | MIT (tanpa header SPDX) | ya |
| codse-animata | `LICENSE.md#L1` | MIT | ya |
| audiocn-ui | `license.md#L1` | MIT | ya |
| lobehub-fluent-emoji / lobehub-lobe-tts | `LICENSE#L1` | MIT | ya |
| emilkowalski-sonner | `LICENSE.md#L1` | MIT | ya |
| jorisre-react-screen-wake-lock | `LICENSE#L1` | MIT | ya |
| david-randoll-push-notification-nextjs | `LICENSE#L1` | MIT | ya |
| imskyleen-animate-ui | `LICENSE.md#L1-L15` | MIT + Commons Clause | ya, dilarang jual ulang |
| bentwnghk-speakAI | `LICENSE#L1` | Apache-2.0 | ya + notice (tidak ada field `license` di package.json) |
| google-xrblocks | `LICENSE#L1` | Apache-2.0 | ya + notice |
| binwiederhier-ntfy | `LICENSE#L1`, `LICENSE.GPLv2#L1` | Apache-2.0 + GPLv2 | tidak untuk produk tertutup |
| smarts-uz-js-next-pwa-serwist | **tidak ada file**; hanya `package.json#L5` | MIT tanpa file | **tidak** |
| PankajKumardev-ai-voice-agent | **tidak ada file** | — | **tidak** |
| Crowdsense | **tidak ada file** | — | **tidak** |

Konfirmasi aturan KONTRAK: repo `PankajKumardev-ai-voice-agent`, `Crowdsense`,
`smarts-uz-js-next-pwa-serwist` tidak meloloskan satu pun AS-IS. Di matriks INDEX ketiganya memang
tidak pernah AS-IS, dan audit ini mempertahankan itu.

## 1. Hasil ringkas

| | Sebelum | Sesudah audit |
|---|---|---|
| AS-IS | 19 | **13** |
| AS-IS + CLI | 13 | **4** |
| ADAPT-LIGHT | 27 | **40** |
| ADAPT | 45 | **47** |
| SEARCH_ONLINE | 1 | **1** |
| Total | 105 | 105 |

Klaim dibuka ulang: **32/32** (`AS-IS` 19 + `AS-IS + CLI` 13). **15 turun**, 17 tetap.
Sampel `ADAPT`/`ADAPT-LIGHT` diuji 1 per grup (A `form-rhf-array`, B `deck#L207-L267`,
C `mic-setup`, D `deck#L42-L57`, E `bento-grid/eleven`, F `install-prompt`), semuanya sesuai verdict.

**Turun (15):** #2 stepper, #26 icon-tile, #39 timeline, #42 card-stack press, #54 kibo drawer,
#102 dropzone, #34 contribution-graph, #38 table, #45 + #51 drawer, #87 + #98 level-meter,
#89 audio-player, #97 live-waveform example, #105 alert-dialog.

## 2. Keputusan 3 bentrok di `INDEX.md` §7

1. **Drawer layar 18 (#45/#51 vs #53).** Sumber sama: `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L134`.
   Bukti: file memakai `bg-background`, `bg-muted`, `text-muted-foreground` (`#L39`, `#L61`, `#L73`) dan
   `animate-in`/`fade-in-0` (`#L39`) yang butuh `tw-animate-css` (`adopt/shadcn-ui-ui/apps/v4/app/globals.css#L6`).
   Token itu tidak ada di `docs/DESIGN-SYSTEM.md#L34-L47`; simpul dalam tidak terjangkau `className`.
   → **Keputusan: ADAPT-LIGHT untuk ketiga baris.** Klaim B (`AS-IS + CLI`) turun; klaim A bertahan.
2. **Dialog takeover layar 17 (#48 vs #50).** Keduanya bukan file yang sama. Bukti:
   `adopt/codse-animata/animata/overlay/modal.tsx#L9-L15` mengunci trigger + konten demo + `useState`
   di dalam komponen; `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/dialog.tsx#L51-L81`
   adalah Radix `DialogContent` yang meneruskan props (`showCloseButton`, `onEscapeKeyDown`,
   `onInteractOutside`) sehingga dismiss gate bisa dicapai lewat props.
   → **Keputusan: kibo `dialog.tsx` jadi sumber resmi untuk "takeover + dismiss gate" (#50, ADAPT-LIGHT tetap);
   animata `modal.tsx` hanya untuk backdrop + exit `AnimatePresence` (#48, ADAPT tetap).** Tidak ada verdict dinaikkan.
3. **Swipe kartu fokus 07/13 (#16 vs #43 vs #15).** Bukti:
   `adopt/shadcnblocks-kibo/packages/deck/index.tsx#L207-L215` (`DeckCard` dengan `threshold`, `exitDirection`)
   dan `#L42-L57`; bandingkan `adopt/codse-animata/animata/card/card-stack.tsx#L46-L48` (`PROMOTE_SPRING`
   bukan export). → **Keputusan: `deck` jadi sumber swipe (#16, #43); `card-stack` hanya untuk press/promote (#15, #42).**

## 3. Detail blok (format resmi) — semua AS-IS / AS-IS + CLI / verdict berubah / SEARCH_ONLINE

### A. Primitives

### 02 Onboarding Step 1 — progress step — keenthemes-reui/Stepper
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 75/100 (kelas B)
  - Fit 3 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: `adopt/keenthemes-reui/registry-reui/bases/radix/reui/stepper.tsx#L77-L104` (`StepperProps`),
  `adopt/keenthemes-reui/registry-reui/bases/radix/reui/stepper.tsx#L460-L477` (blok export `Stepper`,
  `StepperItem`, `StepperTrigger`, `useStepper`), `adopt/keenthemes-reui/package.json#L254` (next 16.3.8),
  `#L259` (react 19.2.7), `#L292` (tailwind 4.3.1), `adopt/keenthemes-reui/LICENSE.md#L1` (MIT)
- Alasan perubahan (turun): warisan token shadcn di simpul dalam — `bg-accent`, `bg-muted`, `bg-primary`,
  `border-background`, `ring-ring`, `text-muted-foreground` (grep: seluruh file), sementara
  `docs/DESIGN-SYSTEM.md#L34-L47` tidak punya token itu. Indikator dan garis penghubung ada di dalam
  `StepperItem`, tidak terjangkau `className` dari pemanggil. Pewarnaan wajib lewat tema → ADAPT-LIGHT.

### B. Motion & micro-interaction

### 13 Micro Press/Swipe — press pada kartu (scale spring + release) — codse-animata/card-stack
- Verdict final: ADAPT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 76/100 (kelas B)
  - Fit 3 · Kompat 5 · As-is 2 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/card/card-stack.tsx#L46-L48` (`PROMOTE_SPRING`, **bukan** export),
  `#L52-L54` (`PRESS_SPRING`), `#L56` (`PRESS_SCALE_FACTOR`), `#L653-L654` (`export default CardStack`),
  `adopt/codse-animata/package.json#L76` (next 16.4.6), `#L82` (react 19), `#L119` (tailwind 4.3.0),
  `adopt/codse-animata/LICENSE.md#L1` (MIT)
- Alasan perubahan (turun): sitasi `#L46-L67` menunjuk konstanta privat. Tidak ada ekspor yang bisa
  diimpor untuk mendapatkan "press scale + release" saja; memakainya berarti mengambil `CardStack`
  penuh (deck + promote) atau menyalin konstanta ke komponen sendiri. Keduanya edit kode → ADAPT.

### 16 Phase Complete — sheet fase dengan snap point — shadcn-ui-ui/Drawer
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 81/100 (kelas A)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/drawer.tsx#L7-L19` (`Drawer` = wrapper
  `DrawerPrimitive.Root` vaul), `#L39` (`animate-in`/`fade-in-0` + `bg-black/50`),
  `adopt/shadcn-ui-ui/apps/v4/app/globals.css#L6` (`@import "tw-animate-css"`),
  `adopt/shadcn-ui-ui/apps/v4/package.json#L82` (next 16.4.5), `#L87` (react 19.2.3),
  `#L125` (tailwind 4.3.0), `adopt/shadcn-ui-ui/LICENSE.md#L1` (MIT)
- Alasan perubahan (turun): `snapPoints` memang props vaul (tidak perlu edit), tetapi file membawa
  `bg-background`/`bg-muted` dan kelas `animate-in` yang butuh plugin CSS tambahan. Token itu tidak ada
  di `docs/DESIGN-SYSTEM.md#L34-L47`, jadi tema wajib dipetakan sebelum komponen tampil benar.

### 18 Demo Controls — drawer daftar pintasan + tombol trigger — shadcn-ui-ui/Drawer
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 81/100 (kelas A)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: file dan baris sama dengan blok di atas (`drawer.tsx#L7-L19`, `#L39`), plus `#L61`
  (`bg-background` pada `DrawerContent`) dan `adopt/shadcn-ui-ui/apps/v4/package.json#L125`
- Alasan perubahan (turun): sama — token shadcn (`bg-background`, `bg-muted`, `text-foreground`) tidak
  ada di design system target dan berada di simpul dalam `DrawerContent`/`DrawerHeader`.

### Lintas layar — hook reduced-motion — codse-animata/usePrefersReducedMotion
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/hooks/use-prefers-reduced-motion.ts#L1-L26`
  (`export function usePrefersReducedMotion`), hanya `react` + `window.matchMedia`; tanpa token/CSS.
  `adopt/codse-animata/package.json#L82` (react 19), `adopt/codse-animata/LICENSE.md#L1` (MIT)
- Alasan: tidak ada edit, tidak ada dependency tambahan, tidak ada lapisan tema. Dipakai langsung
  oleh `docs/DESIGN-SYSTEM.md#L116` (`MotionConfig reducedMotion="user"`) sebagai pelengkap.

### Lintas layar — skeleton loading — audiocn-ui/Skeleton
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 87/100 (kelas A)
  - Fit 4 · Kompat 4 · As-is 5 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/ui/skeleton.tsx#L1-L13` (`export { Skeleton }`), satu simpul
  `<div>` dengan `bg-muted animate-pulse rounded-2xl`; `bg-muted` bisa ditimpa `className` lewat
  `cn` (tailwind-merge). `adopt/audiocn-ui/package.json#L37` (next 16.3.8), `#L40` (react 19.3.0),
  `#L67` (tailwind 4.3.3), `adopt/audiocn-ui/license.md#L1` (MIT)
- Alasan: warna default tidak sesuai `--action-later` `#E6E5E0`, tetapi cukup lewat prop `className`;
  isi file tidak disentuh. Bukan AS-IS + CLI karena `skeleton` tidak ada di
  `adopt/audiocn-ui/registry.json` (daftar item diperiksa: 54 item, tanpa `skeleton`).

### Lintas layar — toast — emilkowalski-sonner/Toaster
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 90/100 (kelas A)
  - Fit 4 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 3
- Bukti: `adopt/emilkowalski-sonner/src/index.tsx#L604-L612` (`Toaster`), panjang file 900 baris;
  `adopt/emilkowalski-sonner/package.json#L3` (`sonner` 2.0.8), `#L63` (peer react
  `^18 || ^19`), `adopt/emilkowalski-sonner/LICENSE.md#L1` (MIT), commit terakhir 2026-08-10
- Alasan: dipakai sebagai paket npm (`sonner`), bukan salin `src/index.tsx` (file itu mengimpor
  `./styles.css` di `#L9`). Tidak butuh motion, tidak butuh token shadcn. Rawat 3 karena commit 124 hari.

### C. Audio, voice, waveform

### 14 Voice PTT — level meter dB — audiocn-ui/LevelMeter
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 85/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/ui/level-meter.tsx#L710` (`export const LevelMeter`),
  `#L482` (`bg-muted` pada track), `#L568` (`bg-foreground/80`), `#L615` (`text-muted-foreground`),
  `adopt/audiocn-ui/registry.json` item `level-meter` (files: `components/ui/level-meter.tsx`,
  deps `class-variance-authority`, regdeps `core`/`db-scale`/`db-readout`/`clip-indicator`/…),
  `adopt/audiocn-ui/package.json#L37` (next 16.3.8), `#L67` (tailwind 4.3.3),
  `adopt/audiocn-ui/license.md#L1` (MIT)
- Alasan perubahan (turun): CLI-nya benar (item registry lengkap, dependency ikut), tetapi track/bar
  diwarnai `bg-muted`/`bg-foreground` di simpul dalam tanpa prop warna. Design system hanya punya
  `--accent-voice`/`--action-later` (`docs/DESIGN-SYSTEM.md#L40-L43`) → pemetaan tema wajib = ADAPT-LIGHT.

### 14 Voice PTT — pemutar balasan TTS — audiocn-ui/AudioPlayer
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 79/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/ui/audio-player.tsx#L210` (`export const AudioPlayer`),
  `#L286` (`text-muted-foreground`), `#L366` (`bg-primary`), `#L498`, `#L503` (`bg-background`,
  `ring-foreground`), import `@base-ui/react` di `#L3-L5` (dideklarasikan
  `adopt/audiocn-ui/package.json#L26`), registry item `audio-player` (deps `@base-ui/react`,
  regdeps `use-audio-player`/`volume-control`/`core`)
- Alasan perubahan (turun): tombol putar dan slider memakai `--primary`/`--background`/`--ring`
  yang tidak ada di `docs/DESIGN-SYSTEM.md#L34-L47`; simpul slider/tombol tidak punya prop warna.

### 14 Voice PTT — readout dB numerik — audiocn-ui/DbReadout
- Verdict final: AS-IS + CLI
- Verdict sebelumnya: AS-IS + CLI (tetap)
- Skor: 89/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 4 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/ui/db-readout.tsx#L96` (`export const DbReadout`),
  `#L203` (`font-mono tabular-nums` — cocok `docs/DESIGN-SYSTEM.md#L53`), tanpa kelas token shadcn
  (grep `bg-/text-/border-` hanya menemukan `#L203`). Registry item `db-readout` ada di
  `adopt/audiocn-ui/registry.json`; `adopt/audiocn-ui/package.json#L40` (react 19.3.0)
- Alasan: tidak ada token yang hilang, tidak ada file pendukung di luar `core` (sudah jadi regdeps).

### 14 Voice PTT — rekam PTT jadi blob — lobehub-lobe-tts/useAudioRecorder
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79`,
  diekspor lewat `adopt/lobehub-lobe-tts/src/react/index.ts#L7` dan subpath `./react`
  (`adopt/lobehub-lobe-tts/package.json#L3` versi 6.1.0, peer react `^19` di `#L139`),
  `adopt/lobehub-lobe-tts/LICENSE#L1` (MIT), commit 2026-12-10
- Alasan: dipakai sebagai paket npm `@lobehub/tts/react`; import `@/core/utils/*` ikut ter-bundle
  di paket, bukan file yang harus disalin. Catatan biaya: peer `@lobehub/ui ^6` (baris 137-141)
  ikut terpasang walau hanya hook yang dipakai.

### 14 Voice PTT — status mic 6 state — audiocn-ui/MicrophoneStatus
- Verdict final: AS-IS + CLI
- Verdict sebelumnya: AS-IS + CLI (tetap)
- Skor: 89/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 4 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/hooks/use-microphone.ts#L5-L11` — union `idle | acquiring | active |
  denied | unavailable | error` persis 6 state yang diminta seed; registry item `use-microphone`
  (files `hooks/use-microphone.ts`, tanpa regdeps); `adopt/audiocn-ui/package.json#L40`
- Alasan: hook murni, tanpa CSS/token, terpasang lewat registry tanpa edit.

### 14 Voice PTT — sumber sinyal mic → frame — audiocn-ui/useMicrophone
- Verdict final: AS-IS + CLI
- Verdict sebelumnya: AS-IS + CLI (tetap)
- Skor: 89/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 4 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/hooks/use-microphone.ts#L96` (`export const useMicrophone`),
  kontrak hasil di `#L28-L40`; file yang sama dengan blok sebelumnya (207 baris)

### 14 Voice PTT — waveform live — audiocn-ui/LiveWaveform
- Verdict final: AS-IS + CLI
- Verdict sebelumnya: AS-IS + CLI (tetap)
- Skor: 89/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 4 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/ui/live-waveform.tsx#L358` (`export const LiveWaveform`),
  import internal `#L12-L19` (`use-frame-source`, `use-reduced-motion`, `use-visibility`,
  `lib/audio/{bands,decibels,frame-loop,history-playback,types}`) — **semua** ada di registry item
  `core` (`adopt/audiocn-ui/registry.json`, 14 file `lib/audio/*`), jadi tidak ada file yatim.
  Tidak ada kelas token shadcn di file ini (grep `bg-muted|bg-foreground|text-muted` nihil)
- Alasan: gerbang AS-IS + CLI lolos penuh, termasuk telusur import internal.

### 14 Voice PTT — scroll riwayat level — audiocn-ui/live-waveform-microphone
- Verdict final: ADAPT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 75/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 2 · Lisensi 5 · Rawat 4
- Bukti: `adopt/audiocn-ui/components/examples/live-waveform-microphone.tsx#L9-L20`, 34 baris,
  `export default LiveWaveformMicrophone` di `#L34`. **Tidak ada** item bernama itu di
  `adopt/audiocn-ui/registry.json` (54 item: `live-waveform`, `mic-setup`, …) — file `components/examples/*`
  tidak pernah menjadi registry item.
- Alasan perubahan (turun): "AS-IS + CLI" tidak bisa karena `npx shadcn add` tidak bisa mengambil
  file contoh. Isinya layar demo (label Inggris, `max-w-md`, tombol Stop/Use my microphone) yang harus
  ditulis ulang ke layar 14 → ADAPT.

### Lintas layar — ballistics level meter (peak hold) — audiocn-ui/LevelMeter
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 85/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 4
- Bukti: file sama `adopt/audiocn-ui/components/ui/level-meter.tsx#L710`; ballistics di
  `@/lib/audio/ballistics.ts` (registry `core`), token di `#L482`, `#L568`, `#L615`
- Alasan perubahan (turun): alasan identik dengan baris "level meter dB" — token dalam simpul.

### D. Overlay, navigasi, emoji

### 07 Focus Card — ikon 3D matte barang — lobehub-fluent-emoji/FluentEmoji
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 94/100 (kelas A)
  - Fit 4 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx#L43-L56` (signature `FluentEmoji`,
  default `type='3d'`, `cdn='aliyun'`, `size=40`), render `<img>` di `#L56-L103`;
  `adopt/lobehub-fluent-emoji/package.json#L3` (5.0.1), `#L136` (peer react `^19.0.0`),
  `adopt/lobehub-fluent-emoji/LICENSE#L1` (MIT), commit 2026-12-10
- Alasan: dipakai sebagai paket npm `@lobehub/fluent-emoji`; tidak ada CSS/token. Catatan: file `src/`
  mengimpor `@/getFluentEmojiCDN` (`#L5-L6`) yang **tidak** ikut bila menyalin file mentah — jalur yang
  dipakai harus npm, bukan copy. Default CDN `aliyun` berarti butuh jaringan pada render pertama.

### 12 Trip Debrief — badge skor + ikon barang terselamatkan — lobehub-fluent-emoji/FluentEmoji
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 94/100 (kelas A)
  - Fit 4 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: sama dengan blok di atas (`FluentEmoji/index.tsx#L43-L56`, `package.json#L136`, `LICENSE#L1`)

### 18 Demo Controls — drawer bawah berisi pintasan — shadcnblocks-kibo/Drawer
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 75/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 2
- Bukti: `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L6` (`cn` dari
  `@repo/shadcn-ui/lib/utils`), `#L40` (`animate-in`/`fade-out-0`), `#L48-L73` (`DrawerContent`
  dengan `bg-background`), `adopt/shadcnblocks-kibo/packages/shadcn-ui/package.json#L25`
  (vaul ^1.1.2), `adopt/shadcnblocks-kibo/apps/docs/package.json#L74` (next 16.1.6), `#L78`
  (react 19.2.4), `#L101` (tailwind 4.2.1), `adopt/shadcnblocks-kibo/license.md#L1` (MIT),
  commit terakhir 2026-05-04
- Alasan perubahan (turun): tiga hal sekaligus — import `@repo/...` harus jadi `@/lib/utils`,
  `bg-background`/`bg-muted` tidak ada di design system, dan `animate-in` butuh `tw-animate-css`
  yang tidak dideklarasikan di repo kibo. Verdict CLI untuk file yang sama juga gugur: registry kibo
  membangun item dari isi file apa adanya
  (`adopt/shadcnblocks-kibo/apps/docs/lib/package.ts#L34-L47`) tanpa menulis ulang `@repo/...`.

### 18 Demo Controls — label pintasan keyboard — shadcnblocks-kibo/Kbd
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 83/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 5 · Lisensi 5 · Rawat 2
- Bukti: `adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/kbd.tsx#L3-L16` (`Kbd`),
  `#L18-L25` (`KbdGroup`), 28 baris total; satu simpul `<kbd>` sehingga `bg-muted`/`text-muted-foreground`
  dapat ditimpa `className`. `adopt/shadcnblocks-kibo/license.md#L1` (MIT)
- Alasan: non-interaktif (label), tidak ada state, tidak ada dependency di luar `cn`.

### E. Data display, debrief, peta

### 10 Bento Overview — angka metrik menghitung naik — codse-animata/Counter
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/text/counter.tsx#L44-L52` (`Counter` dengan `targetValue`,
  `direction`, `delay`), `#L50-L88`; import `motion/react` di `#L3` dan `cn` di `#L6`; tanpa token CSS.
  `adopt/codse-animata/package.json#L76` (next 16.4.6), `#L82` (react 19), `#L119` (tailwind 4.3.0)

### 10 Bento Overview — kartu peran / anggota keluarga — codse-animata/AvatarList
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 94/100 (kelas A)
  - Fit 4 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/list/avatar-list.tsx#L48-L56` (`AvatarList`, prop `items` opsional
  dengan fallback `data`), `#L48-L93`; hanya import `cn` (`#L1`), tanpa token

### 10 Bento Overview — progress bar progres pengemasan — codse-animata/Progress
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/graphs/progress.tsx#L15` (`Progress` dengan `progress`,
  `filledClassName`, `emptyClassName`), `#L15-L67`; hanya `cn` + `useLayoutEffect`

### 10 Bento Overview — progress ring skor satu nilai — codse-animata/GaugeChart
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/graphs/gauge-chart.tsx#L21` (`GaugeChart`), `#L21-L104`;
  hanya `react` + `cn`, SVG murni tanpa token tema

### 10 Bento Overview — ring bertumpuk 3 sub-skor — codse-animata/RingChart
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 100/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 5
- Bukti: `adopt/codse-animata/animata/graphs/ring-chart.tsx#L72` (`RingChart` dengan `rings`),
  `#L72-L115`, import `DonutChart` dari `adopt/codse-animata/animata/graphs/donut-chart.tsx#L19`
  (file pendukung ikut, keduanya tanpa token)

### 10 Bento Overview — tile ikon di dalam kartu bento — keenthemes-reui/IconTile
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 81/100 (kelas A)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: `adopt/keenthemes-reui/registry-reui/bases/radix/reui/icon-tile.tsx#L126`
  (`export { IconTile, iconTileVariants }`), varian bertoken di `#L39` (`border-border bg-background`),
  `#L55` (`bg-primary`), `#L58` (`bg-muted/50`), `#L61` (`after:bg-card`),
  `adopt/keenthemes-reui/package.json#L254` (next 16.3.8), `#L259` (react 19.2.7)
- Alasan perubahan (turun): `iconTileVariants` mengunci 8 varian yang semuanya memakai token shadcn
  (`border`, `background`, `primary`, `muted`, `card`) yang tidak ada di `docs/DESIGN-SYSTEM.md#L34-L47`.
  Pseudoelemen `after:bg-card` tidak bisa diwarnai dari pemanggil.

### 12 Trip Debrief — timeline fase trip — keenthemes-reui/Timeline
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 87/100 (kelas A)
  - Fit 5 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: `adopt/keenthemes-reui/registry-reui/bases/radix/reui/timeline.tsx#L36-L43` (`Timeline`,
  `orientation` default `vertical`), `#L209-L218` (blok export), token di `#L85`, `#L109`,
  `#L145` (`border-primary/20`, `group-data-completed:border-primary`), `#L167` (`bg-primary`)
- Alasan perubahan (turun): garis dan titik penghubung memakai `primary` di dalam
  `TimelineItem`/`TimelineSeparator`; tidak terjangkau prop warna dari luar.

### 12 Trip Debrief — heatmap aktivitas harian — shadcnblocks-kibo/ContributionGraph
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 75/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 2
- Bukti: `adopt/shadcnblocks-kibo/packages/contribution-graph/index.tsx#L225-L239`
  (`ContributionGraphProps`), `#L240` (`ContributionGraph`), pewarnaan level di `#L331-L333`
  (`data-[level="0"]:fill-muted`, `fill-muted-foreground/20`, `/40`), import `date-fns` `#L3-L14`
  (dideklarasikan paket), `adopt/shadcnblocks-kibo/apps/docs/package.json#L74` (next 16.1.6)
- Alasan perubahan (turun): warna heatmap ditentukan `fill-muted*` per level di dalam
  `ContributionGraphBlock`; design system butuh gradasi oranye `--accent-voice`. CLI gugur karena
  registry kibo tidak menulis ulang import `@repo/...`/menyediakan token.

### 12 Trip Debrief — tabel rincian metrik per anggota — shadcnblocks-kibo/TableProvider
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 75/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 2
- Bukti: `adopt/shadcnblocks-kibo/packages/table/index.tsx#L59-L93` (`TableProvider`), header state
  `bg-accent` di `#L168`, ikon sort `text-muted-foreground/70` di `#L184`,
  dependency `@tanstack/react-table ^8.21.3` + `jotai ^2.15.0`
  (`adopt/shadcnblocks-kibo/packages/table/package.json#L8-L9`)
- Alasan perubahan (turun): baris header memakai `bg-accent`/`text-muted-foreground` di simpul dalam.
  Dua dependency (tanstack, jotai) memang terdeklarasi; yang menggugurkan AS-IS + CLI adalah token.

### 12 Trip Debrief — peta rute perjalanan — SEARCH_ONLINE
- Verdict final: SEARCH_ONLINE
- Verdict sebelumnya: SEARCH_ONLINE (tetap)
- Skor: 30/100 (kelas D)
  - Fit 1 · Kompat 2 · As-is 1 · Lisensi 2 · Rawat 2
- Bukti nihil (dijalankan ulang):
  1. `rg -ln 'leaflet|react-leaflet' adopt/` → 5 hasil, semua metadata ikon kata "leaflet"
     (mis. `adopt/imskyleen-animate-ui/apps/v2/registry/vue/icons/book-text/meta.json#L1`), bukan peta.
  2. `rg -ln 'openstreetmap|osm' adopt/` → hanya lockfile/kata lain (`*.ipynb`, `*.lock`), bukan komponen.
  3. `rg -ln 'maplibre|mapbox-gl' adopt/` → **0 hasil**.
  4. `rg -ln 'from "react-leaflet"|from "leaflet"|from "maplibre-gl"|from "mapbox-gl"' adopt/` → **0 hasil**.
  Jejak terdekat: `adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299-L2301` (registry `@mapcn`,
  MapLibre). String online: `shadcn map component maplibre mapcn.dev registry` ·
  `react-leaflet polyline marker popup map component`.
- Alasan: tidak ada kode peta di `adopt/`. Skor rendah karena belum ada sumber yang bisa diverifikasi.

### 09 AI Vision Sweep — upload / drag-drop foto — shadcnblocks-kibo/Dropzone
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS (berubah)
- Skor: 75/100 (kelas B)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 2
- Bukti: `adopt/shadcnblocks-kibo/packages/dropzone/index.tsx#L47` (`Dropzone`), `#L119`
  (`DropzoneContent`), `#L157` (`DropzoneEmptyState`), import `react-dropzone` `#L6-L7` (dideklarasikan
  `adopt/shadcnblocks-kibo/packages/dropzone/package.json#L11`), `Button` dari
  `@/components/ui/button` `#L8`, token di `#L135`, `#L145` (`bg-muted`, `text-muted-foreground`),
  commit 2026-05-04
- Alasan perubahan (turun): status kosong/isi memakai `bg-muted` dan `text-muted-foreground` di dalam
  sub-komponen yang tidak menerima prop warna. `Button` juga harus ikut dipasang (registry dependency).

### 09 AI Vision Sweep — guardrail HITL — shadcn-ui-ui/AlertDialog
- Verdict final: ADAPT-LIGHT
- Verdict sebelumnya: AS-IS + CLI (berubah)
- Skor: 81/100 (kelas A)
  - Fit 4 · Kompat 4 · As-is 3 · Lisensi 5 · Rawat 5
- Bukti: `adopt/shadcn-ui-ui/apps/v4/registry/new-york-v4/ui/alert-dialog.tsx#L183-L195` (blok export
  `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`), `#L61` (`bg-background` + `animate-in`/
  `zoom-in-95`), `#L125` (`text-muted-foreground`), `#L139` (`bg-muted`),
  `adopt/shadcn-ui-ui/apps/v4/package.json#L125` (tailwind 4.3.0)
- Alasan perubahan (turun): konten dialog dan ikon memakai token shadcn di simpul dalam, plus
  `animate-in` yang butuh `tw-animate-css`. Design system juga menuntut warna
  `--warn-hitl`/`--alert-missing` (`docs/DESIGN-SYSTEM.md#L45-L46`) pada guardrail ini.

### F. Platform

### Wake lock — hook request/release — jorisre-react-screen-wake-lock/useWakeLock
- Verdict final: AS-IS
- Verdict sebelumnya: AS-IS (tetap)
- Skor: 92/100 (kelas A)
  - Fit 5 · Kompat 5 · As-is 5 · Lisensi 5 · Rawat 1
- Bukti: `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts#L13-L99`,
  `adopt/jorisre-react-screen-wake-lock/package.json#L60` (peer react `16.8–19`), `#L10` (MIT),
  `adopt/jorisre-react-screen-wake-lock/LICENSE#L1`; commit terakhir 2025-04-15 (606 hari)
- Alasan: hook tanpa CSS/token, dipakai sebagai paket npm `react-screen-wake-lock`.
  Rawat 1 karena commit terakhir > 6 bulan; tidak ada nilai 5 tanpa tanggal push yang lebih baru.

## 4. Tabel peringkat final (105 baris, skor turun ke naik)

Bobot 30/25/20/15/10. Skor = Σ(nilai×bobot)/5. Kelas: A ≥85 · B 70–84 · C 55–69 · D <55.

| Peringkat | # | Kebutuhan | Repo | Verdict | Fit | Komp | As-is | Lis | Rawat | Skor | Kelas |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 19 | 10 angka counting | codse-animata | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 2 | 23 | 10 progress bar | codse-animata | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 3 | 24 | 10 progress ring skor | codse-animata | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 4 | 25 | 10 ring 3 sub-skor | codse-animata | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 5 | 57 | lintas hook reduced-motion | codse-animata | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 6 | 92 | 14 rekam PTT blob | lobehub-lobe-tts | AS-IS | 5 | 5 | 5 | 5 | 5 | 100 | A |
| 7 | 17 | 07 ikon 3D barang | lobehub-fluent-emoji | AS-IS | 4 | 5 | 5 | 5 | 5 | 94 | A |
| 8 | 22 | 10 kartu peran/anggota | codse-animata | AS-IS | 4 | 5 | 5 | 5 | 5 | 94 | A |
| 9 | 30 | 12 badge skor + ikon | lobehub-fluent-emoji | AS-IS | 4 | 5 | 5 | 5 | 5 | 94 | A |
| 10 | 77 | wake lock hook | jorisre-react-screen-wake-lock | AS-IS | 5 | 5 | 5 | 5 | 1 | 92 | A |
| 11 | 61 | lintas toast | emilkowalski-sonner | AS-IS | 4 | 5 | 5 | 5 | 3 | 90 | A |
| 12 | 91 | 14 readout dB numerik | audiocn-ui | AS-IS + CLI | 5 | 4 | 4 | 5 | 4 | 89 | A |
| 13 | 94 | 14 status mic 6 state | audiocn-ui | AS-IS + CLI | 5 | 4 | 4 | 5 | 4 | 89 | A |
| 14 | 95 | 14 sinyal mic frame | audiocn-ui | AS-IS + CLI | 5 | 4 | 4 | 5 | 4 | 89 | A |
| 15 | 96 | 14 waveform live | audiocn-ui | AS-IS + CLI | 5 | 4 | 4 | 5 | 4 | 89 | A |
| 16 | 39 | 12 timeline fase | keenthemes-reui | ADAPT-LIGHT | 5 | 4 | 3 | 5 | 5 | 87 | A |
| 17 | 60 | lintas skeleton | audiocn-ui | AS-IS | 4 | 4 | 5 | 5 | 4 | 87 | A |
| 18 | 87 | 14 level meter dB | audiocn-ui | ADAPT-LIGHT | 5 | 4 | 3 | 5 | 4 | 85 | A |
| 19 | 98 | lintas ballistics level | audiocn-ui | ADAPT-LIGHT | 5 | 4 | 3 | 5 | 4 | 85 | A |
| 20 | 55 | 18 label pintasan | shadcnblocks-kibo | AS-IS | 4 | 4 | 5 | 5 | 2 | 83 | B |
| 21 | 15 | 07 kartu fokus 2 aksi | codse-animata | ADAPT | 4 | 5 | 2 | 5 | 5 | 82 | B |
| 22 | 46 | 16 tombol fase 1-tap | codse-animata | ADAPT | 4 | 5 | 2 | 5 | 5 | 82 | B |
| 23 | 49 | 17 pulsing | codse-animata | ADAPT | 4 | 5 | 2 | 5 | 5 | 82 | B |
| 24 | 3 | 02 segmented peran | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 25 | 4 | 03 chip kebutuhan | irsyadadl-intentui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 26 | 6 | 04 date/time picker | irsyadadl-intentui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 27 | 12 | 06 input kode OTP | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 28 | 26 | 10 tile ikon bento | keenthemes-reui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 29 | 27 | 11 list toggle | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 30 | 31 | 12 badge grade A/B/C | keenthemes-reui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 31 | 45 | 16 sheet snap point | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 32 | 51 | 18 drawer pintasan + trigger | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 33 | 53 | 18 drawer | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 34 | 99 | 01 3 CTA besar | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 35 | 100 | 01 toggle EN/ID | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 36 | 105 | 09 guardrail HITL | shadcn-ui-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 5 | 81 | B |
| 37 | 59 | lintas skeleton kategori | codse-animata | ADAPT-LIGHT | 3 | 5 | 3 | 5 | 5 | 80 | B |
| 38 | 69 | install panduan iOS | david-randoll-push-notification-nextjs | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 4 | 79 | B |
| 39 | 89 | 14 pemutar balasan TTS | audiocn-ui | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 4 | 79 | B |
| 40 | 32 | 12 donut angka tengah | keenthemes-reui | ADAPT | 4 | 4 | 2 | 5 | 5 | 77 | B |
| 41 | 37 | 12 radial 3-5 sub-skor | keenthemes-reui | ADAPT | 4 | 4 | 2 | 5 | 5 | 77 | B |
| 42 | 52 | 18 daftar pintasan | irsyadadl-intentui | ADAPT | 4 | 4 | 2 | 5 | 5 | 77 | B |
| 43 | 18 | 08 enter card perishable | codse-animata | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 44 | 21 | 10 grid bento | codse-animata | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 45 | 42 | 13 press kartu spring | codse-animata | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 46 | 48 | 17 fullscreen takeover | codse-animata | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 47 | 58 | lintas shared layout | codse-animata | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 48 | 88 | 14 pemutar TTS alternatif | lobehub-lobe-tts | ADAPT | 3 | 5 | 2 | 5 | 5 | 76 | B |
| 49 | 1 | 02 input teks | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 50 | 2 | 02 progress step | keenthemes-reui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 51 | 7 | 04 field rute | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 52 | 8 | 04 select kendaraan | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 53 | 9 | 05 badge Flashback | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 54 | 11 | 05 kartu ringkasan | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 55 | 13 | 06 kartu konfirmasi | irsyadadl-intentui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 56 | 28 | 11 status koneksi | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 57 | 29 | 11 tombol pairing | irsyadadl-intentui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 58 | 34 | 12 heatmap harian | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 59 | 38 | 12 tabel metrik | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 60 | 50 | 17 takeover + gate | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 61 | 54 | 18 drawer 6 pintasan | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 62 | 56 | 18 tombol trigger | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 63 | 73 | notif status langganan | david-randoll-push-notification-nextjs | ADAPT | 4 | 4 | 2 | 5 | 4 | 75 | B |
| 64 | 75 | notif panduan Brave | david-randoll-push-notification-nextjs | ADAPT | 4 | 4 | 2 | 5 | 4 | 75 | B |
| 65 | 76 | notif browser tak didukung | david-randoll-push-notification-nextjs | ADAPT | 4 | 4 | 2 | 5 | 4 | 75 | B |
| 66 | 97 | 14 riwayat level | audiocn-ui | ADAPT | 4 | 4 | 2 | 5 | 4 | 75 | B |
| 67 | 101 | 01 kartu pilihan | shadcn-ui-ui | ADAPT-LIGHT | 3 | 4 | 3 | 5 | 5 | 75 | B |
| 68 | 102 | 09 upload/drag-drop foto | shadcnblocks-kibo | ADAPT-LIGHT | 4 | 4 | 3 | 5 | 2 | 75 | B |
| 69 | 5 | 03 roster dinamis | shadcn-ui-ui | ADAPT | 3 | 4 | 2 | 5 | 5 | 71 | B |
| 70 | 16 | 07 swipe kartu fokus | shadcnblocks-kibo | ADAPT | 4 | 4 | 2 | 5 | 2 | 71 | B |
| 71 | 33 | 12 gantt fase | shadcnblocks-kibo | ADAPT | 4 | 4 | 2 | 5 | 2 | 71 | B |
| 72 | 43 | 13 swipe-to-dismiss | shadcnblocks-kibo | ADAPT | 4 | 4 | 2 | 5 | 2 | 71 | B |
| 73 | 14 | 07 flip kartu | codse-animata | ADAPT | 2 | 5 | 2 | 5 | 5 | 70 | B |
| 74 | 67 | install banner bawah | bentwnghk-speakAI | ADAPT | 4 | 3 | 2 | 5 | 4 | 70 | B |
| 75 | 20 | 10 badge peran/status | untitleduico-react | ADAPT | 3 | 4 | 2 | 5 | 4 | 69 | C |
| 76 | 85 | 14 indikator status mic | audiocn-ui | ADAPT | 3 | 4 | 2 | 5 | 4 | 69 | C |
| 77 | 10 | 05 kartu cuaca | shadcn-ui-ui | ADAPT | 2 | 4 | 2 | 5 | 5 | 65 | C |
| 78 | 35 | 12 kalender 30 hari | shadcnblocks-kibo | ADAPT | 3 | 4 | 2 | 5 | 2 | 65 | C |
| 79 | 41 | 13 press ripple/ring | imskyleen-animate-ui | ADAPT | 3 | 3 | 2 | 4 | 5 | 63 | C |
| 80 | 44 | 16 sheet tinggi dinamis | imskyleen-animate-ui | ADAPT | 3 | 3 | 2 | 4 | 5 | 63 | C |
| 81 | 47 | 17 dismiss gate | imskyleen-animate-ui | ADAPT | 3 | 3 | 2 | 4 | 5 | 63 | C |
| 82 | 86 | 14 haptic PTT | audiocn-ui | ADAPT | 2 | 4 | 2 | 5 | 4 | 63 | C |
| 83 | 81 | 11 baris toggle settings | binwiederhier-ntfy | ADAPT | 4 | 2 | 2 | 2 | 5 | 58 | C |
| 84 | 90 | 14 pola walkie-talkie utuh | PankajKumardev-ai-voice-agent | ADAPT | 4 | 4 | 2 | 1 | 1 | 57 | C |
| 85 | 62 | offline banner | smarts-uz-js-next-pwa-serwist | ADAPT-LIGHT | 4 | 2 | 3 | 1 | 2 | 53 | D |
| 86 | 64 | offline halaman fallback | smarts-uz-js-next-pwa-serwist | ADAPT-LIGHT | 4 | 2 | 3 | 1 | 2 | 53 | D |
| 87 | 68 | install deteksi terpasang | smarts-uz-js-next-pwa-serwist | ADAPT-LIGHT | 4 | 2 | 3 | 1 | 2 | 53 | D |
| 88 | 80 | 11 badge koneksi | smarts-uz-js-next-pwa-serwist | ADAPT-LIGHT | 4 | 2 | 3 | 1 | 2 | 53 | D |
| 89 | 70 | notif permission diminta | binwiederhier-ntfy | ADAPT | 3 | 2 | 2 | 2 | 5 | 52 | D |
| 90 | 71 | notif permission ditolak | binwiederhier-ntfy | ADAPT | 3 | 2 | 2 | 2 | 5 | 52 | D |
| 91 | 72 | notif versi baru | binwiederhier-ntfy | ADAPT | 3 | 2 | 2 | 2 | 5 | 52 | D |
| 92 | 79 | 11 alert install dulu | binwiederhier-ntfy | ADAPT | 3 | 2 | 2 | 2 | 5 | 52 | D |
| 93 | 83 | 11 panel settings bergrup | binwiederhier-ntfy | ADAPT | 3 | 2 | 2 | 2 | 5 | 52 | D |
| 94 | 93 | 14 ring pulse PTT | PankajKumardev-ai-voice-agent | ADAPT | 3 | 4 | 2 | 1 | 1 | 51 | D |
| 95 | 40 | 13 haptic aksi | google-xrblocks | ADAPT | 1 | 2 | 2 | 5 | 5 | 49 | D |
| 96 | 78 | wake lock kartu status | smarts-uz-js-next-pwa-serwist | ADAPT | 4 | 2 | 2 | 1 | 2 | 49 | D |
| 97 | 84 | 11 pairing + status device | smarts-uz-js-next-pwa-serwist | ADAPT | 4 | 2 | 2 | 1 | 2 | 49 | D |
| 98 | 104 | 09 overlay bounding box | Crowdsense | ADAPT | 4 | 2 | 2 | 1 | 2 | 49 | D |
| 99 | 65 | offline kartu detail koneksi | smarts-uz-js-next-pwa-serwist | ADAPT-LIGHT | 3 | 2 | 3 | 1 | 2 | 47 | D |
| 100 | 63 | offline antrean + sync | smarts-uz-js-next-pwa-serwist | ADAPT | 3 | 2 | 2 | 1 | 2 | 43 | D |
| 101 | 66 | offline wiring SW | smarts-uz-js-next-pwa-serwist | ADAPT | 3 | 2 | 2 | 1 | 2 | 43 | D |
| 102 | 74 | notif app badge | smarts-uz-js-next-pwa-serwist | ADAPT | 3 | 2 | 2 | 1 | 2 | 43 | D |
| 103 | 82 | 11 kartu info perangkat | smarts-uz-js-next-pwa-serwist | ADAPT | 3 | 2 | 2 | 1 | 2 | 43 | D |
| 104 | 103 | 09 kamera + loop inferensi | Crowdsense | ADAPT | 3 | 2 | 2 | 1 | 2 | 43 | D |
| 105 | 36 | 12 peta rute | — | SEARCH_ONLINE | 1 | 2 | 1 | 2 | 2 | 30 | D |

Rekap kelas: A 19, B 55, C 10, D 21
Rekap verdict: ADAPT 47, ADAPT-LIGHT 40, AS-IS 13, AS-IS + CLI 4, SEARCH_ONLINE 1


## 5. SEARCH_ONLINE yang benar-benar tersisa

| # | Kebutuhan | Layar | Query ulang (semua nihil/irelevan) | String online |
|---|---|---|---|---|
| 36 | Peta rute perjalanan (polyline + marker) | 12 Trip Debrief | `rg -ln 'leaflet\|react-leaflet'` (5 hasil = metadata ikon), `rg -ln 'openstreetmap\|osm'` (lockfile/ipynb), `rg -ln 'maplibre\|mapbox-gl'` (0), `rg -ln 'from "react-leaflet"\|from "maplibre-gl"'` (0) | `shadcn map component maplibre mapcn.dev registry` · `react-leaflet polyline marker popup map component` |

Sisa 1, tidak bertambah. Bukti jejak: `adopt/shadcn-ui-ui/apps/v4/registry/directory.json#L2299` (`@mapcn`).

## 6. Temuan lintas audit

1. **Tidak ada satu pun komponen ber-token shadcn yang bisa AS-IS di design system ini.** Penyebab tunggal:
   `docs/DESIGN-SYSTEM.md#L34-L47` memakai nama token sendiri (`--accent-voice`, `--action-done`, …)
   dan repo tidak punya `globals.css`/`tailwind.config.*`. 11 dari 15 verdict yang turun jatuh karena ini
   (6 AS-IS + 5 AS-IS + CLI), bukan karena bug di komponen. Perbaikan sekali di lapisan tema (alias `--background` → `--bg-canvas`,
   `--muted` → `--action-later`) akan mengembalikan sebagian besar ke ADAPT-LIGHT murni, tetapi itu
   pekerjaan tema, bukan bukti as-is.
2. **Klaim `AS-IS + CLI` untuk kibo tidak bisa dipertahankan.** Registry kibo membangun item dari isi file
   apa adanya (`adopt/shadcnblocks-kibo/apps/docs/lib/package.ts#L34-L47`) dan tidak menulis ulang
   import `@repo/shadcn-ui/lib/utils` (`adopt/shadcnblocks-kibo/packages/shadcn-ui/components/ui/drawer.tsx#L6`).
   Akibatnya #34, #38, #54 tidak lolos jalur CLI.
3. **audicon CLI justru paling sehat.** Item `level-meter`, `audio-player`, `db-readout`, `use-microphone`,
   `live-waveform` lengkap dengan `registryDependencies` (`core` berisi 14 file `lib/audio/*`), jadi
   tidak ada import yatim. Yang menjatuhkan #87/#89/#98 hanya warna token, bukan instalasi.
4. **Sitasi salah sasaran (dipertahankan verdictnya, dicatat sebagai cacat bukti):** #85 mengutip
   `adopt/audiocn-ui/components/blocks/mic-setup/mic-setup.tsx#L306-L318` sebagai indikator `active`,
   padahal baris itu Alert `denied`; `active` sebenarnya di `#L196`.
5. **Lisensi:** 12 baris berasal dari `smarts-uz-js-next-pwa-serwist` (tanpa file LICENSE), 6 baris dari
   `binwiederhier-ntfy` (Apache + GPLv2), 2 baris dari `PankajKumardev-ai-voice-agent` dan
   `Crowdsense` (tanpa LICENSE). Tidak satu pun berstatus AS-IS; tetap ditandai agar tidak tersalin utuh.
6. **Perawatan:** `jorisre-react-screen-wake-lock` commit 2025-04-15 (606 hari) dan
   `smarts-uz-js-next-pwa-serwist` 2025-07-07 (523 hari) adalah dua sumber paling lama. Nilai 5 hanya
   diberikan pada repo dengan commit ≤30 hari (8 repo), sisanya 4 ke bawah.
7. **Runtime tidak diuji.** Semua nilai berasal dari kode statis; perilaku `vaul`, `MediaRecorder`,
   `navigator.vibrate`, WebXR, dan push tidak dijalankan.

## 7. Usulan terpisah (tidak mengubah verdict, hanya kandidat)

- **#36 peta:** registry `@mapcn` (MapLibre, TW4) adalah kandidat terdekat, tetapi belum ada kode di `adopt/`
  → tetap SEARCH_ONLINE. Bila diadopsi, syaratnya polyline + marker berlabel + `dynamic(..., { ssr: false })`.
- **#70–#72, #79, #81, #83 (ntfy):** tulis ulang UI dengan primitif yang sudah lolos audit
  (`kibo` `dialog.tsx`, `david-randoll` `NotificationSubscriptionStatus`) daripada menyalin JSX MUI.
- **#20 badge:** `untitleduico` `badges.tsx` menyeret 3 file internal (`dot-icon`, `cx`, `badge-types`);
  `keenthemes` `badge.tsx` (sudah dipakai #31) lebih ringkas — kandidat pengganti, verdict tidak diubah.

## 8. Validasi mekanis

```
$ python3 docs/ui-component-map/_validate_citations.py docs/ui-component-map/VERIFIED.md
checked 81 citations in 1 files: 0 errors, 0 warnings
```

Aturan yang dicek validator: file ada, `Lend` ≤ panjang file, tidak ada hedge word (pola daftar ada di
`docs/ui-component-map/_validate_citations.py#L12`), dan setiap blok `AS-IS`/`AS-IS + CLI` memuat sitasi `adopt/`.
