# R4 — Runtime Capture: Toaster, FluentEmoji, Wake Lock, Offline

Tanggal: 12 Des 2026. Viewport **390×844, DPR 3, mobile+touch**.
Situs vendor adalah halaman demo publik; tidak ada login, tidak ada form diisi.

### #61 Toast — emilkowalski-sonner/Toaster
- URL 1: https://sonner.emilkowalski.com/ → **DNS tidak resolve** (`curl: (6) Could not resolve host`), dua percobaan (tanpa/tanpa `www`).
- URL 2: https://sonner.vercel.app/ → 200, tetapi ini **situs lain** (tombol `ORDER NOW`, `<title>` kosong, tidak ada `data-sonner-toast`); tidak ada toast yang muncul saat diklik.
- Klaim statis: `AS-IS` 90/100 (dipakai sebagai paket `sonner@2.0.8`)
- Teramati: tidak ada demo sonner yang bisa dijalankan (0 error console di kedua halaman).
- Bukti: `runtime/R4-misc/61-sonner.png`, `runtime/R4-misc/61-sonner-console.txt`
- Runtime verdict: **BLOCKED** — dokumentasi resmi tidak dapat dijangkau; situs pengganti bukan sonner
- Dampak ke skor: tetap `AS-IS` 90/100.
- Catatan implementasi: uji toast harus di build lokal (`sonner` npm + `<Toaster />`), termasuk varian `role="status"` ≥5 s yang diminta design system.

### #17/#30 Ikon 3D barang + badge skor — lobehub-fluent-emoji/FluentEmoji
- URL: https://fluent-emoji.lobehub.com/ (Fluent Emoji)
- Langkah: muat normal, baca 12 `<img>`; ulangi dengan **Slow 3G**; ulangi dengan **Offline**.
- Klaim statis: `AS-IS` 94/100 (default `cdn='aliyun'`, render `<img>`)
- Teramati:
  - Warna: tidak ada warna komponen (gambar). Ikon dirender 24×24 px dari sumber 256×256.
  - Interaksi: tanpa kontrol.
  - Reduced motion: n/a.
  - Console: 1 warning CSS pihak situs (`position-visibility: anchors-visible` deprecated), 0 error.
  - Jaringan: normal — 4/12 gambar selesai saat dibaca (`naturalWidth 256`), sisanya lazy; **Slow 3G — 9/10 gambar termuat** (CDN `registry.npmmirror.com/.../fluent-emoji-3d/.../*.webp`); **Offline — galeri tidak dirender sama sekali** (body 158 karakter, 0 `<img>` emoji, tidak ada fallback emoji native).
- Bukti: `runtime/R4-misc/17-fluent-emoji.png`, `runtime/R4-misc/17-fluent-emoji-slow3g.png`, `runtime/R4-misc/17-fluent-emoji-offline.png`, `runtime/R4-misc/17-fluent-emoji-console.txt`
- Runtime verdict: **CONFIRMED** — CDN cepat di Slow 3G, tetapi **tidak ada fallback** saat offline
- Dampak ke skor: tetap `AS-IS` 94/100; catatan statis "butuh jaringan pada render pertama" terbukti.
- Catatan implementasi: sediakan fallback (`onError` → emoji native / gambar lokal) karena target app offline-first.

### #77 Wake lock — jorisre-react-screen-wake-lock/useWakeLock
- URL: https://react-screen-wake-lock.vercel.app/ (react-screen-wake-lock demo)
- Langkah: klik kontrol `Toggle Screen Wake Lock` (label, checkbox tersembunyi), baca status.
- Klaim statis: `AS-IS` 92/100 (hook murni, tanpa CSS)
- Teramati:
  - Warna: n/a.
  - Interaksi: sebelum `Screen Wake Lock API supported`; setelah klik → **`request - Wake Lock is active!`**, checkbox `checked=true`. `navigator.wakeLock` tersedia di HTTPS; halaman visible.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: tidak ada aset eksternal.
- Bukti: `runtime/R4-misc/77-wake-lock.png`, `runtime/R4-misc/77-wake-lock-active.png`, `runtime/R4-misc/77-wake-lock-console.txt`
- Runtime verdict: **CONFIRMED** (request berhasil lewat gesture nyata)
- Dampak ke skor: tetap 92/100.
- Catatan implementasi: release saat `visibilitychange` tetap wajib (tidak diuji di sini).

