# MOCK API — Family Travel Co-Pilot

Mock server kontrak untuk seluruh aplikasi. Ada di `mock/server.mjs`, **nol dependency**
(`node:http` + `node:crypto`), state in-memory: restart = data kembali ke seed.

```bash
node mock/server.mjs              # http://localhost:4001
PORT=4100 node mock/server.mjs    # port lain
```

Node 24 sudah cukup. Tidak ada `npm install`. Semua `fetch` aplikasi wajib lewat
`lib/api.ts`; tidak ada URL API di komponen.

## Konvensi

- Body dan respons JSON (UTF-8). Body maksimum **2 MB** (cukup untuk `imageBase64`).
- Autentikasi: `Authorization: Bearer <token>`. Token didapat dari `POST /api/trips`,
  `POST /api/trips/join`, atau `GET /api/demo/trip`.
- Error selalu `{"error":{"code":"...","message":"..."}}` dengan status HTTP yang sesuai.
- CORS: `Access-Control-Allow-Origin: *`, preflight `OPTIONS` dijawab `204`.
- Waktu ISO-8601 UTC. `phase` selalu salah satu dari 8 nilai di urutan:
  `DRAFT → PRE_DEPARTURE → TRANSIT → ARRIVAL_OFFLOADING → STAY → PRE_CHECKOUT → FINAL_SWEEP → COMPLETED`.
- **`Place`** = `{id, name, lat, lng}`. Dipakai `trip.origin`, `trip.destination`,
  `stop.place`, `debrief.route.origin/destination/stops`, dan cuaca. Saat membuat trip,
  klien boleh mengirim `Place` utuh atau `{name}` saja; server melengkapi `id` dan
  koordinat deterministik.
- Kode trip = 6 digit string, boleh berawalan `0` (`"004821"`), selalu disimpan sebagai string.

## Endpoint

