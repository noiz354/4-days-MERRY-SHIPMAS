# B4-01 — Proactive Monitor + Dispatch (`alerts/trigger`)

Bergantung pada: **B1** (skema `escalation_logs`, `sse-hub`, auth), **B2** (telegram/web-push/`instrumentation`), **B3-02** (tool #10). Fase: B4.

## Mengapa task ini

Kontraknya sudah didefinisikan penuh mock (`server.mjs:731-754`): ADULT-only, default judul/pesan per level,
`alertKey` default `manual_l{level}_{ts}`, emit `alert.triggered`, `201 {alert}` — paritas adalah port,
bukan desain baru. Ia dibuktikan di `/trip`+`/settings` **sebelum** flip global B4-02, ketika rollback
masih "biarkan mock tetap hidup di :4001". Satu jebakan pembuktian: `useAlertEscalation.trigger` dan
`useDemoShortcuts.fireAlert` memicu overlay **lokal dulu** lalu POST — overlay muncul di browser yang sama
bukan bukti apa pun tentang backend (lihat Bukti).

## Berkas

Buat: `lib/server/agent/monitor.ts` (`dispatchEscalationAlert`, `evaluateActiveTripsOnce`, `startMonitorLoop`),
`app/api/trips/[tripId]/alerts/trigger/route.ts` (ADULT-only, ≤120 baris, delegasi),
`tests/backend-b4.test.mjs` (lock dedupe, threshold T, no-op tanpa env).
Modifikasi: `instrumentation.ts` (bootstrap `startMonitorLoop()`, guard `globalThis`, hanya runtime nodejs),
`lib/server/agent/tools.ts` (tool #10 `dispatch_escalation_alert` membungkus dispatch yang sama).
Verifikasi saja: `escalation_logs` + `UNIQUE(trip_id, alert_key)` di `db/schema.ts` (B1).

## Aturan kontrak & urutan dispatch

1. **Lock dulu**: `insert(escalationLogs).values(…).onConflictDoNothing({target:[tripId, alertKey]}).returning()`;
   `[]` = konflik → ditekan total (tanpa SSE, tanpa Telegram, tanpa Push). 6–8 baris, tanpa abstraksi baru.
2. **SSE emit segera** `alert.triggered {tripId, alert, at}` — `alertKey` klien dipertahankan verbatim
   (hilang → klien jatuh ke `alert_<level>` dan dedupe-nya pecah, audio/haptic dobel).
3. **Telegram ∥ Web Push paralel** (`Promise.allSettled`, bukan sekuensial awaited — channel independen,
   urutan tidak memberi keuntungan; sekuensial membayar jumlah latensi kedua channel di route & tick)
   — best-effort; route tetap `201` walau keduanya gagal/kosong. Loop memakai pola **schedule-after-completion**
   (atau guard `running`) + jitter ±3 dtk agar tick tidak tumpang-tindih saat kirim lambat; lock `escalation_logs`
   sudah mencegah alert dobel — guard ini soal scan terbuang, bukan kebenaran.
4. `alertKey` manual route yang dihilangkan = kunci unik (re-trigger demo boleh); kunci dari loop stabil:
   checkout `T-45m→L1, T-15m→L2, T-5m→L3`, gate keberangkatan `pre_dep_t30`, stop aktif `stop_<stopId>_t5`,
   pergeseran cuaca `weather_<date>_<cond>`; scan fase `PRE_DEPARTURE/TRANSIT/PRE_CHECKOUT/FINAL_SWEEP`.
5. **Tanpa span `traceAgent`** — tidak ada di `@arizeai/openinference-vercel@3.3.8`; loop tanpa panggilan LLM
   tidak menghasilkan span otomatis. Pakai satu `withSpan(fn,{kind:"AGENT"})` bila ingin node monitor, atau tidak ada sama sekali.
6. Payload loop yang kurang `itemName/ownerName/locationNote` mengosongkan field overlay — perkaya dari
   `items`+`members` di dispatch saat `itemId` ada (paritas mock membiarkannya kosong; ini perbaikan sadar, bukan kewajiban).

Default mock yang dipertahankan: L3 `T-5m Check-Out: Barang Kritis Tertinggal`, L2 `T-15m Persiapan Check-Out`,
L1 `Info Cuaca & Ritme Perjalanan`, pesan `Charger HP milik Ayah masih di jok tengah.`
Error: `400 VALIDATION`, `403 ROLE_LOCKED`, `403 FORBIDDEN`, `404 TRIP_NOT_FOUND`.

## Bukti frontend (WAJIB — lintas konteks)

Mode adalah global & build-time (`lib/api.ts:23-28`), jadi proof ini adalah mini-cutover permukaan `/trip`:
build live + `next start -p 3917`, mock `:4001` nol trafik.
1. **Konteks A**: `/` → 1-Click Jury Demo → `/trip` (360×740 DPR2). **Konteks B** (atau fetch DevTools):
   `POST /api/trips/:id/alerts/trigger {level:3, alertKey:"b4-01-proof-1"}` → **konteks A** menampilkan
   overlay L3 **murni via SSE** (tanpa klik apa pun di A).
2. Ulangi dengan `alertKey` sama → tidak ada overlay/SSE/Telegram kedua (lock).
3. `list_network_requests`: `POST …/alerts/trigger → 201`, `GET …/events → 200 text/event-stream`.
4. KID token → `403 ROLE_LOCKED`; level hilang → `400 VALIDATION`.
5. Jalur otonom: seed `checkoutAt = now+4m`, (re)start dengan `MONITOR_INTERVAL_SEC=5` → overlay L3 tiba tanpa klik.
6. Screenshot: `docs/qa-screenshots/16-live-backend/b4-01-trip-l3-overlay.png` (+ L2 banner, alarm test `/settings`).
   Pesan Telegram di grup + getaran Mi Band fisik = `MANUAL-TEST-REQUIRED`.
