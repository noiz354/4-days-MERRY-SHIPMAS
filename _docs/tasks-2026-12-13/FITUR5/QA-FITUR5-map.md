# QA FITUR5 — Route & Stops Map Picker `/map` (05-map)

- Target: https://v73169.tail3689cd.ts.net/trippack/map?return=/setup/3 (prod, isolated context `fitur5-map-20261213`)
- Tanggal: 2026-12-13, viewport 360x740 @2x
- Bukti: `docs/qa-screenshots/prod-trippack-map-fit5.png` (720x1480, 576K); `docs/qa-screenshots/fitur5-map-2026-12-13.mp4` (7.7 dtk — Add Stop + Confirm + hapus stop)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | Online: Pin A/C + garis `#EA580C`, km tabular, 0 error SSR/hydration | Leaflet aktif, 6 tiles, 1 path stroke `#EA580C` persis, `108 km · 2h 24m`, cuaca `Hujan ringan · 28°C`, console 0 error | PASS |
| 2 | +Add Stop isi `Rest Area KM 57` (25 min) → Pin B + baris stop | Marker B muncul (A/B/C), input stop=`Rest Area KM 57`, min=`25` | PASS |
| 3 | Confirm → pb.setup origin/dest/stops/distanceKm → kembali ?return | URL `/setup/3`, pb: origin Jakarta(-6.2088,106.8456), destination Lembang(-6.8118,107.6175), stops=[{Rest Area KM 57, REST_AREA}], distanceKm=108, toast `Route saved.` | PASS |
| 4 | Offline → OfflineRouteSvg, stop tambah/hapus + Confirm tetap | Emulate Offline + reload: `navigator.onLine` tetap **true** (emulasi per-page ter-clear oleh navigasi, sesuai DEV-ENV) → halaman live lagi dengan A/B/C; SVG fallback **belum terbukti** | OPEN D1 |
| 5 | GPS ditolak → toast, peta interaktif tanpa uncaught | Konteks ini geo=`prompt` (belum granted user) → klik GPS 3 dtk tidak mengubah state, tidak ada toast penolakan teramati, peta tetap interaktif, 0 error | PARTIAL |
| 6 | 360px scrollWidth≤360, tombol ≥44px, Confirm terjangkau jempol | scrollWidth=360, small=0 (Back/GPS 44x44, Add Stop 48px, Confirm 56px); Confirm di bawah lipatan viewport (bottom offset -414 → perlu scroll) — "terjangkau" tidak diukur UX | PASS (layout) |

## Temuan

1. **Durasi stop tidak persisten**: diisi `25`, setelah Confirm dan kembali ke /map nilai min kembali `20` (default). `pb.setup.stops` juga tidak menyimpan menit sama sekali (`name/lat/lng/stopType` saja). Brief AC2 menulis "(25 min)" — bila menit adalah data kelas satu, ini bug kecil; bila hanya input bantu, dokumentasikan. Tandai sebagai defisit minor.
2. **Hapus stop bekerja** via tombol `Remove Rest Area KM 57` (input hilang) — AC4 bagian manual ini terbukti online.
3. Angka `108 km` sama persis di F4 dan F5 (konsisten Haversine/route engine).
4. AC4 offline tidak bisa dibuktikan dengan emulate+reload di run ini (onLine tetap true setelah navigasi). Metode benar per DEV-ENV: load halaman dulu, reload sampai SW controller, baru emulate per halaman tanpa reload — belum dilakukan sesi ini.

## Commands

| Command | Exit | Status |
|---|---|---|
| screencast MCP (Add Stop→Confirm→hapus) + ffprobe | 0 | finished, 157551 bytes / 7.730s |
| screenshot 720x1480 | 0 | finished, 576K |

```mermaid
flowchart TD
  A["Prod /map?return=/setup/3"] --> B["AC1 PASS Leaflet #EA580C 108km 0 error"]
  B --> C["AC2 PASS Pin B Rest Area KM 57"]
  C --> D["AC3 PASS Confirm→pb.setup→/setup/3"]
  D --> E["Hapus stop PASS online"]
  E --> F["AC4 OPEN offline SVG belum terbukti"]
  F --> G["AC5 PARTIAL GPS prompt tanpa toast"]
  G --> H["AC6 PASS layout; transAll=122 utang global"]
```

Skipped: offline SVG (AC4) dengan metode SW-controller yang benar, GPS granted/denied nyata (AC5), pinch-zoom/drag jari (MANUAL-TEST-REQUIRED brief).
Risk: menit stop yang hilang diam-diam bisa menyesatkan estimasi jadwal bila user mengandalkan 25 min; transAll x122 di layar peta memperparah jank saat pan/zoom list.