| Method | Path | Auth | Body | Sukses | Error yang mungkin |
|---|---|---|---|---|---|
| GET | `/api/health` | — | — | `200 {ok, ts}` | — |
| GET | `/api/demo/trip` | — | — | `200 {tripId, token, member}` (Ayah) | — |
| GET | `/api/session` | Bearer opsional | — | `200 {tripId, member, phase}`; `204` tanpa sesi/token mati | — |
| GET | `/api/trips/:tripId` | Bearer | — | `200 {trip, me:{id,displayName,role,ageGroup}, members:[{...,joined}], items, stops, progress}` | `401`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND` |
| PATCH | `/api/trips/:tripId/connect` | Bearer + ADULT | `{telegram?:boolean, miband?:boolean}` | `200 {telegram, miband}` | `401`, `403` (`FORBIDDEN`/`ROLE_LOCKED`), `404` |
| GET | `/api/trips/:tripId/memories?q=` | Bearer | — | `200 {memories:[{id,content,scope,similarity,createdAt}]}` | `401`, `403`, `404 TRIP_NOT_FOUND` |
| GET | `/api/trips/:tripId/debrief` | Bearer | — | `200 {distanceKm,durationMin,stopsCount,readinessScore,savedItems,learnings,route,phases}` | `401`, `403`, `404 TRIP_NOT_FOUND` |
| GET | `/api/families/:familyKey/flashback?destination=` | Bearer | — | `200 {matched,similarity,tripId,story}` | `401` |
| GET | `/api/flashback?familyName=&destination=` | — | — | `200 {matched,similarity,tripId,story}` (dipakai `/setup/4`, sebelum trip ada) | `400 VALIDATION` |
| GET | `/api/weather?origin=&destination=` | — | — | `200 {origin:{...Place,tempC,condition}, destination:{...Place,tempC,condition}, summary, fetchedAt}` | — |
| POST | `/api/trips` | — | `{familyName, member:{displayName,role,ageGroup,roleTag?}, members?:[{displayName,role,ageGroup,specialNeeds?}], snacks?:["susu"\|"buah"\|"snack_gurih"], telegram?:boolean, origin:Place\|{name}, destination:Place\|{name}, departureAt, checkoutAt, vehicleType}` | `201 {tripId, code, token, member, members, items}` | `400 VALIDATION`, `400 TOO_MANY_MEMBERS` |
| GET | `/api/trips/by-code/:code` | — | — | `200 {tripId, code, phase, origin, destination, members:[{id,displayName,role,ageGroup}]}` | `404 CODE_NOT_FOUND` |
| POST | `/api/trips/join` | — | `{code, memberId}` | `200 {tripId, token, member, phase}` | `400 VALIDATION`, `404 CODE_NOT_FOUND`, `404 MEMBER_NOT_FOUND` |
| PATCH | `/api/trips/:tripId/phase` | Bearer + ADULT | `{to}` | `200 {phase}` | `401`, `403 ROLE_LOCKED`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND`, `409 INVALID_TRANSITION` |
| POST | `/api/trips/:tripId/actions` | Bearer | `{itemId, action:"DONE"\|"LATER", clientActionId}` | `200 {item, deduped}` | `400 VALIDATION`, `401`, `403`, `404 ITEM_NOT_FOUND` |
| POST | `/api/trips/:tripId/items` | Bearer + ADULT | `{name, assignedTo, category, storageZone, offloadPolicy, isPerishable?, priority?, iconKey?, locationNote?, quantity?, isCoreMustHave?, fromPastTrip?}` | `201 {item}` | `400 VALIDATION`, `401`, `403 ROLE_LOCKED`, `404 TRIP_NOT_FOUND` |
| PATCH | `/api/trips/:tripId/items/:itemId` | Bearer + ADULT | `{name?, quantity?, assignedTo?, storageZone?, offloadPolicy?, priority?}` | `200 {item}` | `400 VALIDATION`, `403 ROLE_LOCKED`, `404 ITEM_NOT_FOUND` |
| DELETE | `/api/trips/:tripId/items/:itemId` | Bearer + ADULT | — | `204` | `403 ROLE_LOCKED`, `404 ITEM_NOT_FOUND` |
| POST | `/api/voice` | — | `{text?, audioBase64?, lang?:"id"\|"en"}` | `200 {transcript, draft, reply, lang}` (pre-trip wizard auto-fill) | `400 VALIDATION` |
| POST | `/api/trips/:tripId/voice` | Bearer | `{text?, audioBase64?, lang?:"id"\|"en"}` | `200 {transcript, reply, actions:[{type,itemId?\|memoryId?}], lang}` | `400 VALIDATION` |
| POST | `/api/trips/:tripId/stops` | Bearer + ADULT | `{name, place?, stopType?, lat?, lng?, plannedDurationMin?, status?}` | `201 {stop}` | `400 VALIDATION`, `403 ROLE_LOCKED`, `404 TRIP_NOT_FOUND` |
| PATCH | `/api/trips/:tripId/stops/:stopId` | Bearer + ADULT | `{status?, plannedDurationMin?}` | `200 {stop}` | `403 ROLE_LOCKED`, `404 STOP_NOT_FOUND` |
| POST | `/api/push/subscribe` | Bearer opsional | `{endpoint, keys?}` | `201 {subscribed:true, id}` | `400 VALIDATION` |
| POST | `/api/trips/:tripId/alerts/trigger` | Bearer + ADULT | `{level:1\|2\|3, title?, message?, itemId?, alertKey?}` | `201 {alert}` (emit SSE `alert.triggered`) | `400 VALIDATION`, `403 ROLE_LOCKED`, `404 TRIP_NOT_FOUND` |
| POST | `/api/trips/:tripId/plan/generate` | Bearer + ADULT | — | `201 {items}` (10 item, 6 `isCoreMustHave`, 1 `fromPastTrip`) | `403 ROLE_LOCKED`, `409 NOT_DRAFT`, `409 ALREADY_GENERATED` |
| POST | `/api/trips/:tripId/plan/brain-dump` | Bearer + ADULT | `{text}` | `201 {items}` (1–4 item hasil ekstraksi kata kunci) | `400 VALIDATION`, `403 ROLE_LOCKED` |
| POST | `/api/trips/:tripId/memories` | Bearer | `{content, scope:"TRIP_ACTIVE"\|"FAMILY_EPISODE", tags?}` | `201 {memory}` | `400 VALIDATION`, `401`, `403`, `404 TRIP_NOT_FOUND` |
| POST | `/api/trips/:tripId/vision` | Bearer + ADULT | `{context:"VEHICLE_OFFLOAD"\|"ROOM_CHECKOUT", imageBase64?}` | `200 {scanId,status,detections:[{label,owner,confidence,area,box_2d,action,matchedItemId}]}` | `400 VALIDATION`, `403 ROLE_LOCKED`, `413 PAYLOAD_TOO_LARGE` |
| GET | `/api/trips/:tripId/events` | Bearer atau `?token=` | — | `200 text/event-stream` | `401`, `403`, `404 TRIP_NOT_FOUND` |