### #92 Rekam PTT jadi blob — lobehub-lobe-tts/useAudioRecorder
- URL: tidak ada halaman demo publik di `lobehub/lobe-tts` (paket hook, subpath `./react`); percobaan: dokumentasi repo + halaman paket npm — keduanya tanpa demo interaktif.
- Klaim statis: `AS-IS` 100/100 (hook murni)
- Teramati: —
- Bukti: —
- Runtime verdict: **BLOCKED** — tidak ada UI demo; butuh `MediaRecorder` + mic di build lokal
- Dampak ke skor: tetap 100/100.
- Catatan implementasi: uji di build lokal; `mic-setup` membuktikan jalur mic + level berjalan di browser ini (#85).

### #69 NotificationSubscriptionStatus — david-randoll-push-notification-nextjs
- URL: **URL-NOT-FOUND**. Dua percobaan: `https://push-notification-nextjs.vercel.app/` → **404**, dan repo tidak menyertakan URL demo di README.
- Klaim statis: `ADAPT-LIGHT` 79/100
- Teramati: —
- Runtime verdict: **BLOCKED** — demo tidak dipublikasikan
- Dampak ke skor: tetap `ADAPT-LIGHT`.
- Catatan implementasi: status langganan bergantung pada Service Worker + Push API; uji manual di HTTPS.

### #62 Offline banner — smarts-uz-js-next-pwa-serwist
- URL: https://next-pwa-serwist.vercel.app/ (Next.js with @Serwist)
- Langkah: muat normal, emulasi **Offline** di tab yang sama, baca teks + `navigator.onLine`.
- Klaim statis: `ADAPT-LIGHT` 53/100 (lisensi tanpa file)
- Teramati:
  - Warna: halaman hanya teks `Next.js With @Serwist`, tanpa banner.
  - Interaksi: setelah Offline, `navigator.onLine === false`, teks **tetap** `Next.js With @Serwist` — **tidak ada banner offline** (`/offline|mode offline|tersimpan lokal/i` tidak cocok). Halaman tetap tampil karena Service Worker cache.
  - Reduced motion: n/a.
  - Console: 0 error, 0 warning.
  - Jaringan: offline — dokumen tetap tersaji (SW), aset tidak diminta ulang.
- Bukti: `runtime/R4-misc/62-offline-before.png`, `runtime/R4-misc/62-offline-after.png`, `runtime/R4-misc/62-offline-console.txt`
- Runtime verdict: **REFUTED** untuk "offline banner" — demo sumber tidak menampilkan banner apa pun
- Dampak ke skor: tetap `ADAPT-LIGHT` 53/100 (sudah rendah); banner wajib ditulis sendiri.
- Catatan implementasi: komponen banner tidak ada di demo; yang ada hanya fallback SW. Jangan menganggap #62 memberi UI banner siap pakai.

### #60 Skeleton — audiocn-ui/Skeleton
- URL: **URL-NOT-FOUND**. Audiocn tidak mempublikasikan halaman `skeleton` (sitemap 54 item docs tanpa slug skeleton), dan `registry.json` juga tidak memuat item `skeleton` (sesuai VERIFIED).
- Klaim statis: `AS-IS` 87/100
- Teramati: —
- Runtime verdict: **BLOCKED** — tidak ada demo; komponen di situs sumber hanya 13 baris
- Dampak ke skor: tetap `AS-IS` 87/100.
- Catatan implementasi: `animate-pulse` adalah utility Tailwind; aman, tetapi tetap tidak terbukti di browser.

### Ringkasan R4

| # | Komponen | Runtime |
|---|---|---|
| 61 | sonner Toaster | BLOCKED (docs DNS mati) |
| 17/30 | FluentEmoji | CONFIRMED — CDN ok di Slow 3G, tanpa fallback offline |
| 77 | useWakeLock | CONFIRMED — `Wake Lock is active!` |
| 92 | useAudioRecorder | BLOCKED (tanpa demo) |
| 69 | NotificationSubscriptionStatus | BLOCKED / URL-NOT-FOUND |
| 62 | offline banner | REFUTED — demo tidak punya banner |
| 60 | skeleton | BLOCKED / URL-NOT-FOUND |

Temuan khusus R4: emoji 3D **bergantung CDN** (`registry.npmmirror.com`) dan **jatuh tanpa emoji**
saat offline (tidak ada fallback native); wake lock berhasil di HTTPS lewat gesture; "offline
banner" pada sumber #62 ternyata hanya Service Worker cache, bukan banner visual.

---

## Tambahan cakupan penuh (P2) — semua sisa item platform

| # | Sumber/demo yang dicoba | Hasil | Verdict |
|---|---|---|---|
| 40 | `xrblocks.github.io` (landing) | Halaman hidup (`share-toast` bg `#000000` r60px); `navigator.vibrate` ada, tetapi haptic `PhoneControllerPage` hanya jalan di sesi WebXR — tidak ada tombol haptic di landing | BLOCKED (butuh sesi XR) |
| 67 | `speakai.vercel.app` | Landing "Dynamic voice acting"; **tidak ada** banner install (butuh event `beforeinstallprompt`); 1 request gagal | BLOCKED (banner tidak dipicu) |
| 70/71/72/79/81/83 | `ntfy.sh` | Landing hidup (kartu `#2B2B2B`, 36 animasi pulse), tetapi semua panel permission/versi/preferences ada di app yang **butuh login** — dilarang kontrak | BLOCKED (butuh akun) |
| 69/73/75/76 | `push-notification-nextjs.vercel.app` | **404** (2 percobaan: root + `/notifications`) | BLOCKED / URL-NOT-FOUND |
| 63/64/65/66/68/74/78/80/82/84 | `next-pwa-serwist.vercel.app` | Demo hanya teks "Next.js With @Serwist": tidak ada antrean offline, halaman fallback, network info, app badge, wake-lock card, bluetooth, atau install prompt | BLOCKED (fitur tidak ada di demo) |
| 90/93 | Pankaj `ai-voice-agent` | Tidak ada URL demo di repo/README | BLOCKED / URL-NOT-FOUND |
| 103/104 | Crowdsense | Tidak ada URL demo; repo Vite tanpa LICENSE | BLOCKED / URL-NOT-FOUND |
| 92 | lobe-tts `useAudioRecorder` | Tanpa demo UI (hook) | BLOCKED |
| 6 | intent date picker | Trigger demo tidak terjangkau (2×) | BLOCKED |
| 55 | kibo Kbd | Tidak ada halaman kbd (5.997 URL sitemap) | BLOCKED |
| 61 | sonner docs | DNS mati; `sonner.vercel.app` situs lain | BLOCKED |

Catatan: `ntfy.sh` membuktikan `navigator.vibrate` tersedia, tetapi aturan "jangan login" membuat
enam item MUI-nya tidak bisa diverifikasi di browser publik.
