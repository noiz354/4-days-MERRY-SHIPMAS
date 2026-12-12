# audiocn-ui

**Niche:** Katalog komponen UI audio untuk React — alternatif "shadcn/ui" khusus perangkat audio: fader, knob, level meter, waveform, spectrum, transport player, mixer. Masalah yang dipecahkan: tidak ada library komponen React yang mengerti semantik audio (dB taper, unity gain, dead-zone pada dial, drag fine-tune), jadi orang menulis ulang dari nol tiap proyek. Targetnya developer web audio/DAW/plugin UI dan pembuat situs produk audio. Bentuknya registry + situs dokumentasi (Next.js), komponen disalin ke proyek pemakai, bukan npm package.

**Stack:** TypeScript + React + Next.js App Router (`app/(home)/page.tsx`, `app/docs/[[...slug]]/page.tsx`), dokumentasi via `source.getPages()` (`app/(home)/page.tsx:19-21`), komponen styling `class-variance-authority`/Tailwind (`buttonVariants`, `:9`), Phosphor icons. Test ada (Vitest/Testing-Library) di `lib/audio/taper.test.ts`, `components/ui/controls-effects.test.tsx`.

**Entry point:** `app/(home)/page.tsx:23` → landing + showcase grid; `app/docs/[[...slug]]/page.tsx:26` → halaman docs dinamis tempat tiap komponen didokumentasikan.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `Taper` | `lib/audio/types.ts:50` | Interface inti: konversi nilai↔posisi 0..1, dipakai 23 tempat |
| `linearTaper` | `lib/audio/taper.ts:9-17` | Taper linear sederhana |
| `audioTaper` | `lib/audio/taper.ts:30` | Hukum fader gaya console: lebih banyak travel di sekitar 0 dB |
| `logTaper` | `lib/audio/taper.ts:69` | Taper logaritmik (frekuensi/gain) |
| `resolveTaper` | `lib/audio/taper.ts` | Pilih taper dari konfigurasi |
| `Knob` / `KnobPointer` / `pointerAngle` | `components/ui/knob.tsx:535,257` | Dial drag dengan `DEAD_ZONE = 0.25` dan `FINE_FACTOR = 0.1` |
| `AudioPlayer` | `components/ui/audio-player.tsx:210` | Player compound-component (`AudioPlayerContext` `:48`) |
| `SystemAudioMixer` | `components/blocks/system-audio-mixer/system-audio-mixer.tsx:375` | Block mixer lengkap |
| `paintMain` | `components/ui/electric-waveform.tsx:545`, `electric-bar-visualizer.tsx:695` | Render canvas waveform/bar |

**Alur kerja singkat:**
1. User membuka docs (`app/docs/[[...slug]]/page.tsx:26`), melihat demo komponen dari `components/examples/*`.
2. Memilih komponen → menyalin source dari `components/ui/*` (registry pattern).
3. Nilai audio diubah lewat `Taper.toPosition/toValue` (`lib/audio/taper.ts:9-17`) sehingga gerakan slider terasa benar.
4. `Knob` menerjemahkan posisi pointer jadi sudut lewat `pointerAngle` + `angleFor` (`knob.tsx:180,257`), dengan zona mati di tengah.
5. `AudioPlayer` menyediakan context + part (`AudioPlayerTitle:270`) sehingga block seperti `music-player.tsx` tinggal merangkai.
6. Visualizer menggambar langsung ke canvas via `paintMain`.

**Yang menarik / gotcha:**
- Ada trik hidrasi Next.js yang eksplisit: koordinat SVG dibulatkan `COORDINATE_PRECISION = 1e4` supaya "server and browser trigonometry agree on hydration" (`knob.tsx:182-185`). Detail yang hampir selalu terlewat di komponen trigonometri SSR.
- Default `unityPosition = 0.75` (`taper.ts:5`) bukan 0.5 — fader punya headroom +6 dB di atas unity, meniru console nyata. Ini pembeda utama dari slider biasa.
- `knob.tsx` satu file >700 baris dengan `DialContext`/provider internal sendiri — coupling tinggi antara presentasi dan state drag.
- Komponen "dites" lewat contoh di `components/examples/*` (codegraph menandainya sebagai test caller), bukan unit test perilaku; hanya `taper.ts` yang punya test matematis sungguhan.

**Relevansi untuk Family Travel Co-Pilot:** Abaikan komponen audionya. Yang layak ditiru: **pola taper** (`lib/audio/taper.ts`) sebagai contoh cara memisahkan "nilai domain" dari "posisi UI" — berguna untuk slider harga/durasi perjalanan yang tidak linear. Pola registry + docs juga relevan kalau Co-Pilot membangun design system sendiri.