Status umum yang tidak diulang di tabel: `413 PAYLOAD_TOO_LARGE` (body > 2 MB),
`404 NOT_FOUND` (path tidak ada), `405 METHOD_NOT_ALLOWED` (path ada, method salah).

## Contoh request + respons

Semua di bawah adalah respons nyata dari server ini (curl ke `localhost:4001`).

### Health

```bash
curl -s localhost:4001/api/health
```

```json
{"ok":true,"ts":"2026-12-12T04:03:54.547Z"}
```

### Demo trip (Jury Demo Mode, tanpa login)

```bash
curl -s localhost:4001/api/demo/trip
```

```json
{"tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","token":"Qa0Ngvb6Bf3c5Ojl7d0K5zc8B0aZ73z1","member":{"id":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Ayah","role":"ayah","ageGroup":"ADULT","roleTag":"DRIVER"}}
```

Simpan `token` untuk request berikut. Demo trip sudah ada di fase `ARRIVAL_OFFLOADING`.
Server juga menerima token literal `demo-ayah-token` untuk trip yang sama (berguna saat
seed ulang / hardcode sementara).

### Session

```bash
curl -s -H "Authorization: Bearer $TOKEN" localhost:4001/api/session
```

```json
{"tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","member":{"id":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Ayah","role":"ayah","ageGroup":"ADULT","roleTag":"DRIVER"},"phase":"ARRIVAL_OFFLOADING"}
```

### Trip lengkap

```bash
curl -s -H "Authorization: Bearer $TOKEN" localhost:4001/api/trips/$TRIP
```

`trip` berisi: `id, familyKey, familyName, code, origin, destination, departureAt,
checkoutAt, vehicleType, phase, distanceKm, createdAt` (+ `completedAt` untuk trip lampau).
`item` berisi: `id, tripId, name, assignedTo, category, storageZone, offloadPolicy,
isPerishable, priority, iconKey, quantity, status, locationNote, remindCount, updatedAt`.
`stop` berisi: `id, tripId, name, stopType, lat, lng, plannedDurationMin, startedAt,
completedAt, status`. `progress` = `{done,total,percent}` (done = item `PACKED`).

Potongan respons seed:

```json
{"trip":{"id":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","familyKey":"demo-family","familyName":"Keluarga Pratama","code":"482910","origin":{"id":"plc_jakarta","name":"Jakarta","lat":-6.2088,"lng":106.8456},"destination":{"id":"plc_lembang","name":"Lembang","lat":-6.8118,"lng":107.6175},"departureAt":"2026-12-12T06:00:00.000Z","checkoutAt":"2026-12-13T04:00:00.000Z","vehicleType":"MPV","phase":"ARRIVAL_OFFLOADING","distanceKm":154,"createdAt":"2026-12-12T07:00:00.000Z"},"members":[{"id":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Ayah","role":"ayah","ageGroup":"ADULT","roleTag":"DRIVER"},{"id":"mem_cade2328-84b8-4e9d-aa80-797353e6b951","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Ibu","role":"ibu","ageGroup":"ADULT","roleTag":"COPILOT"},{"id":"mem_e7d9b001-756e-4589-abaf-7d242662e7aa","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Anak","role":"anak","ageGroup":"KID","roleTag":"PASSENGER"}],"items":[…8 items…],"stops":[…2 stops…],"progress":{"done":2,"total":8,"percent":25}}
```

