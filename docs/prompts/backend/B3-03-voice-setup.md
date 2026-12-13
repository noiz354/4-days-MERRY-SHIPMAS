# B3-03 — Voice Setup (audio → draft)

Bergantung pada: **B3-01** (runner + stub teks `POST /api/voice`), **B2-01** (model).

## Mengapa task ini

Bukti audio ujung-ke-ujung termurah: tanpa sesi, tanpa tools, tanpa SSE. Sekaligus mengisolasi asumsi
paling berisiko yang belum terverifikasi runtime — audio native Gemini. Modulnya digabung dengan
voice-trip sebagai satu `voice.ts` (keputusan MERGE audit): task ini menambah export #1, B3-04 export #2.

## Berkas

Buat: `lib/server/agent/voice.ts` (export `setupVoice` / `runSetupVoice`).
Selesaikan: `app/api/voice/route.ts` (stub teks dari B3-01 → tambah jalur audio).
Perbaiki nama file: `voice-setup.ts`/`voice-trip.ts` terpisah **tidak** dibuat.

## Kontrak

`POST /api/voice | — | {text?, audioBase64?, lang?:"id"|"en"} | 200 {transcript, draft, reply, lang} | 400 VALIDATION` (`docs/MOCK-API.md:51`).
Field draft yang dikonsumsi: `familyName, displayName, role`, `members[]` (dengan `specialNeeds`),
`origin/destination{name,lat,lng}`, `vehicleType`, `snacks ⊆ [susu,buah,snack_gurih]`.
Catatan: `useVoiceFill` mengirim **hanya** `audioBase64` — jalur teks B3-01 memvalidasi runner/kontrak,
bukan tombol layar. Schema harus toleran field ekstra model (`.passthrough()`-style di batas runner);
`draftFromVoice` menyaring sisanya — schema ketat yang menolak field ekstra akan 502 pada transkrip valid.

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/setup/1` (juga 2,3): izinkan mic, tahan `VoiceSetupButton`, ucapkan kalimat
setup, lepas. Network `POST /api/voice 200` cocok bentuk mock (`server.mjs:648-664`);
`localStorage['pb.setup']` kini memuat keluarga/member/origin/destination/vehicleType/snacks;
field wizard terisi terlihat; toast sukses. Negatif: teks kosong tanpa audio → `400 VALIDATION`
dirender sebagai toast gagal, tanpa draft parsial tertulis.

## Risiko

- DevTools fake mic menghasilkan webm senyap — model bisa mengembalikan draft kosong/generik yang
  `draftFromVoice` buang per-field, memberi PASS palsu. Uji mic nyata = `MANUAL-TEST-REQUIRED`.
- `useVoiceFill` tidak punya fallback teks di UI — jangan "perbaiki" dengan menambah UI di slice backend ini.
