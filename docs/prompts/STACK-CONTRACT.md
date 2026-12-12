# STACK CONTRACT — Family Travel Co-Pilot

Kontrak bersama untuk semua brief **Screen** di `docs/prompts/pages/`. Brief yang bertentangan
dengan file ini atau dengan `GLOSSARY.md` dan `docs/adr/` harus diperbaiki, bukan kontraknya.

Rujukan keputusan arsitektur:
- [GLOSSARY.md](../../GLOSSARY.md) — kosakata domain kanonik (`Trip`, `Member`, `Phase`, `Screen`, `Overlay`, `Transition Card`, `Focus Card`, `Zone`, `Offload Policy`, `Golden Path`, `Stop`, `Vision Sweep`, `Flashback`, `Alert Level`, `Thumb Deck`, `Power Feature`).
- [ADR-0001](../adr/0001-unrestricted-adopt-reuse.md) — pemakaian ulang seluruh `adopt/*` tanpa blokir lisensi.
- [ADR-0002](../adr/0002-power-features-default-on-with-settings-toggles.md) — seluruh **Power Feature** bawaannya `ON` dan dapat dimatikan di `/settings`.
- [ADR-0003](../adr/0003-defer-ui-primitives-to-implementing-agent.md) — pilihan primitif UI dasar diserahkan ke coding agent pelaksana.

## 1. Baseline

| Lapisan | Versi | Catatan |
|---|---|---|
| Next.js | 16.x (App Router, `output: "standalone"`) | baseline dari `docs/adopt-audit/SUMMARY.md` §1 |
| React | 19.3.x | |
| Tailwind | 4.x (CSS-first, tanpa `tailwind.config.ts`) | token ditulis di `app/globals.css` |
| TypeScript | 5.x | |
| Node | 22+ (runtime lokal 24.x) | |
| `ai` | 7.x + `@ai-sdk/provider` 4.x | pakai `telemetry:`, `stopWhen`, `toUIMessageStreamResponse` |

Belum ada `app/` dan `globals.css` hari ini. Brief `01-entry.md` membuat kerangka awal aplikasi yang dipakai semua brief **Screen** berikutnya.

## 2. Aturan adopsi `adopt/*` & primitif UI

1. **Jangan *reinvent the wheel*:** gunakan maksimal komponen UI/UX spesialisasi dan teknologi nyata yang sudah ada di `adopt/*`. Salin/adaptasi ke `components/` atau `lib/`, jangan impor langsung dari folder `adopt/`.
2. **Lisensi diabaikan (ADR-0001):** seluruh 59 repo di `adopt/*` boleh disalin atau diadaptasi tanpa blokir lisensi — termasuk `PankajKumardev-ai-voice-agent`, `David-Pjs-Aide`, `darknecrocities-GeminiHackathon-Crowdsense-`, `vercel-ai-sdk-rag-starter`, `smarts-uz-js-next-pwa-serwist`, dan `binwiederhier-ntfy`.
3. **Primitif UI bebas dipilih coding agent (ADR-0003):** kontrak dan brief **Screen** **tidak** mengunci library primitif dasar (`Radix UI`, `@base-ui/react`, `react-aria-components`), major versi `motion`, maupun file sumber spesifik untuk `Button`, `Input`, `Card`, `Select`, `Switch`, `ToggleGroup`, `Dialog`, atau `Drawer`. Coding agent pelaksana memilih primitif paling cocok dari `adopt/*` (katalog lengkap ada di `docs/ui-component-map/INDEX.md` & `VERIFIED.md`).
4. **Komponen spesialisasi & teknologi `adopt/*` tetap dipetakan per Screen:** audio/waveform (`audiocn-ui`), recorder/TTS (`lobehub-lobe-tts`), ikon 3D (`lobehub-fluent-emoji`), toast (`emilkowalski-sonner`), swipe deck (`shadcnblocks-kibo/packages/deck`), grafik & animasi (`codse-animata`, `keenthemes-reui`, `shadcnblocks-kibo`), PWA/offline/BLE (`smarts-uz-js-next-pwa-serwist`, `bentwnghk-speakAI`), wake lock (`jorisre-react-screen-wake-lock`), Web Push/ntfy (`david-randoll-push-notification-nextjs`, `web-push-libs-web-push`, `binwiederhier-ntfy`), YOLO on-device (`nomi30701-yolo-*`, `Hyuto-yolov8-*`, `Crowdsense`), WebAR 3D (`pmndrs-xr`, `google-xrblocks`, `cynthiachiu-3D-WebXR-Furniture`), Whisper lokal (`huggingface-transformers.js-examples`), dan WebGL2 shader (`scrolltide-shaders-skill`).
5. **Peta rute (`#36`, tidak ada di `adopt/*`):** default anjuran adalah `leaflet` + OSM/Carto Positron (0 API key, polyline `#EA580C`, pin dapat digeser di `/map`, `auto-fitBounds`, fallback SVG statis saat offline). `@mapcn` (MapLibre) adalah alternatif sah bila coding agent memilihnya dengan kontrak perilaku yang sama.