### Memories (`?q=` opsional)

```bash
curl -s -H "Authorization: Bearer $TOKEN" "localhost:4001/api/trips/$TRIP/memories?q=obat"
```

```json
{"memories":[{"id":"memory_d602d228-6df4-4418-afbc-2eb2e8a732e3","content":"Tas obat ada di jok tengah, di samping botol minum anak.","scope":"TRIP_ACTIVE","similarity":0.99,"createdAt":"2026-12-12T07:00:00.000Z"},{"id":"memory_37808653-c413-4d33-acbc-1085932cb2f3","content":"Charger HP Ayah di tas selempang hitam, bukan di koper.","scope":"TRIP_ACTIVE","similarity":0.5,"createdAt":"2026-12-12T07:00:00.000Z"},{"id":"memory_7f0a3338-2bc2-46e5-8b30-1e8e3ad81c53","content":"Trip Lembang Nov 2026: hujan deras turun di KM 88 dan kami lupa jas hujan di bagasi, jadi berhenti 20 menit di SPBU. Susu anak sempat basi karena tertinggal di kabin semalaman. Pelajaran: taruh jas hujan di kabin, bawa cooler kecil untuk susu, dan cek jok tengah sebelum check-out.","scope":"FAMILY_EPISODE","similarity":0.49,"createdAt":"2026-12-12T07:00:00.000Z"}]}
```

`similarity` deterministik: tanpa `q` pakai skor dasar memory; dengan `q` dihitung dari
overlap kata (0.05–0.99), urut menurun. Bukan embedding nyata.

### Debrief

```bash
curl -s -H "Authorization: Bearer $TOKEN" localhost:4001/api/trips/$TRIP/debrief
```

```json
{"distanceKm":154,"durationMin":210,"stopsCount":2,"readinessScore":87,"savedItems":["Tas obat","Susu kotak & buah","Charger HP"],"learnings":["Simpan susu di cooler, bukan kabin belakang.","Jas hujan lebih sering dipakai kalau disimpan di kabin.","Cek jok tengah sebelum check-out."],"route":{"origin":{"id":"plc_jakarta","name":"Jakarta","lat":-6.2088,"lng":106.8456},"destination":{"id":"plc_lembang","name":"Lembang","lat":-6.8118,"lng":107.6175},"stops":[{"id":"plc_restareakm57","name":"Rest Area KM 57","lat":-6.7,"lng":107.3},{"id":"plc_spbukm88","name":"SPBU KM 88","lat":-6.75,"lng":107.4}]},"phases":[{"phase":"DRAFT","completedAt":"2026-12-12T07:00:00.000Z"},{"phase":"PRE_DEPARTURE","completedAt":"2026-12-12T08:00:00.000Z"},{"phase":"TRANSIT","completedAt":"2026-12-12T09:00:00.000Z"},{"phase":"ARRIVAL_OFFLOADING","completedAt":"2026-12-12T10:00:00.000Z"}]}
```

### Flashback cross-trip RAG

```bash
curl -s -H "Authorization: Bearer $TOKEN" "localhost:4001/api/families/demo-family/flashback?destination=Lembang"
```

```json
{"matched":true,"similarity":0.81,"tripId":"trip_a5d4eeaa-e0f2-485f-b842-b63812d8c4e8","story":"Trip Lembang Nov 2026: hujan deras turun di KM 88 dan kami lupa jas hujan di bagasi, jadi berhenti 20 menit di SPBU. Susu anak sempat basi karena tertinggal di kabin semalaman. Pelajaran: taruh jas hujan di kabin, bawa cooler kecil untuk susu, dan cek jok tengah sebelum check-out."}
```

`matched = similarity >= 0.72`. Destinasi yang tidak cocok → cold start:

