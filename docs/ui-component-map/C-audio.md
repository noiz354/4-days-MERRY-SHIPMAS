# Grup C — Audio, voice, waveform

Cakupan: layar 14 (Micro-State: Voice Walkie-Talkie Pulse) + pemutaran balasan TTS.
Target stack: Next 16, React 19.3, Tailwind 4.
Repo sumber: `audiocn-ui`, `lobehub-lobe-tts`, `PankajKumardev-ai-voice-agent`.
Semua bukti diambil dari kode di `adopt/`; README tidak dipakai sebagai bukti.
`adopt/` tidak punya `.codegraph/`, pencarian memakai `rg`.

Kebutuhan yang dipetakan: (1) waveform live saat rekam, (2) level meter dB, (3) readout dB
numerik, (4) sumber sinyal mic → frame, (5) status mic, (6) badge status mic, (7) perekaman
MediaRecorder PTT, (8) pemutar balasan TTS, (9) pemutar TTS alternatif, (10) pola walkie-talkie
utuh, (11) haptic saat PTT.

Status registry `audiocn-ui` — diverifikasi dari `registry.json` (schema shadcn), bukan README:

| Bukti | Isi |
|---|---|
| `adopt/audiocn-ui/registry.json#L7` | item `core` (`registry:lib`, 14 file `lib/audio/*`) |
| `adopt/audiocn-ui/registry.json#L116` | item `use-frame-source` |
| `adopt/audiocn-ui/registry.json#L168` | item `use-reduced-motion` |
| `adopt/audiocn-ui/registry.json#L180` | item `use-visibility` |
| `adopt/audiocn-ui/registry.json#L255` | item `use-microphone` |
| `adopt/audiocn-ui/registry.json#L336` | item `level-meter` |
| `adopt/audiocn-ui/registry.json#L467` | item `live-waveform` |
| `adopt/audiocn-ui/registry.json#L746` | item `audio-player` |
| `adopt/audiocn-ui/lib/site.ts#L6-L7` | `registryNamespace: "@audiocn"`, `registryUrl: "https://audiocn.dev/r/{name}.json"` |
| `adopt/audiocn-ui/scripts/test-install.mjs#L1` | setiap item registry dipasang ke app shadcn baru lalu di-typecheck |

Perintah pasang: `npx shadcn@latest add https://audiocn.dev/r/live-waveform.json`
(atau daftarkan `"@audiocn": "https://audiocn.dev/r/{name}.json"` lalu `npx shadcn add @audiocn/live-waveform`).
Direktori `public/r/` tidak ada di repo; ia dibangun oleh `shadcn build` lewat script `registry:build`
(`adopt/audiocn-ui/package.json#L15`), jadi bukti ketersediaan registry adalah `registry.json` + script build + test-install.

---

## Layar 14 — Waveform live saat PTT (gelombang audio)

