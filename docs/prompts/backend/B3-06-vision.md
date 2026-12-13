# B3-06 — Vision Sweep HITL (`POST /trips/:id/vision`)

Bergantung pada: **B3-01** (runner), **B2-01** (`getVisionModel`), **B1** (items/memories untuk konteks, `assertAdult`, batas 2 MB). Fase: B3.

## Mengapa task ini

Satu-satunya slice yang gerbang kebenarannya kode murni: `>=0.80 → WARNING_FOUND`,
`0.50–0.80 → NEEDS_CONFIRMATION`, `<0.50` dibuang, `box_2d` di-clamp `0..1000` — jangan pernah
percaya label LLM (audit: "HITL tetap kode kita"). Klien sudah dibangun mengitari ini
(`useVisionCapture` kompres ≤1024px JPEG, `DetectionBoxes` render skala 0–1000).

## Berkas

Buat: `lib/server/agent/vision.ts`, `app/api/trips/[tripId]/vision/route.ts`.
Tool pendamping `analyze_room_or_car_photo` lahir **di sini** (bukan B3-02).

## Kontrak

`POST /api/trips/:tripId/vision | Bearer+ADULT | {context:"VEHICLE_OFFLOAD"|"ROOM_CHECKOUT", imageBase64?, sample?}
 | 200 {scanId, status:"WARNING"|"NEEDS_CONFIRMATION"|"CLEAN", detections:[{label,owner,confidence,area,box_2d:[ymin,xmin,ymax,xmax],action,matchedItemId}]}
 | 400 VALIDATION, 403 ROLE_LOCKED, 413 PAYLOAD_TOO_LARGE` (`docs/MOCK-API.md:60`).
Semantik `sample` didefinisikan server-side: `sample:true` → pasangan deteksi deterministik gaya mock
(0.86 WARNING + 0.62 NEEDS_CONFIRMATION) melalui pipeline HITL/clamp yang sama; UI selalu mengirim
`imageBase64` canvas nyata + `sample:true` — jangan teruskan itu ke VLM.
Filtering `<0.50` terjadi **sebelum** hitung status. `matchedItemId` dari item trip yang belum dikemas
(resolusi konteks, bukan tebak LLM).

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/trip/vision`:
(i) **Sample** — boxes tampil di koordinat mock, banner WARNING, overlay HITL hanya pada deteksi 0.62;
`detections.every(d => d.box_2d.every(v => v>=0 && v<=1000))` benar lewat Console.
(ii) **Foto asli** (`sample:false`) → Network `200 {scanId, status, detections}`, tidak ada deteksi `<0.50`,
semua `box_2d` dalam `0..1000`.
(iii) Body berlebih → `413` toast, tanpa auto-retry. Pintu demo: `/trip/vision?context=VEHICLE_OFFLOAD&sample=1`.

Test unit wajib: `0.86→WARNING_FOUND`, `0.62→NEEDS_CONFIRMATION`, `0.49→terbuang`, `box_2d` di luar rentang ter-clamp.

## Risiko

- Konvensi `box_2d` antar provider berbeda (kadang `x1,y1,x2,y2`, kadang float 0–1) — clamp saja tidak
  memperbaiki urutan sumbu; validasi terhadap boxes foto sample yang diketahui di test slice ini.
- `sample:true` bukan bukti VLM bekerja — bukti foto asli terpisah dan wajib.