```json
{"matched":false,"similarity":0.41,"tripId":null,"story":null}
```

### Create trip

```bash
curl -s -X POST -H 'Content-Type: application/json' -d '{"familyName":"Pratama","member":{"displayName":"Ayah","role":"ayah","ageGroup":"ADULT"},"members":[{"displayName":"Ibu","role":"lainnya","ageGroup":"ADULT","specialNeeds":["mabuk_darat"]},{"displayName":"Nadia","role":"anak","ageGroup":"KID","specialNeeds":["alergi"]}],"origin":{"id":"plc_jakarta","name":"Jakarta","lat":-6.2088,"lng":106.8456},"destination":{"id":"plc_lembang","name":"Lembang","lat":-6.8118,"lng":107.6175},"departureAt":"2026-12-13T08:00:00.000Z","checkoutAt":"2026-12-15T11:00:00.000Z","vehicleType":"SUV"}' localhost:4001/api/trips
```

```json
{"tripId":"trip_e864d3a3-2232-4b0b-9c5e-aa7525ebdafd","code":"434720","token":"d-M9CwI1h3yrxJGw-Fg_CSoS8Q6IhoUO","member":{"id":"mem_213e124f-97b3-43bb-9ac0-e4667e7a60ae","tripId":"trip_e864d3a3-2232-4b0b-9c5e-aa7525ebdafd","displayName":"Ayah","role":"ayah","ageGroup":"ADULT","roleTag":"DRIVER"},"members":[{"id":"mem_213e124f-97b3-43bb-9ac0-e4667e7a60ae","tripId":"trip_e864d3a3-2232-4b0b-9c5e-aa7525ebdafd","displayName":"Ayah","role":"ayah","ageGroup":"ADULT","roleTag":"DRIVER"},{"id":"mem_77025e48-88d7-457f-bcee-72f229eb2b67","tripId":"trip_e864d3a3-2232-4b0b-9c5e-aa7525ebdafd","displayName":"Ibu","role":"lainnya","ageGroup":"ADULT","roleTag":"PASSENGER","specialNeeds":["mabuk_darat"]},{"id":"mem_e4a7b13b-38dc-48d5-81d4-06f47bd5ae19","tripId":"trip_e864d3a3-2232-4b0b-9c5e-aa7525ebdafd","displayName":"Nadia","role":"anak","ageGroup":"KID","roleTag":"PASSENGER","specialNeeds":["alergi"]}]}
```

`code` 6 digit unik antar trip; trip baru mulai di fase `DRAFT` dengan host + anggota
dari `members` (maksimal 7 tambahan, total 8). `members` opsional; lebih dari 7 →
`400 TOO_MANY_MEMBERS`.

### Cari trip dari kode (dipakai `/join`)

```bash
curl -s localhost:4001/api/trips/by-code/482910
```

```json
{"tripId":"trip_9ee804bc-25fd-46a4-b9d7-137d2d1629e1","code":"482910","phase":"ARRIVAL_OFFLOADING","origin":{"id":"plc_jakarta","name":"Jakarta","lat":-6.2088,"lng":106.8456},"destination":{"id":"plc_lembang","name":"Lembang","lat":-6.8118,"lng":107.6175},"members":[{"id":"mem_be4323cd-89b6-4032-851e-4905a6261c01","displayName":"Ayah","role":"ayah","ageGroup":"ADULT"},{"id":"mem_30922963-ef6e-42ab-a02a-37d796cc52d2","displayName":"Ibu","role":"ibu","ageGroup":"ADULT"},{"id":"mem_2a56f495-f244-4ccc-980f-9f5c9a8ef6df","displayName":"Anak","role":"anak","ageGroup":"KID"}]}
```

Tanpa auth: kode 6 digit adalah rahasianya. Kode dinormalisasi ke digit saja, jadi `482-910` juga cocok.

### Join

```bash
curl -s -X POST -H 'Content-Type: application/json' -d '{"code":"482910","memberId":"<id Anak>"}' localhost:4001/api/trips/join
```