### Layar 14 — Waveform live
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375 (`LiveWaveform`) |
| Alternatif | adopt/audiocn-ui/components/ui/smooth-waveform.tsx#L109 (AS-IS + CLI, alternatif gaya; `live-waveform` dipilih karena punya mode `scrolling` untuk riwayat level), adopt/audiocn-ui/components/ui/bar-visualizer.tsx#L102 (AS-IS + CLI, hanya bar tanpa riwayat) |
| Dependency | tidak ada npm dependency tambahan; registry menarik `@audiocn/core` + `@audiocn/use-frame-source` + `@audiocn/use-reduced-motion` + `@audiocn/use-visibility` (adopt/audiocn-ui/registry.json#L467) |
| Versi | next 16.3.8 · react 19.3.0 · tailwindcss 4.3.3 · motion 13.4.6 (adopt/audiocn-ui/package.json#L36-L40, #L67) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1, package.json#L5 |
| Catatan integrasi | kelas `text-(--waveform)` memakai sintaks variabel Tailwind 4 (adopt/audiocn-ui/components/ui/live-waveform.tsx#L573), jadi tidak bisa dibawa ke TW3. File ini `"use client"` (#L1) dan wajib dipasang lewat registry agar hook pendukung ikut; `lib/utils.ts` tidak termasuk item registry sehingga target wajib sudah punya `@/lib/utils` berisi `cn` (shadcn default). Sumber frame harus disuplai sendiri lewat prop `source` (#L69), di aplikasi ini dari `useAudioAnalyser` pada stream mic. |

Bukti API: props `mode` (`scrolling`/`static`), `variant` (`bars`/`line`/`mirror`), `barWidth`,
`barGap`, `minBarHeight`, `fadeEdges`, `active`, `sensitivity`, `actionsRef`
(adopt/audiocn-ui/components/ui/live-waveform.tsx#L68-L93). Painter berhenti sendiri saat elemen
di luar layar (`useVisibility`, #L381-L385) dan memakai `ResizeObserver` + `requestAnimationFrame`
task (#L450-L463, #L527-L529).

#### File pendukung yang wajib ikut (hasil telusur semua import internal)

| Import di `live-waveform.tsx` | File pendukung | Registry item | Bukti |
|---|---|---|---|
| `@/hooks/use-frame-source` | `hooks/use-frame-source.ts` | `use-frame-source` | live-waveform L12 · file L16-L31 · registry L116 |
| `@/hooks/use-reduced-motion` | `hooks/use-reduced-motion.ts` | `use-reduced-motion` | live-waveform L13 · file L26-L27 · registry L168 |
| `@/hooks/use-visibility` | `hooks/use-visibility.ts` | `use-visibility` | live-waveform L14 · file L13-L39 · registry L180 |
| `@/lib/audio/bands` (`resampleLevels`) | `lib/audio/bands.ts` | `core` | live-waveform L15 · file L69 · registry L7 |
| `@/lib/audio/decibels` (`clamp`) | `lib/audio/decibels.ts` | `core` | live-waveform L16 · file L12 · registry L7 |
| `@/lib/audio/frame-loop` (`createFrameTask`) | `lib/audio/frame-loop.ts` | `core` | live-waveform L17 · file L78 · registry L7 |
| `@/lib/audio/history-playback` (`createHistoryPlayback`) | `lib/audio/history-playback.ts` | `core` | live-waveform L18 · file L10 · registry L7 |
| `@/lib/audio/types` (`FrameSource`, `VisualFrame`) | `lib/audio/types.ts` | `core` | live-waveform L19 · file L31-L55 · registry L7 |
| `@/lib/utils` (`cn`) | `lib/utils.ts` | tidak ada di registry | live-waveform L20 · file L1 |

Total: 8 file ikut otomatis lewat registry (`core` = 14 file `lib/audio/*`, registry L7-L14), 1 file
milik proyek target (`lib/utils.ts`). `core` sendiri menarik `@audiocn/use-audio-context`
(adopt/audiocn-ui/registry.json#L11). Tidak ada import pihak ketiga di file ini.

Cleanup sudah ada di kode: effect painter mengembalikan `task.stop()`, `observer.disconnect()`,
dan `stopObservingTheme()` (adopt/audiocn-ui/components/ui/live-waveform.tsx#L534-L539).

---

### Layar 14 — Level meter dB
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/components/ui/level-meter.tsx#L710 (`LevelMeter`), props #L654-L684 |
| Alternatif | adopt/audiocn-ui/components/ui/db-scale.tsx#L194 (AS-IS + CLI, hanya skala dB tanpa bar), adopt/audiocn-ui/components/ui/bar-visualizer.tsx#L102 (AS-IS + CLI, bar tanpa zona/peak-hold) |
| Dependency | `class-variance-authority` + registry `@audiocn/core`, `@audiocn/use-audio-config`, `@audiocn/use-frame-source`, `@audiocn/use-reduced-motion`, `@audiocn/db-scale`, `@audiocn/db-readout`, `@audiocn/clip-indicator`, `@audiocn/use-visibility` (adopt/audiocn-ui/registry.json#L336-L350) |
| Versi | next 16.3.8 · react 19.3.0 · tailwindcss 4.3.3 · motion 13.4.6 (adopt/audiocn-ui/package.json#L36-L40, #L67) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | `"use client"` (#L1). Sumber data prop `source` atau nilai deklaratif `peakDb`/`rmsDb` (#L654-L661). `AudioConfigProvider` tidak wajib: context default `{}` dan setiap setting punya fallback (adopt/audiocn-ui/hooks/use-audio-config.tsx#L27, #L83). Cleanup `task.stop()` ada di #L842-L845. |

Nilai dB: rentang default −60…0 dBFS (`minDb`/`maxDb`), zona ok < −20, warn ≥ −20, clip ≥ −9,
clip light menahan 1500 ms (adopt/audiocn-ui/lib/audio/zones.ts#L4-L13). Itu angka yang dipakai
layar 14 tanpa konfigurasi.

### Layar 14 — Readout dB numerik
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/components/ui/db-readout.tsx#L96-L120 (`DbReadout`), props #L45-L70 |
| Alternatif | tidak perlu; `LevelMeterValue` (adopt/audiocn-ui/components/ui/level-meter.tsx#L606) menampilkan nilai di dalam meter |
| Dependency | registry `@audiocn/core` + `@audiocn/use-frame-source` (adopt/audiocn-ui/registry.json#L305) |
| Versi | next 16.3.8 · react 19.3.0 · tailwindcss 4.3.3 (adopt/audiocn-ui/package.json#L37-L40) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | `measure`, `channel`, `holdMs`, `decimals`, `unit`, `floorDb` semuanya prop (#L54-L66); dipakai apa adanya dengan `source={analyser.meter}` seperti contoh mic-setup (adopt/audiocn-ui/components/blocks/mic-setup/mic-setup.tsx#L253-L259). |

---

### Layar 14 — Sumber sinyal mic → frame (Web Audio)
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/hooks/use-microphone.ts#L96-L103 (`useMicrophone`), adopt/audiocn-ui/hooks/use-audio-analyser.ts#L252 (`useAudioAnalyser`) |
| Alternatif | adopt/audiocn-ui/hooks/use-level.ts#L50-L58 (`useLevel`, sampling 250 ms untuk label React, bukan untuk menggambar) |
| Dependency | `useAudioAnalyser` butuh `@audiocn/core` + `@audiocn/use-audio-context` (adopt/audiocn-ui/registry.json#L230-L234); `useMicrophone` tanpa registryDependency (adopt/audiocn-ui/registry.json#L255-L260) |
| Versi | next 16.3.8 · react 19.3.0 (adopt/audiocn-ui/package.json#L37-L40) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | keduanya `"use client"` (use-microphone #L1, use-audio-analyser #L1) dan memakai `useEffectEvent` React 19.2+ (use-audio-analyser #L3 via use-frame-source #L3), jadi React target minimal 19.2. Cleanup: track mic dihentikan saat unmount/`stop` (use-microphone #L167-L173), tap analyser `dispose()` + node `disconnect()` (use-audio-analyser #L291-L299). |

Alur yang sudah terbukti di repo: `useMicrophone()` → `useAudioAnalyser(microphone.stream, { historySize: 120 })`
→ `LiveWaveform source={analyser.visual}` (adopt/audiocn-ui/components/examples/live-waveform-microphone.tsx#L9-L20)
dan `LevelMeter source={analyser.meter}` (adopt/audiocn-ui/components/examples/level-meter-microphone.tsx#L20-L26).
`useMicrophone` mematikan echoCancellation/noiseSuppression/autoGainControl secara default agar meter
menampilkan sinyal asli (adopt/audiocn-ui/hooks/use-microphone.ts#L18-L25, #L96-L102).

### Layar 14 — Status mic (idle / acquiring / active / denied / unavailable / error)
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/hooks/use-microphone.ts#L5-L11 (`MicrophoneStatus`), #L185-L206 (pemetaan status) |
| Alternatif | `useAudioAnalyser().status` hanya `idle`/`running`/`suspended` (adopt/audiocn-ui/hooks/use-audio-analyser.ts#L41), tidak cukup untuk izin ditolak |
| Dependency | tanpa dependency npm; registry `use-microphone` (adopt/audiocn-ui/registry.json#L255) |
| Versi | next 16.3.8 · react 19.3.0 (adopt/audiocn-ui/package.json#L37-L40) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | status `denied`/`unavailable` diturunkan dari `DOMException.name` (`NotAllowedError`, `SecurityError`, `NotFoundError`, `OverconstrainedError`) di #L52-L66, dan track `ended` dipetakan ke `unavailable` (#L140-L147). Tidak ada provider yang dibutuhkan; hook langsung dipakai di komponen klien. |

### Layar 14 — Badge/indikator visual status mic
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | pola render status di adopt/audiocn-ui/components/blocks/mic-setup/mic-setup.tsx#L306-L318 (Alert "Microphone blocked" saat `status === "denied"`) dan #L196 (boolean `active`) |
| Alternatif | tidak ada komponen badge khusus audio di `adopt/`; `Badge`/`Alert` dari Grup A dipakai sebagai bahan |
| Dependency | `@phosphor-icons/react` (ikon di mic-setup #L1-L5) atau ikon yang sudah dipakai target |
| Versi | next 16.3.8 · react 19.3.0 · tailwindcss 4.3.3 (adopt/audiocn-ui/package.json#L37-L40, #L67) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | yang perlu ditulis baru hanya pemetaan `MicrophoneStatus` → label/warna pada satu badge (≈15 baris); hook statusnya tidak diubah. `mic-setup` sendiri bukan kandidat: ia blok penuh berisi Card, device select, gain slider, dan tombol cek level (#L195-L322). |

---

## Perekaman PTT (MediaRecorder)

### Layar 14 — Rekam PTT jadi blob
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79 (`useAudioRecorder`) |
| Alternatif | adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L289-L346 (ADAPT — tanpa LICENSE, hanya boleh ditulis ulang idenya) |
| Dependency | paket npm `@lobehub/tts` (hook diekspor dari entry `@lobehub/tts/react`, adopt/lobehub-lobe-tts/src/react/index.ts#L7); internal hanya `getRecordMineType` + `secondsToMinutesAndSeconds` (index.ts#L3-L4). Peer `@lobehub/ui ^6.0.0` + `react ^19.0.0` (adopt/lobehub-lobe-tts/package.json#L138-L139) ikut terpasang walau hook ini tidak memakai UI |
| Versi | library, bukan app: tanpa next/tailwind/motion di package.json; react peer ^19.0.0 (adopt/lobehub-lobe-tts/package.json#L139) |
| Lisensi | MIT — adopt/lobehub-lobe-tts/LICENSE#L1, package.json#L13 |
| Catatan integrasi | hook membuka `getUserMedia({ audio: true })` sendiri (#L37), jadi jangan dipakai bersama `useMicrophone` pada sesi PTT yang sama — dua stream mic. MIME dipilih lewat `MediaRecorder.isTypeSupported('audio/webm')` dengan fallback `audio/mp4` (adopt/lobehub-lobe-tts/src/core/utils/getRecordMineType.ts#L6-L21). Saat `dataavailable` track langsung dihentikan (#L47-L53); `stop()` menghentikan recorder + timer (#L62-L67). |

`useAudioRecorder` tidak menangani press-and-hold; ia pasangan `start()`/`stop()` (#L30-L67), jadi
handler `onPointerDown`/`onPointerUp` pada tombol PTT tetap ditulis di app.

### Layar 14 — Pola walkie-talkie utuh (rekam → kirim → putar balasan → rekam lagi)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L299-L341 (onstop: buang chunk saat balasan diputar, restart recorder) dan #L171-L238 (antrean audio balasan) |
| Alternatif | tidak ada PTT utuh di `audiocn-ui`; yang ada hanya komponen terpisah (waveform, meter, player) |
| Dependency | `livekit-client` + `@livekit/components-react` di repo sumber (adopt/PankajKumardev-ai-voice-agent/frontend/package.json#L12, #L17) — tidak diperlukan untuk versi tulis ulang |
| Versi | next 16.0.1 · react 19.2.0 · tailwindcss ^4 · tanpa motion (adopt/PankajKumardev-ai-voice-agent/frontend/package.json#L20-L32) |
| Lisensi | TIDAK ADA file LICENSE di `adopt/PankajKumardev-ai-voice-agent/` (root, `frontend/`, `backend/`). Dilarang menyalin kode |
| Catatan integrasi | hanya idenya yang dipakai: flag `shouldPauseRecordingRef` untuk menahan rekaman selama TTS berbunyi (#L175, #L200-L208) dan restart recorder setelah antrean habis (#L178-L194). Deteksi bicara memakai rata-rata `getByteFrequencyData` dengan ambang 50 dan silence 3000 ms (#L352-L410). Semua bagian itu ditulis ulang di atas `useMicrophone` + `useAudioAnalyser` + `useAudioRecorder`. |

---

## Pemutaran balasan TTS

### Layar 14 — Pemutar balasan TTS
| | |
|---|---|
| Verdict | AS-IS + CLI |
| Sumber | adopt/audiocn-ui/components/ui/audio-player.tsx#L210-L253 (`AudioPlayer`), parts `AudioPlayerPlay` #L346-L376, `AudioPlayerSeek` #L445, `AudioPlayerTime` #L538 |
| Alternatif | adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx#L53-L179 (ADAPT — butuh `@lobehub/ui` v6) |
| Dependency | `@base-ui/react` + registry `@audiocn/core`, `@audiocn/use-audio-player`, `@audiocn/use-frame-source`, `@audiocn/volume-control` (adopt/audiocn-ui/registry.json#L746-L756) |
| Versi | next 16.3.8 · react 19.3.0 · tailwindcss 4.3.3 (adopt/audiocn-ui/package.json#L37-L40, #L67) |
| Lisensi | MIT — adopt/audiocn-ui/license.md#L1 |
| Catatan integrasi | cukup oper URL blob balasan TTS ke prop `src`: effect membandingkan `audio.getAttribute("src") !== src` lalu menyetel ulang (adopt/audiocn-ui/hooks/use-audio-player.ts#L281-L289) dan `status` mengikuti `src` (adopt/audiocn-ui/hooks/use-audio-player.ts#L324). `autoPlay` tersedia di opsi hook (adopt/audiocn-ui/hooks/use-audio-player.ts#L29). Status pemutar `idle/loading/ready/playing/paused/ended/error` bisa dipakai untuk indikator "Speaking" (adopt/audiocn-ui/hooks/use-audio-player.ts#L18-L25). |

### Layar 14 — Pemutar TTS alternatif (lobe)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx#L53-L179 (`AudioPlayer`) |
| Alternatif | `useAudioPlayer` dari paket yang sama (adopt/lobehub-lobe-tts/src/react/hooks/useAudioPlayer.ts) dipakai tanpa komponen UI |
| Dependency | peer `@lobehub/ui ^6.0.0` + `lucide-react` (adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx#L1-L2, package.json#L138) |
| Versi | react peer ^19.0.0; tanpa tailwind/motion (adopt/lobehub-lobe-tts/package.json#L139) |
| Lisensi | MIT — adopt/lobehub-lobe-tts/LICENSE#L1 |
| Catatan integrasi | bukan Tailwind: seluruh gaya dari `Flexbox`/`ActionIcon`/`Slider` `@lobehub/ui` v6 (#L125-L176), jadi membawanya berarti menambah design system kedua di samping shadcn. Turun ke ADAPT karena `@lobehub/ui` harus dipasang dan tema disesuaikan, bukan sekadar ganti props. |

---

## Micro-interaction (layar 14)

Tidak ada satu pun dari komponen audio ini yang mengimpor `motion`/`framer-motion`
(`rg -l 'from "motion|framer-motion'` pada `audiocn-ui/components/ui`, `audiocn-ui/hooks`,
`lobehub-lobe-tts/src`, `Pankaj.../components` → nihil). Semua gerak berasal dari canvas atau CSS util.

### Pulse waveform PTT — scroll riwayat level
| | |
|---|---|
| Trigger | frame `VisualFrame` dari `useAudioAnalyser` saat mic aktif (adopt/audiocn-ui/components/examples/live-waveform-microphone.tsx#L9-L20) |
| Durasi/easing | tanpa CSS transition; posisi per frame dihitung `historyPlayback.read(frame, nowMs)` (adopt/audiocn-ui/components/ui/live-waveform.tsx#L477-L486); prop `mode="scrolling"` dengan default `static` (#L360) |
| Reduced motion | repaint dibatasi 250 ms (`REDUCED_MOTION_INTERVAL_MS`, adopt/audiocn-ui/components/ui/live-waveform.tsx#L23 dan #L500-L502) dan playback history dimatikan saat `reducedMotion` (adopt/audiocn-ui/components/ui/live-waveform.tsx#L477-L489) |
| Haptic | tidak ada |
| Verdict | AS-IS + CLI (adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375) |

### Ballistics level meter (naik/turun + peak hold)
| | |
|---|---|
| Trigger | frame `MeterFrame` (adopt/audiocn-ui/components/ui/level-meter.tsx#L710) |
| Durasi/easing | `createBallistics`/`resolveBallistics` (adopt/audiocn-ui/components/ui/level-meter.tsx#L29-L30), default `"peak"` (adopt/audiocn-ui/components/ui/level-meter.tsx#L674-L675); clip light menahan 1500 ms (adopt/audiocn-ui/lib/audio/zones.ts#L13) |
| Reduced motion | repaint meter dibatasi 250 ms (adopt/audiocn-ui/components/ui/level-meter.tsx#L58) |
| Haptic | tidak ada |
| Verdict | AS-IS + CLI |

### Ring pulse saat tombol PTT ditekan
| | |
|---|---|
| Trigger | `isListening` / `isMuted` pada tombol mic (adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L491-L502) |
| Durasi/easing | `animate-ping` pada titik status (#L500-L502); 5 bar dengan `animationDelay: i * 0.1s` dan `animationDuration: 0.8s` (#L646-L658) — nilai eksplisit di kode |
| Reduced motion | tidak ditangani di repo sumber |
| Haptic | tidak ada |
| Verdict | ADAPT — tanpa LICENSE, ditulis ulang dengan util TW milik target + guard `useReducedMotion` (adopt/audiocn-ui/hooks/use-reduced-motion.ts#L26-L27) |

### Haptic saat PTT ditekan
| | |
|---|---|
| Trigger | `pointerdown` pada tombol PTT (belum ada di kode mana pun) |
| Durasi/easing | pola getar dikelola library; nilai panggilan `haptic("success")`/`haptic("error")` (adopt/audiocn-ui/hooks/use-copy-to-clipboard.ts#L47-L50) |
| Reduced motion | tidak ditangani di repo (haptic bukan gerak visual) |
| Haptic | `useWebHaptics` dari `web-haptics/react` (adopt/audiocn-ui/hooks/use-copy-to-clipboard.ts#L5); dependency `web-haptics ^0.0.6` (adopt/audiocn-ui/package.json#L45) |
| Verdict | ADAPT — tambah satu panggilan `haptic(...)` di handler PTT; `use-copy-to-clipboard` dipakai sebagai pola, bukan sebagai komponen |

---

## Ringkasan verdict

| Kebutuhan | Verdict | Sumber utama |
|---|---|---|
| Waveform live PTT | AS-IS + CLI | adopt/audiocn-ui/components/ui/live-waveform.tsx#L358-L375 |
| Level meter dB | AS-IS + CLI | adopt/audiocn-ui/components/ui/level-meter.tsx#L710 |
| Readout dB numerik | AS-IS + CLI | adopt/audiocn-ui/components/ui/db-readout.tsx#L96 |
| Sumber sinyal mic → frame | AS-IS + CLI | adopt/audiocn-ui/hooks/use-microphone.ts#L96-L103, adopt/audiocn-ui/hooks/use-audio-analyser.ts#L252 |
| Status mic (enum) | AS-IS + CLI | adopt/audiocn-ui/hooks/use-microphone.ts#L5-L11 |
| Badge status mic | ADAPT | pola adopt/audiocn-ui/components/blocks/mic-setup/mic-setup.tsx#L306-L318 |
| Rekam PTT (MediaRecorder) | AS-IS (npm `@lobehub/tts`) | adopt/lobehub-lobe-tts/src/react/useAudioRecorder/index.ts#L6-L79 |
| Pola walkie-talkie utuh | ADAPT (tulis ulang, tanpa lisensi) | adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L299-L341 |
| Pemutar balasan TTS | AS-IS + CLI | adopt/audiocn-ui/components/ui/audio-player.tsx#L210-L253 |
| Pemutar TTS alternatif | ADAPT | adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx#L53-L179 |
| Pulse waveform (micro) | AS-IS + CLI | adopt/audiocn-ui/components/ui/live-waveform.tsx#L477-L502 |
| Ballistics meter (micro) | AS-IS + CLI | adopt/audiocn-ui/components/ui/level-meter.tsx#L674-L675 |
| Ring pulse PTT (micro) | ADAPT | adopt/PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx#L491-L502 |
| Haptic PTT (micro) | ADAPT | adopt/audiocn-ui/hooks/use-copy-to-clipboard.ts#L47-L50 |

Hitung: 8 AS-IS + CLI, 1 AS-IS npm, 5 ADAPT, 0 SEARCH_ONLINE.

## SEARCH_ONLINE

Tidak ada. Tiga query yang dijalankan ke seluruh `adopt/` sebelum menyimpulkan:

1. `rg -il 'push-to-talk|pushtotalk|walkie|hold-to-talk|hold to record' .` → ada
   `google-xrblocks/demos/netblocks/src/voice.ts#L9` (PTT WebXR/WebRTC, bukan UI layar 14) dan
   `google-xrblocks/demos/agent_hands/main.js#L119`. Jadi klaim "tidak ada PTT di adopt" batal;
   yang dipakai adalah pola Pankaj + komponen audiocn.
2. `rg -il 'voice activity|\bvad\b' --glob '!**/*.md' .` → hanya demo `google-xrblocks` dan
   komponen audiocn non-VAD; tidak ada komponen VAD siap pakai.
3. `rg -il 'MediaRecorder' .` → `lobehub-lobe-tts/src/react/useAudioRecorder/index.ts`,
   `PankajKumardev-ai-voice-agent/frontend/components/VoiceChat.tsx`,
   `smarts-uz-js-next-pwa-serwist/.../AudioCaptureExample.tsx`; semuanya sudah dinilai di atas.

## Catatan versi & lisensi (dibaca dari file, bukan asumsi)

| Repo | next | react | tailwind | motion | Lisensi |
|---|---|---|---|---|---|
| audiocn-ui | 16.3.8 (package.json#L37) | 19.3.0 (#L40) | 4.3.3 (#L67) | 13.4.6 (#L36) | MIT (license.md#L1) |
| lobehub-lobe-tts | — (library) | peer ^19.0.0 (package.json#L139) | — | — | MIT (LICENSE#L1) |
| PankajKumardev-ai-voice-agent | 16.0.1 (package.json#L20) | 19.2.0 (#L21) | ^4 (#L32) | — | TIDAK ADA file LICENSE |

Dua hal yang harus diingat saat integrasi: `useEffectEvent` dipakai beberapa hook audiocn
(`use-frame-source.ts#L3`, `use-level.ts#L3`, `level-meter.tsx#L10`, `use-audio-player.ts#L6`)
sehingga React target minimal 19.2; dan semua komponen audio audiocn berstatus `"use client"`,
jadi pemasangan hanya boleh di Client Component Next 16.
