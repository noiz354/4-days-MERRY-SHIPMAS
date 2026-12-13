# B2-04 — Telegram Adapter (grammy stateless)

Bergantung pada: **B1** (`serverFetch` dari `lib/server/http.ts`). Fase: B2.

## Mengapa task ini

Adapter terkecil (~40 baris) dan disengaja terakhir: permukaan frontend-nya terlemah (toggle sudah
tersimpan lewat B1 `PATCH /connect`), jadi slice ini menelan bukti manual "Mi Band getar" dengan
jujur alih-alih memblok slice lebih awal. Jalur resmi grammy: `new Api(token, { fetch })`
(`grammy/out/core/client.d.ts:154`, `fetch?: typeof fetch`) — injeksi `serverFetch` menjaga aturan
satu pintu `fetch(` dan menghindari default `node-fetch` yang hang di host WSL/IPv6-blackholed.
Stateless `Api` saja, **tanpa** polling loop; pola dari
`adopt/Vladkarok-email-to-telegram` (`telegram/sender.ts`, `telegram/nudge.ts:76-84`, MIT).

## Berkas

Buat: `lib/server/integrations/telegram.ts` — `Api` lazy, `sendTelegram(text, chatId?) →
{sent, reason?}`, env kosong → `{sent:false, reason:"NOT_CONFIGURED"}` (tidak pernah throw).
Mapping `GrammyError.error_code` (`grammy/out/core/error.d.ts:15-21`): 403=`BLOCKED`,
429=`RATE_LIMITED`, 400=`ERROR`.

Modifikasi: `app/api/health/route.ts` — `services.telegram` = boolean terkonfigurasi saja
(jangan pernah token/chat id).

Buat: `tests/backend-b2-04.test.mjs` — no-env no-op; mapping `GrammyError` via `Api` palsu terinjeksi;
assert opsi `fetch` adalah `serverFetch`.
Opsional: `tests/backend-b2-04.probe.mjs` manual (kirim satu pesan nyata ke grup) — di luar suite otomatis.

## Bukti frontend (WAJIB)

Chrome DevTools MCP `/connect` + panel `/settings`: toggle Telegram → `PATCH …/connect` 200,
state bertahan setelah reload, nol error console (ini bukti **no-regression**, bukan bukti terkirim).
`curl /api/health?deep=1` → `telegram:true/false` sesuai env. Efek perangkat (catatan manual):
jalankan probe → pesan mendarat di grup keluarga; bila Mi Band terpasang ke akun Telegram itu, catat
getarannya. Tanpa perangkat fisik → `MANUAL-TEST-REQUIRED`; jangan klaim dari toggle saja.

## Kontrak / env

Tidak ada route baru. Env dibaca: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_DEFAULT_CHAT_ID` (sudah ada).
Konsumen sebenarnya (`agent/monitor.ts`) adalah B4-01 — task ini hanya sender + mapping.

## Risiko

- Bukti kejujuran: toggle-ON ≠ pesan-terkirim. Slice bisa lulus semua cek frontend sementara pengiriman rusak.
- 403 "bot diblokir" bersifat permanen sampai dibuka user — petakan terminal `BLOCKED`, jangan retry.
- Chat-id kosong + flag per-trip on = pesan hilang diam-diam; `?deep=1` harus menampilkannya sebagai `configured:false`.