```json
{"tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","token":"F-dyVc6rqzOgS33D1JNzMYRNwpMbUo-e","member":{"id":"mem_1a9c75af-9d70-4fe0-8de9-a05403b49620","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","displayName":"Anak","role":"anak","ageGroup":"KID","roleTag":"PASSENGER"},"phase":"STAY"}
```

Kode salah:

```json
{"error":{"code":"CODE_NOT_FOUND","message":"Kode 000000 tidak cocok dengan trip mana pun."}}
```

### Phase transition

```bash
curl -s -X PATCH -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"to":"STAY"}' localhost:4001/api/trips/$TRIP/phase
```

```json
{"phase":"STAY"}
```

Hanya `ADULT` (403 `ROLE_LOCKED` untuk `KID`/`TODDLER`/`SENIOR`), hanya maju; sama atau
mundur → 409 `INVALID_TRANSITION`. Respons sukses juga memicu event SSE `trip.phase`.

### Action (`SUDAH` / `NANTI`) + dedupe offline

```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"itemId":"<itemId>","action":"DONE","clientActionId":"act-1"}' \
  localhost:4001/api/trips/$TRIP/actions
```

Pertama:

```json
{"item":{"id":"item_81cee11c-6cdd-4830-90f0-53bd2a14bc03","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","quantity":1,"isPerishable":false,"priority":"HIGH","status":"PACKED","locationNote":null,"remindCount":0,"updatedAt":"2026-12-12T04:03:54.818Z","name":"Koper keluarga","assignedTo":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","category":"ESSENTIAL","storageZone":"TRUNK","offloadPolicy":"MUST_OFFLOAD","iconKey":"luggage"},"deduped":false}
```

Kirim ulang `clientActionId` yang sama:

```json
{"item":{"id":"item_81cee11c-6cdd-4830-90f0-53bd2a14bc03","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","quantity":1,"isPerishable":false,"priority":"HIGH","status":"PACKED","locationNote":null,"remindCount":0,"updatedAt":"2026-12-12T04:03:54.818Z","name":"Koper keluarga","assignedTo":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","category":"ESSENTIAL","storageZone":"TRUNK","offloadPolicy":"MUST_OFFLOAD","iconKey":"luggage"},"deduped":true}
```

`DONE` → `status:"PACKED"`. `LATER` → `status:"PENDING"` + `remindCount + 1`. Dedupe per
`tripId + clientActionId`, hasil pertama dikembalikan apa adanya tanpa emit event baru.

### Tambah item

```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Lampu emergency","assignedTo":"<memberId>","category":"VEHICLE","storageZone":"CABIN","offloadPolicy":"STAY_IN_VEHICLE","priority":"HIGH","iconKey":"flashlight"}' \
  localhost:4001/api/trips/$TRIP/items
```

```json
{"item":{"id":"item_1124a77d-2885-4d5d-8117-cdd7da89176f","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","name":"Lampu emergency","assignedTo":"mem_e7d9b001-756e-4589-abaf-7d242662e7aa","category":"VEHICLE","storageZone":"CABIN","offloadPolicy":"STAY_IN_VEHICLE","isPerishable":false,"priority":"HIGH","iconKey":"flashlight","quantity":1,"status":"PENDING","locationNote":null,"remindCount":0,"updatedAt":"2026-12-12T04:03:54.986Z"}}
```

### Simpan memory

```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"content":"Kunci kamar ada di meja TV.","scope":"TRIP_ACTIVE","tags":["kunci","kamar"]}' \
  localhost:4001/api/trips/$TRIP/memories
```

```json
{"memory":{"id":"memory_b9c6d352-9166-4e51-ac88-03424464053d","familyKey":"demo-family","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","memberId":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","scope":"TRIP_ACTIVE","content":"Kunci kamar ada di meja TV.","tags":["kunci","kamar"],"similarity":0.9,"createdAt":"2026-12-12T04:03:54.994Z"}}
```

### Vision

