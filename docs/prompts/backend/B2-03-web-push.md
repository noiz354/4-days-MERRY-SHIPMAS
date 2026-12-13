# B2-03 — Web Push (sender + subscribe)

Bergantung pada: **B1** (tabel `push_subscriptions`, route subscribe dari B1-02, envelope error). Fase: B2.

## Mengapa task ini

Permukaan frontend terkuat B2: `components/hardware/PushSubscribeControl.tsx` sudah selesai
(permission → service worker → `api.subscribePush`), terpasang di `/settings`
(`PwaPushGuidesCard.tsx:132`) dan `/connect` (`QuickHardwareConnect.tsx:85`). Yang kurang murni server.
Catatan: route `POST /api/push/subscribe` dibuat di **B1-02** (penyimpanan saja); task ini menambah
sender, kebijakan status, dan patch `applicationServerKey` di bawah.

## Berkas

Buat: `lib/server/integrations/web-push.ts` —
`classifyPushStatus(statusCode, retryAfterMs?) → "accepted"|"gone"|"suspended"|"retry"|"permanent"`
(PORT-ALGO dari `adopt/saya-ch-dsh-mobile/src/mobile-push/sender.ts:121-131`, Apache-2.0) dan
`sendAlertPush({title,body,tripId})` atas baris `push_subscriptions`, VAPID dari env,
no-op anggun (`[]`) bila env VAPID kosong. Aksi DB: `gone` → hapus baris, `suspended` → nonaktifkan.
Fan-out **paralel terbatas** (`Promise.allSettled`, chunking concurrency 5), dan opsi kirim wajib
**`TTL: 600, urgency: "high"`** — jangan salin `TTL: 86400` dari asku: alert L3 berumur sehari adalah misinformasi.
Batas `429` vs TTL tetap berlaku (tunggu > TTL = permanent, jangan antrekan push basi).
Bentuk kirim minimal meniru `adopt/maca134-asku/api/push.ts:12-27` (MIT):
`webpush.sendNotification(sub, payload, {vapidDetails, TTL, urgency})`, tangkap
`webpush.WebPushError` → `error.statusCode` (`web-push@4.0.0` terpasang).

Modifikasi **wajib** `components/hardware/PushSubscribeControl.tsx:62-64`: saat ini
`pushManager.subscribe({userVisibleOnly:true})` **tanpa** `applicationServerKey` — subscribe
terlihat sukses tapi pengiriman VAPID ditolak. Tambahkan
`applicationServerKey: urlBase64ToUint8Array(NEXT_PUBLIC_VAPID_PUBLIC_KEY)`.
(Satu-satunya file UI yang disentuh di B2 — dibenarkan karena tanpanya seluruh slice berdusta.)

Buat: `tests/backend-b2-03.test.mjs` — tabel klasifikasi (200/404/410/401/403/429/500/400) + no-VAPID no-op.

## Bukti frontend (WAJIB)

Chrome DevTools MCP: `/settings` konteks aman (localhost/HTTPS tailnet) → Enable Push → izinkan
permission → kontrol berbalik ke state sukses; Network `POST /api/push/subscribe` → `201 {subscribed:true,id}`;
baris terverifikasi via `?deep=1`/DB (tanpa log material rahasia). Probe kirim satu push →
notifikasi tampil di OS/browser test (screenshot/catatan manual; tandai jujur bila perangkat tidak ada).
Negatif: cabut permission → kontrol kembali idle dengan toast error, tanpa throw ke console.

## Kontrak / env

`POST /api/push/subscribe` → `201 {subscribed:true, id}`, `400 VALIDATION`.
Env (sudah ada, tak berubah): `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

## Risiko

- SW hasil Serwist adalah bundle precache — penanganan push bergantung pada template benar-benar
  mendaftarkan listener `push`; SW cache-only tidak menampilkan apa pun. Verifikasi di uji perangkat.
- Baris `gone` (410) harus dihapus, bukan di-retry — loop retry naif menghantam endpoint mati dan bisa kena throttle identitas VAPID.