## 3. Token visual (dari `docs/DESIGN-SYSTEM.md` §3–§4)

Apa pun primitif UI yang dipilih coding agent, warna permukaan, teks, border, dan status wajib memakai 12 token ini di `app/globals.css` (boleh memetakan alias token shadcn/vendor ke 12 token ini agar komponen `adopt/*` langsung selaras):

| Token | Hex |
|---|---|
| `--bg-canvas` | `#F7F6F2` |
| `--surface-card` | `#FFFFFF` (border `#948F86`/40, bayangan `#D4CFC5`) |
| `--border-input` | `#8C867B` |
| `--hud-pill` | `#232325` |
| `--accent-voice` | `#C2410C` |
| `--accent-voice-soft` | `#FFF3EB` (teks `#9A3412`) |
| `--action-done` | `#157F54` |
| `--action-later` | `#E6E5E0` (teks `#2D2D30`) |
| `--action-camera` | `#2C2C2E` |
| `--alert-missing` | `#DC2626` |
| `--warn-hitl` | `#B45309` |
| `--info-weather` | `#0369A1` |

Tipografi `Outfit`: 32/24/20/16/15/13/12 px, minimum 12 px; `tabular-nums` untuk timer,
counter, skor, kode OTP. Radius: **Focus Card** 28 px, tombol 16 px, pill `full`. Target
sentuh minimum 44×44 px; **Thumb Deck** 58–74 px. Transisi tombol taktil:
`transition-[transform,box-shadow] duration-75 ease-out` (hindari `transition-all`).
Animasi wajib patuh `prefers-reduced-motion`.

## 4. Power Features (ADR-0002)

Seluruh 6 **Power Feature** berikut **aktif bawaan (`true`)**, disimpan di `localStorage` kunci `pb.powerFeatures` (dikelola lewat `lib/power-features.ts`), **lazy-loaded per Screen / gesture pertama** via `dynamic(..., { ssr: false })`, dan masing-masing punya sakelar `ON / OFF` di `/settings`:

| Key | Power Feature | Sumber `adopt/*` | Screen utama | Fallback bila `OFF` / tak didukung |
|---|---|---|---|---|
| `onDeviceYolo` | Deteksi objek on-device YOLO ONNX/TFJS | `nomi30701-yolo-object-detection-onnxruntime-web`, `Hyuto-yolov8-seg-onnxruntime-web`, `Crowdsense` | `/trip/vision` | Langsung kirim foto ke `/api/vision` (Gemini/mock) |
| `webar3d` | Overlay WebAR 3D & pin memori spasial | `pmndrs-xr`, `google-xrblocks`, `cynthiachiu-3D-WebXR-Furniture` | `/trip/vision` | Overlay Canvas 2D bounding box |
| `webPush` | Web Push VAPID + ntfy bridge + App Badge | `david-randoll-push-notification-nextjs`, `web-push-libs-web-push`, `binwiederhier-ntfy`, `smarts-uz` | `/settings`, `/connect`, `/trip` | In-App **Overlay** & Toast + Telegram |
| `webBluetooth` | Web Bluetooth BLE pairing & info perangkat | `smarts-uz-js-next-pwa-serwist` (`web-bluetooth`) | `/settings`, `/connect` | Pairing Telegram/Mi Band atau In-App alert |
| `localWhisper` | Transkripsi suara lokal di browser (Transformers.js) | `huggingface-transformers.js-examples` (`realtime-whisper-webgpu`) | `/setup/1–4`, `/plan`, `/trip` | Kirim audio blob ke `POST /api/voice` atau quick-tap offline |
| `shaderAmbience` | Latar WebGL2 shader loop tertutup | `scrolltide-shaders-skill` | `/`, `/trip` (**Overlay** alarm) | Latar matte `--bg-canvas` / gradasi CSS statis |

## 5. Sumber data: adapter `lib/api.ts` (`mock | live`)

Semua komunikasi jaringan wajib melewati satu modul `lib/api.ts` yang membaca:
- `NEXT_PUBLIC_API_MODE` (`mock` default | `live`)
- `NEXT_PUBLIC_API_BASE` (default `http://localhost:4001` saat `mock`, atau origin aplikasi `/api` saat `live`)

Kontrak endpoint & event SSE: `docs/MOCK-API.md` (implementasi mock di `mock/server.mjs`, backend nyata dibangun dari `docs/prompts/adopt-to-copilot-prompts.md`). Tidak ada komponen **Screen** yang boleh memanggil `fetch` ke URL keras atau tahu apakah di balik `lib/api.ts` adalah mock atau backend nyata.

Autentikasi: `Authorization: Bearer <token>`. Error selalu `{ "error": { "code": "...", "message": "..." } }`.

## 6. Peta brief Screen (`docs/prompts/pages/`)