```bash
curl -s -X POST -H 'Content-Type: application/json' -d '{"context":"VEHICLE_OFFLOAD"}' localhost:4001/api/vision
```

```json
{"scanId":"scan_68069d59-1ad4-445a-94d1-496bed668e92","status":"WARNING","detections":[{"label":"Charger HP","owner":"Ayah","confidence":0.86,"area":"jok tengah","box_2d":[180,300,420,610],"action":"WARNING_FOUND","matchedItemId":null},{"label":"Botol susu anak","owner":"Anak","confidence":0.62,"area":"kolong kursi belakang","box_2d":[510,90,700,340],"action":"NEEDS_CONFIRMATION","matchedItemId":null}]}
```

`ROOM_CHECKOUT` mengembalikan bentuk sama dengan label berbeda:

```json
{"scanId":"scan_69d355ba-a68b-451c-8835-9fb6655ef799","status":"WARNING","detections":[{"label":"Kacamata","owner":"Ibu","confidence":0.86,"area":"dekat TV","box_2d":[240,160,380,520],"action":"WARNING_FOUND","matchedItemId":null},{"label":"Botol minum","owner":"Anak","confidence":0.62,"area":"meja nakas","box_2d":[600,400,760,640],"action":"NEEDS_CONFIRMATION","matchedItemId":null}]}
```

Deterministik: selalu dua deteksi, confidence `0.86` dan `0.62`; `imageBase64` diterima
tapi diabaikan. Aturan status: ada ≥ 0.8 → `WARNING`; ada 0.5–0.79 → `NEEDS_CONFIRMATION`;
selain itu `CLEAN`. Dengan seed ini hasilnya selalu `WARNING`.

## SSE — `/api/trips/:tripId/events`

Token lewat header `Authorization` **atau** query `?token=`. Respons:

```
retry: 3000

id: 1
event: item.updated
data: {"tripId":"trip_…","item":{…},"action":"DONE","by":{"id":"mem_…","displayName":"Ayah"},"at":"…"}

id: 2
event: trip.phase
data: {"tripId":"trip_…","phase":"STAY","previous":"ARRIVAL_OFFLOADING","by":{…},"at":"…"}
```

- Header respons: `Content-Type: text/event-stream`, `Cache-Control: no-cache`,
  `X-Accel-Buffering: no`.
- `retry: 3000` dikirim sekali di awal (klien reconnect setelah 3 detik).
- Replay: kirim header `Last-Event-ID: <n>` → semua event dengan `id > n` dikirim ulang.
  Ring buffer menyimpan **200 event terakhir per trip**.
- Heartbeat `: ping` setiap 20 detik (baris komentar, tanpa `event:`).
- Event yang mungkin: `item.updated`, `item.created`, `item.deleted`, `trip.phase`, `trip.connect`, `plan.generated`, `memory.created`, `stop.created`, `stop.updated`, `alert.triggered`.
- Dedupe tidak mengemit event kedua.

Bukti (connect dengan `Last-Event-ID: 2`, lalu satu aksi `LATER`):

```
retry: 3000

id: 4
event: item.updated
data: {"tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","item":{"id":"item_36c3c070-ea0b-4c6a-81ee-09e987480e86","tripId":"trip_88ebcf20-0597-4f5a-9b65-ef0910930f3e","quantity":1,"isPerishable":false,"priority":"CRITICAL","status":"PENDING","locationNote":"Jok tengah","remindCount":1,"updatedAt":"2026-12-12T04:03:58.008Z","name":"Tas obat",…},"action":"LATER","by":{"id":"mem_22eae694-19c3-4cb9-9f99-d3e7900e80d2","displayName":"Ayah"},"at":"2026-12-12T04:03:58.008Z"}
```

Cek manual:

```bash
timeout 2 curl -sN -H "Authorization: Bearer $TOKEN" localhost:4001/api/trips/$TRIP/events
```

### Voice (walkie-talkie)

```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"text":"taruh tas obat di jok tengah","lang":"id"}' localhost:4001/api/trips/$TRIP_ID/voice
```

