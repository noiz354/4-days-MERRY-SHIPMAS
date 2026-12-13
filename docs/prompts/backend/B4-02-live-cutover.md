# B4-02 — Live Cutover + Golden Path (16 layar, mock mati)

Bergantung pada: **B4-01** dan **semua B1–B3**. Fase: B4 (task terakhir).

## Mengapa task ini

Flip `NEXT_PUBLIC_API_MODE` bersifat **global & build-time** (`lib/api.ts:23-28`) — tidak ada mode
per-layar, jadi cutover tidak bisa dibuktikan separuh. Production build wajib (bukan seremonial):
`next dev` menonaktifkan Serwist (layar offline tak terbukti) dan membanjiri asersi network dengan HMR.
Golden path linier hanya menembus ~7 langkah; sisanya (kid/join matrix/offline/settings) butuh side-quest
atau layar itu ter-ship tak terverifikasi di balik headline hijau.

## Berkas

**Precache Serwist wajib dipangkas SEBELUM cutover** (`app/sw.ts` + opsi Serwist di `next.config.ts`):
SW hasil generate sekarang memuat ~99 URL precache termasuk `public/models/yolo11n-detect.onnx`
(11 MB) + bundle wasm ONNX + chunk three/maplibre/recharts yang justru di-lazy-load aplikasi secara
sengaja — setiap HP mengunduh puluhan MB saat install. Kecualikan `/models/**`, `ort*.mjs`, dan grup chunk
berat itu dari precache, ganti dengan `CacheFirst` runtime saat pertama dipakai; pertahankan precache untuk
app shell + `/offline`. Tambahkan cek anggaran: total byte precache di `sw.js` **<10 MB**.
Pastikan `/sw.js` disajikan `Cache-Control: no-cache` (jangan sampai lapisan proxy men-cache-nya — update SW akan macet).

**Satu lapisan kompresi, `/events` dikecualikan.** Pilih Next gzip (default) **atau** Caddy `encode`
(dengan `compress: false` di Next) — jangan keduanya. Lapisan mana pun yang mengompres wajib mengecualikan
`/api/*/events` (matcher Caddy) agar ping 7-byte & frame kecil flush seketika; kompressor yang menahan
buffer adalah penyebab klasik "SSE mati di balik proxy" yang menjatuhkan semua HP ke polling 5 dtk.
Verifikasi lewat proxy: `curl -sN …/events | ts` — frame ≤21 dtk tanpa bunching.

**Deploy satu proses.** Jalankan tepat satu proses Node via standalone `node server.js`
(`output: "standalone"` sudah terkonfigurasi) di belakang Caddy. Jangan cluster/multi-worker:
ring buffer SSE dan loop monitor process-local akan terpecah diam-diam. Sebelum deploy standalone,
salin `public/` + `.next/static/` ke `.next/standalone/` dan smoke-check `GET /sw.js → 200`
(standalone tidak menyalin keduanya otomatis; `.env*` build-time ikut tersalin — strip sebelum deploy).

Modifikasi: `.env.local` (gitignored, **tidak pernah di-commit**): `NEXT_PUBLIC_API_MODE=live`, `NEXT_PUBLIC_API_BASE=""`.
Buat: `docs/qa-screenshots/16-live-backend/` (satu PNG per layar/state, >5 KB, 720×1480).
Finalisasi: `tests/backend-b4.test.mjs`.
Fix-forward saja di `app/api/**`/`lib/server/**` bila cutover membuka bug paritas (tetap ≤120/≤220 baris). Tanpa dependensi baru, tanpa edit komponen UI.

## Bukti frontend (WAJIB)

1. Verifikasi mock mati: `ss -ltnp | grep :4001` kosong. Set env **sebelum** build, lalu
   `npm run build:clean` (env baked), `npx next start -p 3917 -H 0.0.0.0`; catat tanggal, `cat .next/BUILD_ID`,
   `git status --short`. (Server yang dimulai sebelum build = bundle lama yang membisu ke :4001.)
2. Golden path 360×740 DPR2: `/` → demo → `/trip` → DONE persisten → voice PTT nyata (trace Phoenix +
   memori LightRAG) → `/trip/vision` sweep (HITL 0.80/0.50, clamp) → alarm L3 → `COMPLETED` →
   `/debrief` (learnings ter-ingest `FAMILY_EPISODE`) → "Use Learnings" → `/setup/3?from=debrief` →
   `/setup/4` kartu/learn-from flashback.
3. Side-quest: `/join` (kode `482910`, matriks peran `qa:join` dengan `APP_URL` di-override ke :3917),
   `/plan`, `/map`, `/connect`, `/family`, `/settings`, `/offline` (muat online → `serviceWorker.controller`
   ada → emulasi Offline → render + draft bertahan).
4. `list_network_requests` difilter URL: **nol** panggilan `:4001`. Screenshot per layar
   `docs/qa-screenshots/16-live-backend/01-entry.png` … `16-offline.png`, verifikasi ukuran via `file`.
5. Tabel verdict per layar: `PASS` / `MANUAL-TEST-REQUIRED` (mic fisik, getaran Mi Band, switch OpenRouter→Gemini live, push perangkat nyata).

## 16 layar (kanonik, diverifikasi)

`/` · `/setup/1` · `/setup/2` · `/setup/3` · `/setup/4` · `/join` · `/plan` · `/trip` · `/trip/vision` ·
`/map` · `/connect` · `/family` · `/settings` · `/kid` · `/debrief` · `/offline`
(Prompt lama menyebut "17 Screen" — angka disk adalah 16 `page.tsx`.)

## Kontrak yang diverifikasi (tanpa bentuk baru)

Envelope `{error:{code,message}}` + status persis (`400/401/403 ROLE_LOCKED|FORBIDDEN/404/405/409/413`);
dedupe `POST /actions` `{item,deduped}` tanpa SSE kedua; SSE `retry: 3000`, replay `Last-Event-ID`
ring 200, heartbeat 20 dtk; bentuk `alert.triggered` dari B4-01.

## Anggaran performa demo-day (gate tambahan, tanpa dependensi baru)

| Probe | Ambang |
|---|---|
| TTFB `curl -w time_starttransfer` route JSON (LAN) | p95 <200 ms; `/api/weather` ter-cache <100 ms |
| Latensi frame SSE A→B | <1 dtk ujung-ke-ujung |
| Heartbeat lewat proxy | frame ≤21 dtk tanpa bunching |
| Polling fallback (SSE dimatikan, 8 tab) | 1.6 req/dtk, p95 <300 ms, pool tidak jenuh |
| RSS proses + fd | <512 MB stabil; tak tumbuh lintas 1000 reconnect |
| Event-loop lag | p99 <50 ms |
| Precache SW | <10 MB total |
| Soak 80 koneksi SSE, 1 emit/dtk, 5 mnt | tanpa OOM/leak fd, kirim <1 dtk |

## Risiko

- PASS palsu bundle usang: `next start` yang menyala sebelum build melayani bundle lama
  (wrong `NEXT_PUBLIC_API_BASE` baked → diam-diam tetap ke :4001). Restart sesudah build, cocokkan BUILD_ID, asert nol trafik :4001.
- Deps eksternal tak tersedia di sandbox (LightRAG/Phoenix/key AI di tailnet) → verdict jujur `MANUAL-TEST-REQUIRED`, bukan PASS-dari-unit-test.
- >1 proses Node (PM2 cluster/custom multi-process) diam-diam memecah ring SSE & menggandakan loop monitor — dilarang, lihat atas.
