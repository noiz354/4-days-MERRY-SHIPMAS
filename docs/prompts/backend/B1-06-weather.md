# B1-06 — Weather MET Norway

Bergantung pada: **B1-01** saja (boleh paralel dengan B1-02…05). Fase: B1.

## Mengapa task ini

Satu-satunya slice dengan dependensi jaringan eksternal nyata. Mock deterministik (:311–325)
diganti `api.met.no`: koordinat 4 desimal, header `WEATHER_USER_AGENT` wajib (ToS), cache ikut
respons `Expires` dengan lantai port **60 mnt / plafon 6 jam / gap gagal 30 mnt** (angka "15 mnt" lama
**diganti** — kontradiksi dengan algoritma yang di-port), resolusi nama kota lewat preset `lib/places.ts`
lalu Nominatim ter-cache, fallback deterministik. Tambahkan **single-flight** (`Map<key, Promise>`)
supaya kedaluwarsa tidak memicu N fetch paralel dari layar + tool planner untuk koordinat yang sama;
cache hasil geocode Nominatim tanpa kedaluwarsa (koordinat nama tempat tidak berubah) dengan cache negatif ~1 jam.

## Berkas

Buat: `lib/server/services/weather.ts` (~85 baris), `app/api/weather/route.ts`.

Gunakan apa adanya: `lib/server/http.ts` (satu pintu `fetch(`), `lib/places.ts` (11 preset).

## Keputusan reuse yang wajib (audit)

- Port **algoritma murni** dari `adopt/whispaste-whispaste/lib/core/overview/weather.dart:371-440`
  (MIT): `weatherTtl(expires, date, now)` diukur dari `Expires − Date` (jam server, bukan jam lokal),
  `weatherNextAfterAnswer` (min 60 mnt, maks 6 jam), `weatherNextAfterThrottle` (pakai `Retry-After`),
  `weatherNextAfterFailure` (30 mnt).
- Dari `adopt/AlexanderHoogsteyn-ClariGrid` (Apache-2.0): koordinat maks **4 desimal** + `User-Agent`
  identitas aplikasi.
- `makePlace` deterministik mock hanya untuk `Place` trip/stop — **jangan** dipakai untuk geocode cuaca.

## Kontrak

`GET /api/weather?origin=&destination=` tanpa auth → selalu `200 {origin:{...Place,tempC,condition}, destination:{...}, summary, fetchedAt}`.
Tidak ada baris error: fallback deterministik adalah kontraknya (bentuk sama seperti mock).
Origin kosong → field `null`, tetap 200.

## Bukti frontend (WAJIB)

Chrome DevTools MCP: `/map` dengan origin Jakarta, destination Lembang → pill berubah dari loading
ke suhu/kondisi asli (bukan teks gagal); Network `GET /api/weather?...` 200 dengan bentuk kontrak;
reload cepat → `fetchedAt` sama (cache server). Tanpa egress sandbox, hasil adalah fallback — bedakan
bukti live vs fallback dari `fetchedAt`/nilai; jangan klaim PASS live MET bila jaringan mati.