```json
{"reply":"Tercatat: tas obat ada di jok tengah.","actions":[{"type":"memory.created","memoryId":"memory_ce5b94b7-a879-4eb4-b29a-a93653a7100d"}],"lang":"id"}
```

Pencocokan berbasis kata kunci (`sudah`/`done`, `nanti`/`later`, `taruh … di …`, `tambah …`); audio diabaikan sampai backend nyata dipasang. Balasan `actions[]` adalah yang diterapkan klien.

## Kode error

| Code | HTTP | Kapan |
|---|---|---|
| `NO_TOKEN` | 401 | Header/query token tidak dikirim |
| `INVALID_TOKEN` | 401 | Token tidak dikenal / sesi menunjuk entitas yang hilang |
| `FORBIDDEN` | 403 | Token valid tapi bukan milik trip di path |
| `ROLE_LOCKED` | 403 | Request tulis oleh selain `ageGroup:"ADULT"`: `PATCH phase`, `PATCH connect`, `POST/PATCH/DELETE items`, `POST/PATCH stops`, `POST alerts/trigger`, `POST vision`, `plan/generate`, `plan/brain-dump`. `POST actions` tetap terbuka untuk KID |
| `TRIP_NOT_FOUND` | 404 | `:tripId` tidak ada |
| `ITEM_NOT_FOUND` | 404 | `itemId` tidak ada di trip itu |
| `STOP_NOT_FOUND` | 404 | `stopId` tidak ada di trip itu |
| `CODE_NOT_FOUND` | 404 | Kode join tidak cocok |
| `MEMBER_NOT_FOUND` | 404 | `memberId` tidak ada di roster kode itu |
| `NOT_FOUND` | 404 | Path tidak dikenal |
| `METHOD_NOT_ALLOWED` | 405 | Path ada, method salah |
| `INVALID_TRANSITION` | 409 | Fase sama/mundur, atau `to` bukan nama fase |
| `VALIDATION` | 400 | JSON rusak, field wajib hilang, enum salah |
| `PAYLOAD_TOO_LARGE` | 413 | Body > 2 MB |
| `INTERNAL` | 500 | Bug tak terduga di mock |

## Data seed

Demo (`GET /api/demo/trip`): keluarga `Keluarga Pratama`, `familyKey: "demo-family"`,
kode `482910`, trip `Gunung Lembang` fase `ARRIVAL_OFFLOADING`, Jakarta → Lembang,
`distanceKm: 154`. Member: Ayah (ADULT, DRIVER), Ibu (ADULT, COPILOT),
Anak (KID, PASSENGER). 8 item di CABIN/TRUNK/PERSONAL_BAG/ROOM dengan campuran
`MUST_OFFLOAD`/`STAY_IN_VEHICLE`/`CHECKOUT_ONLY`, satu `isPerishable:true` (susu & buah),
satu `locationNote:"Jok tengah"` (tas obat). 2 stop: Rest Area KM 57 (`COMPLETED`),
SPBU KM 88 (`ACTIVE`). 3 memory: 2 `TRIP_ACTIVE` (lokasi tas obat & charger) dan 1
`FAMILY_EPISODE` cerita Lembang Nov 2026 (similarity 0.81, dipakai flashback). 1 trip
lampau `COMPLETED` dengan debrief untuk flashback.

## Mengganti dengan backend nyata

Karena semua layar hanya memanggil `lib/api.ts`, penggantian mock = mengganti isi modul
itu: pertahankan nama fungsi yang sudah dipanggil layar dan bentuk kembalian yang sama,
lalu arahkan `const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4001"`
ke backend asli. `subscribe` tetap membuka `EventSource`/fetch-stream ke endpoint yang
mengirim frame identik (`id`, `event`, `data`) dan mendukung `Last-Event-ID`. Handler
`pushAction` wajib meneruskan `clientActionId` ke server nyata agar dedupe offline tetap
bekerja; `imageBase64` di `analyzePhoto` menjadi input vision asli, bukan diabaikan.
Tidak ada komponen yang boleh tahu perbedaan mock vs nyata.
