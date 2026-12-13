# B3-04 — Voice Trip Multi-Tool (`POST /trips/:id/voice`)

Bergantung pada: **B3-01** (runner), **B3-02** (tools), **B1** (auth ownership, `sse-hub`). Fase: B3.

## Mengapa task ini

Inti produk (`docs/SPEC.md` §6: "1 kalimat natural berantakan mengeksekusi beberapa tool dalam 1 turn").
Kontrak klien sudah lengkap: `usePushToTalk` mengirim via `api.sendTripVoice`, menerapkan
`applyVoiceActions(res.actions)`, lalu mengucapkan `res.reply` apa adanya. Mock (`server.mjs:585-637`)
membuktikan bentuknya dengan regex; slice ini mengganti intent-matching regex dengan
`stopWhen: stepCountIs(5)` + tools, bentuk wire identik.

## Berkas

Buat: export #2 di `lib/server/agent/voice.ts` (dari B3-03; persona/prompt berbagi, schema beda),
`app/api/trips/[tripId]/voice/route.ts`.

## Kontrak

`POST /api/trips/:tripId/voice | Bearer | {text?, audioBase64?, lang?} | 200 {transcript, reply, actions:[{type,itemId?|memoryId?|stop?|phase?}], lang} | 400 VALIDATION` (`docs/MOCK-API.md:52`).
Catatan: tabel mewajibkan `transcript` walau contoh di MOCK-API:333 tidak menampilkannya — selalu kirim.
Klien mengirim **text + audioBase64** bersamaan bila tersedia; server **memprioritaskan `text`**
(mock juga begitu, `server.mjs:592-596`) — jangan beri keduanya ke model multimodal.
`actions[]` diterjemahkan dari `toolResults` ke kosakata sempit klien
(`item.updated{itemId,status PACKED|PENDING}`, `item.created{itemId}`, `memory.created{memoryId}`,
`stop.created|updated{stop}`, `phase{to}`) — terjemahan ini milik `voice.ts`, bukan re-parse teks model.
KID **boleh** memanggil route (pengecualian `ROLE_LOCKED` di `POST actions`), tetapi tool tulis
ADULT-only menolak di dalam `execute`.

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/trip` (overlay walkie-talkie): tahan PTT >300 ms, ucapkan
"taruh tas obat di jok tengah dan tandai koper keluarga sudah dikemas", lepas.
Network `POST …/voice 200` dengan `actions:[{type:"memory.created",...},{type:"item.updated",status:"PACKED"}]`,
reply satu kalimat pendek (diucapkan keras), layar langsung menandai PACKED (0 GET tambahan untuk
`item.updated`), toast memori tersimpan; frame SSE `memory.created` + `item.updated` terlihat di stream;
Phoenix menunjukkan satu akar agent dengan ≥2 span tool. Negatif KID: sesi Anak menyebut perintah
phase → reply ada tetapi **tanpa** action `phase`; item DONE tetap jalan. **Ini juga bukti layar B3-02.**

## Risiko

- Perintah majemuk bisa menembus `stepCountIs(5)` atau loop pada tool ADULT yang ditolak; penolakan harus
  berupa tool-error yang diucapkan model, bukan exception yang membatalkan turn.
- Audio tanpa teks dari klien berarti jalur audio model dipakai — mic nyata tetap `MANUAL-TEST-REQUIRED` untuk penilaian kualitas.