Urutan file = urutan build sesuai `docs/FLOW.md` §1 (15 **Screen** dalam 17 brief):

| File | Route | Fokus utama |
|---|---|---|
| `01-entry.md` | `/` | 3 jalur masuk, toggle EN/ID, **Overlay** gate resume, kerangka app + shader ambience |
| `02-setup-1.md` | `/setup/1` | Identitas & nama keluarga, `StepShell`, PTT "Isi via Suara" via `lib/api.ts` |
| `03-setup-2.md` | `/setup/2` | Roster keluarga & kebutuhan khusus anak/balita |
| `04-setup-3.md` | `/setup/3` | Asal–tujuan, jadwal berangkat/check-out, kendaraan, pintasan `/map` |
| `05-map.md` | `/map` | Route & **Stop** Map Picker (Pin A/B/C draggable, jarak/durasi, cuaca) |
| `06-setup-4.md` | `/setup/4` | Snack kabin, cuaca live, **Flashback** vs Cold-Start, `POST /api/trips` |
| `07-connect.md` | `/connect` | Kode 6 digit, salin/bagikan, koneksi Mi Band/Telegram/BLE/Push |
| `08-join.md` | `/join` | Input kode 6 digit OTP + kartu "Siapa kamu?" → `/trip` atau `/kid` |
| `09-plan.md` | `/plan` | **Phase** `DRAFT` planner: 80% instan, Core-6 gate, chunked tabs, Voice Brain-Dump |
| `10a-trip-core.md` | `/trip` | Screen inti 6 **Phase** aktif, **Focus Card** swipe, **Thumb Deck**, **Transition Card**, HUD **Stop**, Offline Queue, Wake Lock |
| `10b-trip-voice-ptt.md` | `/trip` (**Overlay**) | Walkie-Talkie Voice PTT: `audiocn-ui`, `lobe-tts`, Whisper lokal, TTS bilingual |
| `10c-trip-alerts-demo.md` | `/trip` (**Overlays**) | **Alert Level** 1/2/3 ADHD Wake-Up Alarm (Web Audio + takeover) & Demo Controls Drawer |
| `11-trip-vision.md` | `/trip/vision` | **Vision Sweep** mobil/kamar: kamera, Dropzone, Gemini Vision, YOLO on-device, WebAR 3D, HITL |
| `12-family.md` | `/family` | Bento Overview progres keluarga, Role Switcher, grafik `animata` & tile `reui` |
| `13-settings.md` | `/settings` | Hardware Sync, PWA Install/iOS, Push/Brave/ntfy, BLE, Wake Lock, Network/Queue, 6 **Power Feature** toggles |
| `14-kid.md` | `/kid` | Misi Anak (khusus `KID`/`TODDLER`, tanpa kontrol **Phase** dan tanpa kamera) |
| `15-debrief.md` | `/debrief` | Garmin **Trip** Debrief: Peta Rute, Metrik, Diselamatkan Co-Pilot, Readiness Score, Timeline, Pembelajaran AI + Tab Analitik Lengkap |

## 7. Struktur file target

```
app/<route>/page.tsx          satu Screen per folder, sesuai docs/FLOW.md §1
app/layout.tsx, globals.css   kerangka global, token §3, Toaster, OfflineBanner, WakeLock, SW
components/ui/                primitif UI pilihan coding agent
components/<domain>/          komposisi & modul adopt/* per Screen / Overlay
lib/api.ts                    satu-satunya pintu mock/live
lib/types.ts                  tipe entitas (Trip, Member, Item, Stop, Memory, Alert)
lib/power-features.ts         state & hook 6 Power Feature (default ON, pb.powerFeatures)
lib/offline-queue.ts          cache localStorage + antrean aksi offline & auto-sync
lib/i18n.ts                   kamus & state bahasa EN/ID (pb.lang)
mock/server.mjs               mock server kontrak (port 4001)
```

## 8. Guardrail Mutu & Degradasi (DoD per brief)

1. `npx tsc --noEmit` bersih dan `npm run dev` menampilkan **Screen** tanpa error console.
2. Kelima state berjalan: ideal, loading, error, offline, dan empty.
3. Aksesibilitas WCAG 2.2 AA: semua kontrol ≥ 44×44 px, fokus keyboard terlihat (`ring 2px`), kontras teks ≥ 4.5:1, patuh `prefers-reduced-motion`, tanpa scroll horizontal di viewport `360×740`.
4. Semua `fetch` dan SSE melalui `lib/api.ts` (berfungsi di mode `mock` maupun `live`).
5. Setiap **Power Feature** dimuat *lazy* per **Screen**/gesture dan terdegradasi mulus tanpa crash bila izin/hardware/jaringan tidak tersedia atau toggle-nya dimatikan di `/settings`.
6. Setiap Acceptance Criteria di brief lulus dengan aksi yang dapat diulang, dan memakai istilah kanonik `GLOSSARY.md`.
