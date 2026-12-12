# Grup F — PWA, Platform, Notifikasi

Ruang lingkup: layar 11 (Settings & Hardware Sync) dan seluruh state offline, install prompt,
permission prompt, badge status, update banner, wake lock. Sumber kebenaran: kode di `adopt/`.
Repo yang dibedah: `smarts-uz-js-next-pwa-serwist`, `bentwnghk-speakAI`,
`jorisre-react-screen-wake-lock`, `david-randoll-push-notification-nextjs`,
`web-push-libs-web-push`, `binwiederhier-ntfy`.

## Versi & lisensi repo sumber

| Repo | next | react | tailwindcss | motion | Lisensi | Bukti |
|---|---|---|---|---|---|---|
| smarts-uz-js-next-pwa-serwist | 14.2.26 | 18.3.1 | 4.0.12 | tidak dipakai | MIT di package.json, **tanpa file LICENSE** | `adopt/smarts-uz-js-next-pwa-serwist/package.json#L51-L63` |
| bentwnghk-speakAI | ^15.0.0 | ^19.0.0 | ^4.0.0 | ^12.38.0 | Apache-2.0 | `adopt/bentwnghk-speakAI/package.json#L40-L65`, `adopt/bentwnghk-speakAI/LICENSE#L1` |
| jorisre-react-screen-wake-lock | — (library) | peer ^16.8–^19 | — | — | MIT | `adopt/jorisre-react-screen-wake-lock/package.json#L60`, `adopt/jorisre-react-screen-wake-lock/LICENSE#L1` |
| david-randoll-push-notification-nextjs | 16.3.1 | 19.2.8 | ^4 | tidak dipakai | MIT | `adopt/david-randoll-push-notification-nextjs/package.json#L13-L26`, `adopt/david-randoll-push-notification-nextjs/LICENSE#L1` |
| web-push-libs-web-push | — (Node lib) | — | — | — | MPL-2.0 | `adopt/web-push-libs-web-push/package.json#L27`, `adopt/web-push-libs-web-push/LICENSE#L1-L5` |
| binwiederhier-ntfy (web/) | — (Vite SPA) | latest | tidak dipakai (MUI 9) | tidak dipakai | GPL-2.0 / Apache-2.0 | `adopt/binwiederhier-ntfy/web/package.json#L21-L50`, `adopt/binwiederhier-ntfy/LICENSE#L1`, `adopt/binwiederhier-ntfy/LICENSE.GPLv2#L1` |

Catatan kompatibilitas: hanya `david-randoll-push-notification-nextjs` yang sudah Next 16 + React 19.2
+ Tailwind 4. `smarts-uz-js-next-pwa-serwist` masih Next 14 + React 18 dan **tidak punya file LICENSE**
(maksimal ADAPT, tidak boleh AS-IS). `bentwnghk-speakAI` Tailwind 4 + React 19 + motion 12 (cocok dengan
target motion 12, bukan 13). `binwiederhier-ntfy` memakai MUI 9 tanpa Tailwind sama sekali.

## Bukan UI (tidak dinilai sebagai komponen visual)

| Kebutuhan | Isi kode | Bukti | Dipakai untuk |
|---|---|---|---|
| Registrasi service worker Serwist | `new Serwist(...)` + `addEventListeners()` | `adopt/smarts-uz-js-next-pwa-serwist/app/sw.ts#L11-L34` | memasang precache + fallback `/offline`; tidak punya tampilan |
| Registrasi SW + update hook | `registerSW()` memanggil `serwist.messageSkipWaiting()` setelah `confirmUpdate()` | `adopt/smarts-uz-js-next-pwa-serwist/lib/registerServiceWorker.ts#L3-L27` | logika update; `confirmUpdate` dideklarasikan tanpa implementasi di repo |
| Serwist minimal speakAI | `precacheEntries`, `skipWaiting`, `clientsClaim` | `adopt/bentwnghk-speakAI/src/sw/index.ts#L10-L16` | cache saja; tidak ada UI update/offline |
| Kirim push dari server | `sendNotification`, `generateVAPIDKeys`, `encrypt` | `adopt/web-push-libs-web-push/src/index.js#L3-L13`, `adopt/web-push-libs-web-push/src/web-push-lib.js#L16` | backend/pengiriman; nol elemen UI |
| Ambil subscription + permission | `registerAndSubscribe`, `Notification.requestPermission()` | `adopt/david-randoll-push-notification-nextjs/src/notifications/NotificationPush.ts#L36-L64` | API yang menggerakkan tombol di bawah, bukan tampilan |
| Notifier ntfy | `showNotification`, `maybeRequestPermission`, `iosSupportedButInstallRequired` | `adopt/binwiederhier-ntfy/web/src/app/Notifier.js#L13-L163` | API notifikasi; tampilan ada di `Navigation.jsx` |

## Layar 11 — Settings & Hardware Sync

### Layar 11 — Baris toggle settings (label + deskripsi + kontrol)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L342-L364` (`WebPushEnabled`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L192-L198` (baris `Label` + `Switch`, ADAPT: JSX inline di dalam halaman, harus diekstrak jadi komponen); `adopt/bentwnghk-speakAI/src/components/settings-dialog.tsx#L43-L59` (ADAPT: `useUserSettings` diganti) |
| Dependency | `@mui/material` 9, `react-i18next` (ntfy); atau `@radix-ui/react-switch` + `@/components/ui/switch` (smarts-uz) |
| Versi | ntfy: React latest, MUI 9, tanpa Tailwind. smarts-uz: Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | ntfy GPL-2.0 (`LICENSE.GPLv2#L1`) + Apache-2.0 (`LICENSE#L1`); smarts-uz MIT tanpa file LICENSE |
| Catatan integrasi | `WebPushEnabled` memakai `Pref` + `Select` MUI. Untuk target Tailwind 4, ganti `Select` jadi `Switch` dan `Pref` jadi baris `flex items-center justify-between`; `prefs.setWebPushEnabled` diganti state settings. Alternatif smarts-uz sudah memakai `Switch` shadcn tetapi masih React 18. |

### Layar 11 — Panel settings bergrup (kartu Notifications/Appearance)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L70-L99` (`Preferences`, `Notifications`) |
| Alternatif | `adopt/bentwnghk-speakAI/src/components/settings-dialog.tsx#L27-L82` (`SettingsDialog`, ADAPT: dialog, bukan halaman; isi hanya tema + bahasa) |
| Dependency | `@mui/material` (ntfy); `@radix-ui/react-dialog`, `@radix-ui/react-select` (speakAI) |
| Versi | ntfy React latest/MUI 9; speakAI Next 15 / React 19 / Tailwind 4 |
| Lisensi | GPL-2.0/Apache-2.0 (ntfy); Apache-2.0 (speakAI) |
| Catatan integrasi | Struktur `Card` + `PrefGroup` bisa ditiru, tetapi seluruh child MUI harus ditulis ulang dengan Tailwind. `SettingsDialog` speakAI paling dekat ke target (Tailwind 4, React 19) tetapi belum punya baris notifikasi/hardware. |

### Layar 11 — Badge status koneksi (online/offline + kualitas)
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/network-info/components/NetworkInfo.tsx#L123-L240` (`NetworkInfo`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68` (kartu status tunggal, ADAPT-LIGHT); `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L297-L314` (`SubscriptionItem`, ADAPT: spinner `CircularProgress` saat state `Connecting`) |
| Dependency | `lucide-react`, `@/components/ui/{card,badge,progress,alert,button}` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT di `package.json#L5`, tanpa file LICENSE — verdict tidak boleh AS-IS |
| Catatan integrasi | Hanya import path + tema; `navigator.connection` perlu guard karena tidak ada di Safari/Firefox. Untuk baris settings cukup ambil blok `Connection Status` (L146-L185) dan buang kartu detail. |

### Layar 11 — Tombol pairing + status perangkat terhubung
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L261-L316` (`scanDevices`/`connectToDevice`/`disconnectDevice` + tombol `Scan for Devices`, `Connect`, `Disconnect`) |
| Alternatif | `adopt/shadcn-ui-ui/apps/v4/app/(app)/(root)/cards/qr-connect.tsx#L33-L60` (`QrConnect`, ADAPT-LIGHT: QR statis dari array `qrCells`, tanpa logika pairing; repo Tailwind 3.4.18); `adopt/google-xrblocks/samples/phone_companion/phone.html#L219-L247` (form "Pairing code" 4 karakter, ADAPT: HTML vanilla, bukan React) |
| Dependency | Web Bluetooth (`navigator.bluetooth.requestDevice`), `lucide-react`, kartu/alert/button shadcn |
| Versi | web-bluetooth: Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12; shadcn-ui-ui Tailwind 3.4.18; xrblocks Apache-2.0, non-React |
| Lisensi | smarts-uz MIT tanpa file LICENSE; shadcn-ui-ui MIT (`LICENSE.md#L1`); google-xrblocks Apache-2.0 (`LICENSE#L1`) |
| Catatan integrasi | Ini picker BLE generik (`acceptAllDevices: true`), bukan pairing kode/QR domain. Ganti `GENERIC_SERVICES`/`CHARACTERISTICS` dengan service alat target, dan tambah input kode pairing dari `google-xrblocks/samples/phone_companion/phone.html`. Status terhubung sudah ada: `CheckCircle2`/`XCircle` di `page.tsx#L287-L292`. |

### Layar 11 — Kartu info perangkat (baterai, servis, karakteristik)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L330-L399` (`Device Information`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L142-L153` (baris `Battery Level` + `Progress`, ADAPT-LIGHT jika hanya baris ini) |
| Dependency | `navigator.getBattery` (non-standar, Chromium), `Progress`, kartu shadcn |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | `getBattery` tidak ada di Safari/Firefox; render baris hanya bila `batteryLevel !== null`. Data servis/karakteristik bergantung pada service UUID alat yang sebenarnya. |

### Layar 11 — Alert "install dulu" untuk notifikasi (sidebar)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L415-L423` (`NotificationIOSInstallRequiredAlert`) |
| Alternatif | `adopt/david-randoll-push-notification-nextjs/src/components/IosInstallGuide.tsx#L9-L49` (kartu panduan penuh, ADAPT-LIGHT) |
| Dependency | `@mui/material` `Alert`/`AlertTitle`/`Typography`, `react-i18next` |
| Versi | React latest / MUI 9 / tanpa Tailwind |
| Lisensi | GPL-2.0 / Apache-2.0 |
| Catatan integrasi | Hanya kerangka alert 3 baris; ganti MUI `Alert` dengan `@/components/ui/alert` Tailwind 4 dan string i18n dengan teks sendiri. |

## State offline

### Offline — Banner/kartu status koneksi persisten
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68` (`NetworkStatus`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/app/features/network-info/components/NetworkInfo.tsx#L146-L185` (kartu status + progress kualitas, ADAPT-LIGHT); `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-sync/components/BackgroundSyncExample.tsx#L298-L300` (badge `Online`/`Offline`, ADAPT) |
| Dependency | `lucide-react` (`Wifi`, `WifiOff`), `@/components/ui/card`, `next/navigation` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT di `package.json#L5`, tanpa file LICENSE |
| Catatan integrasi | `handleOffline` melakukan `router.push("/offline")` (L22-L25) — untuk banner persisten hapus redirect itu dan sisakan state. Tema/`className` saja yang berubah; tidak ada logika yang perlu ditulis ulang. |

### Offline — Halaman fallback penuh saat dokumen gagal dimuat
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/offline/page.tsx#L6-L23` (`OfflinePage`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L55-L65` (varian teks offline, ADAPT-LIGHT) |
| Dependency | `lucide-react`, kartu/button shadcn, `next/link` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | Ganti teks Inggris dan `href="/"`; kelas `bg-neutral-950`/`shadow-neutral-100` adalah tema gelap hard-coded yang perlu disesuaikan token. Halaman ini harus masuk precache SW. |

### Offline — Wiring fallback dokumen di service worker
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/sw.ts#L22-L31` (`fallbacks.entries`, `matcher`) |
| Alternatif | `adopt/binwiederhier-ntfy/web/src/registerSW.js#L8-L45` (update SW tiap jam, ADAPT: Vite `virtual:pwa-register`) |
| Dependency | `serwist` 9.0.12, `@serwist/next` 9.0.12 |
| Versi | smarts-uz Next 14.2.26 / React 18.3.1; ntfy Vite 8 + `vite-plugin-pwa` 2 |
| Lisensi | MIT tanpa file LICENSE (smarts-uz); GPL-2.0 (ntfy) |
| Catatan integrasi | Ubah `swSrc`/`swDest` di `next.config.mjs` dan ganti `url: "/offline"` ke route target; `matcher` hanya untuk `request.destination === "document"`. Ini konfigurasi, bukan komponen visual. |

### Offline — Daftar antrean offline (pending/completed/failed) + tombol sync
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-sync/components/BackgroundSyncExample.tsx#L272-L339` (`BackgroundSyncExample` render), `#L253-L264` (`handleSyncNow`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-fetch/components/DataSyncExample.tsx` (pola fetch saat online, ADAPT) |
| Dependency | IndexedDB, Background Sync API (`SyncManager`), `lucide-react`, kartu/badge/button shadcn |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | Logika antrean (`saveToIndexedDB`, `myQueueName`) khusus upload file; ganti dengan antrean aksi domain. Background Sync tidak ada di Safari — sediakan fallback tombol manual (`Sync When Online`, L292-L296). |

### Offline — Kartu detail koneksi (tipe, downlink, RTT, data saver)
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/network-info/components/NetworkInfo.tsx#L187-L237` (`Connection Details`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx#L36-L68` (versi ringkas, ADAPT-LIGHT) |
| Dependency | Network Information API (`navigator.connection`) |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | `navigator.connection` tidak standar di Safari; blok ini sudah punya guard `isConnectionSupported` (L133-L143). Hanya import path dan label yang berubah. |

## Install prompt (PWA)

### Install — Banner bawah dengan tombol Install + dismiss
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/bentwnghk-speakAI/src/components/install-prompt.tsx#L9-L50` (`InstallPrompt`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/components/PWAInstallPrompt.tsx#L60-L81` (tombol inline, ADAPT-LIGHT: hanya tombol, tanpa banner/dismiss) |
| Dependency | `beforeinstallprompt` + `appinstalled`, `lucide-react`, `@/components/ui/button`, `sonner`, `@/hooks/use-settings` |
| Versi | speakAI Next 15 / React 19 / Tailwind 4 / motion 12.38; smarts-uz Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | Apache-2.0 (`LICENSE#L1`); smarts-uz MIT tanpa file LICENSE |
| Catatan integrasi | `useInstallPrompt` (`adopt/bentwnghk-speakAI/src/hooks/use-install-prompt.ts#L12-L59`) sudah menangani `e.preventDefault()`, `localStorage` dismiss, dan `display-mode: standalone`. Ganti `useUserSettings().t.install.*` (L11, L18-L19, L29-L31, L36) dengan teks sendiri; `animate-in slide-in-from-bottom-4 fade-in` butuh `tw-animate-css` di Tailwind 4. |

### Install — Kartu panduan Add to Home Screen iOS
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/david-randoll-push-notification-nextjs/src/components/IosInstallGuide.tsx#L9-L49` (`IosInstallGuide`) |
| Alternatif | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L415-L423` (alert ringkas, ADAPT) |
| Dependency | `next/image`, aset `/ios-pwa/pwa_ios.jpg` |
| Versi | Next 16.3.1 / React 19.2.8 / Tailwind 4 |
| Lisensi | MIT (`LICENSE#L1`) |
| Catatan integrasi | Satu-satunya perubahan: `src` gambar (L42) menunjuk aset yang harus ikut disalin, dan teks Inggris diganti. `next/image` dengan `width/height 10000` valid tetapi boros; lebih baik `fill`. |

### Install — Deteksi "sudah terinstall" dan tombol install inline
| | |
|---|---|
| Verdict | ADAPT-LIGHT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/components/PWAInstallPrompt.tsx#L12-L81` (`PWAInstallPrompt`) |
| Alternatif | `adopt/bentwnghk-speakAI/src/hooks/use-install-prompt.ts#L18-L58` (hook, ADAPT) |
| Dependency | `matchMedia("(display-mode: standalone)")`, `@/components/ui/button`, `lucide-react` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | Tidak memanggil `preventDefault()` sehingga banner bawaan browser tetap muncul (komentar L20-L21). `deferredPrompt` bertipe `any`; ganti tipe bila strict. `animate-pulse` pada tombol perlu diganti animasi halus. |

## Permission prompt & push notification

### Notifikasi — Alert permission diminta + tombol aktifkan
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L384-L398` (`NotificationPermissionRequired`) |
| Alternatif | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L33-L42` (tombol subscribe, ADAPT) |
| Dependency | `@mui/material` `Alert`, `notifier.maybeRequestPermission()` |
| Versi | React latest / MUI 9 / tanpa Tailwind |
| Lisensi | GPL-2.0 / Apache-2.0 |
| Catatan integrasi | Permission harus diminta di dalam klik (lihat alasan gesture Safari di `NotificationPush.ts#L39-L48`). Ganti `Alert` MUI dengan `@/components/ui/alert`, tombol `Button` Tailwind, dan `dismissNotificationAlert` (L410-L413) dengan state sendiri. |

### Notifikasi — Alert permission ditolak (arahkan ke setelan browser)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L400-L408` (`NotificationPermissionDeniedAlert`) |
| Alternatif | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L17-L21` (teks merah, ADAPT) |
| Dependency | `@mui/material` `Alert` |
| Versi | React latest / MUI 9 / tanpa Tailwind |
| Lisensi | GPL-2.0 / Apache-2.0 |
| Catatan integrasi | Alert tanpa tombol karena browser tidak bisa membuka setelan izin; pertahankan. Ganti komponen MUI dan string i18n. |

### Notifikasi — Kartu status langganan + tombol Subscribe
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/david-randoll-push-notification-nextjs/src/components/NotificationSubscriptionStatus.tsx#L6-L54` (`NotificationSubscriptionStatus`) |
| Alternatif | `adopt/binwiederhier-ntfy/web/src/components/Preferences.jsx#L342-L364` (toggle web push, ADAPT) |
| Dependency | `useNotification` context (`src/notifications/useNotification.tsx#L29-L112`), `web-push` untuk server |
| Versi | Next 16.3.1 / React 19.2.8 / Tailwind 4 |
| Lisensi | MIT (`LICENSE#L1`) |
| Catatan integrasi | Status terikat `isSubscribed`, bukan `isGranted` (alasan di L44-L45). Tombol memanggil `handleSubscribe` yang menjalankan `Notification.requestPermission()` lalu `pushManager.subscribe` (`NotificationPush.ts#L54-L59`). Butuh `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. Ganti kelas `bg-white`/`gray-*` dengan token tema. |

### Notifikasi — Pesan browser tidak mendukung / konteks tidak aman
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/david-randoll-push-notification-nextjs/src/components/UnsupportedNotificationMessage.tsx#L4-L40` (`UnsupportedNotificationMessage`) |
| Alternatif | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L425-L450` (dua alert: browser & konteks, ADAPT) |
| Dependency | `getUnsupportedReason()` (`src/notifications/NotificationPush.ts#L23-L26`) |
| Versi | Next 16.3.1 / React 19.2.8 / Tailwind 4 |
| Lisensi | MIT (`LICENSE#L1`) |
| Catatan integrasi | Membedakan `insecure-context` (HTTP/LAN) dari browser tua — pertahankan percabangan L10-L24. Hanya warna/teks yang perlu disesuaikan tema. |

### Notifikasi — Panduan khusus Brave (push service nonaktif)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/david-randoll-push-notification-nextjs/src/components/BraveGoogleServicesGuide.tsx#L12-L85` (`BraveGoogleServicesGuide`) |
| Alternatif | tidak ada padanan di repo lain |
| Dependency | `navigator.clipboard`, deteksi Brave (`src/notifications/BrowserDetection.ts#L15-L33`) |
| Versi | Next 16.3.1 / React 19.2.8 / Tailwind 4 |
| Lisensi | MIT (`LICENSE#L1`) |
| Catatan integrasi | `brave://settings/privacy` tidak bisa dibuka dari halaman, jadi disediakan tombol Copy (L15-L24). `isPushServiceError` mencocokkan `/push service error|Registration failed/i`; jangan longgarkan ke semua error. Warna `orange-*` perlu token. |

### Notifikasi — Banner versi baru tersedia + tombol Refresh
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L452-L466` (`VersionUpdateBanner`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/lib/registerServiceWorker.ts#L10-L19` (hook `waiting` + `confirmUpdate`, API tanpa UI) |
| Dependency | `useVersionChangeListener` (`src/components/hooks.js`), `@mui/material` `Alert` |
| Versi | React latest / MUI 9 / tanpa Tailwind |
| Lisensi | GPL-2.0 / Apache-2.0 |
| Catatan integrasi | `window.location.reload()` polos; untuk SW gunakan `registration.waiting.postMessage({type:"SKIP_WAITING"})`. `registerServiceWorker.ts` smarts-uz memanggil `confirmUpdate` yang tidak pernah didefinisikan — jangan disalin apa adanya. |

### Notifikasi — Kontrol App Badge (set/clear)
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/badge/components/BadgeApiExample.tsx#L34-L100` (`BadgeApiExample`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/public/badge-sw.js` (handler `SET_BADGE` di SW) |
| Dependency | `navigator.setAppBadge` / `clearAppBadge` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | Ini panel demo (input angka + dua tombol), bukan badge visual di UI. Logika `postMessage({type:"SET_BADGE"})` bisa dipakai; UI badge sebenarnya harus dibuat sendiri. |

## Wake lock (layar 11 / fase fokus)

### Wake lock — Hook logika request/release
| | |
|---|---|
| Verdict | AS-IS |
| Sumber | `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts#L13-L99` (`useWakeLock`) |
| Alternatif | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L68-L99` (implementasi inline, ADAPT) |
| Dependency | `@types/dom-screen-wake-lock`; peer React 16.8–19 |
| Versi | library murni, tanpa Next/Tailwind; peer React mencakup 19 (`package.json#L60`) |
| Lisensi | MIT (`LICENSE#L1`) |
| Catatan integrasi | Bukan komponen visual. `reacquireOnPageVisible` (L73-L91) menangani wake lock yang dilepas browser saat tab disembunyikan. Tidak ada styling sama sekali. |

### Wake lock — Kartu status + tombol aktif/nonaktif + auto-release
| | |
|---|---|
| Verdict | ADAPT |
| Sumber | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L119-L220` (`ScreenWakeExamle`) |
| Alternatif | `adopt/jorisre-react-screen-wake-lock/example/src/App.tsx#L14-L64` (toggle + log, ADAPT: contoh Vite tanpa Tailwind) |
| Dependency | `navigator.wakeLock.request("screen")`, `Switch`, `Progress`, `Alert` |
| Versi | Next 14.2.26 / React 18.3.1 / Tailwind 4.0.12 |
| Lisensi | MIT tanpa file LICENSE |
| Catatan integrasi | Sudah memuat status badge (L131-L140), tombol request/release (L163-L181), dan baris `Switch` auto-release (L192-L198). Ganti tipe `WakeLockSentinel` lokal dengan `@types/dom-screen-wake-lock`, dan tangani `visibilitychange` seperti hook jorisre. |

## Micro-interaction

| Micro-interaction | Sumber | Trigger | Durasi/easing | Reduced-motion | Haptic |
|---|---|---|---|---|---|
| Banner install masuk dari bawah | `adopt/bentwnghk-speakAI/src/components/install-prompt.tsx#L23` | `showPrompt` jadi true | `duration-300`, `animate-in slide-in-from-bottom-4 fade-in` (Tailwind, tanpa easing eksplisit) | tidak ada guard | tidak ada |
| Tombol install berdenyut | `adopt/smarts-uz-js-next-pwa-serwist/components/PWAInstallPrompt.tsx#L75` | tombol tampil | `animate-pulse` (CSS default) | tidak ada guard | tidak ada |
| Spinner status connecting | `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L306-L308` | `subscription.state === ConnectionState.Connecting` | `CircularProgress` MUI (indeterminate) | mengikuti MUI | tidak ada |
| Umpan balik Copy panduan Brave | `adopt/david-randoll-push-notification-nextjs/src/components/BraveGoogleServicesGuide.tsx#L15-L24` | klik Copy | label balik ke "Copy" setelah `2000` ms | tidak ada guard | tidak ada |
| Transisi status wake lock | `adopt/smarts-uz-js-next-pwa-serwist/app/features/screen-wake-lock/components/ScreenWakeExamle.tsx#L131-L140` | `isActive` berubah | tanpa transisi (className berganti langsung) | tidak ada guard | tidak ada |

Tidak ada `navigator.vibrate` di seluruh komponen install/permission/offline pada enam repo ini;
satu-satunya pemakaian ada di halaman demo `smarts-uz-js-next-pwa-serwist/app/features/vibration/components/VibrationExample.tsx#L25-L45`.

## SEARCH_ONLINE

Tidak ada item SEARCH_ONLINE di grup ini. Semua kebutuhan layar 11 dan state offline punya
kandidat nyata di `adopt/`:

| Kebutuhan | Sumber pengganti | Catatan |
|---|---|---|
| Tombol pairing | `adopt/smarts-uz-js-next-pwa-serwist/app/features/web-bluetooth/page.tsx#L261-L316` | picker BLE + Connect/Disconnect |
| Input kode pairing | `adopt/google-xrblocks/samples/phone_companion/phone.html#L219-L247` | form 4 karakter, non-React |
| QR pairing | `adopt/shadcn-ui-ui/apps/v4/app/(app)/(root)/cards/qr-connect.tsx#L33-L60` | QR statis, bukan generator |
| Antrean offline | `adopt/smarts-uz-js-next-pwa-serwist/app/features/background-sync/components/BackgroundSyncExample.tsx#L272-L339` | status pending/completed/failed |
| Badge notifikasi | `adopt/smarts-uz-js-next-pwa-serwist/app/features/badge/components/BadgeApiExample.tsx#L34-L100` | API + panel demo |

## TIDAK DITEMUKAN DI KODE

- Komponen badge notifikasi yang dirender sebagai elemen visual (angka di ikon) di luar ntfy:
  `smarts-uz` hanya punya panel demo API badge. Di ntfy badge angka ada di
  `adopt/binwiederhier-ntfy/web/src/components/Navigation.jsx#L310-L314` (MUI `Badge`).
- Toggle "hardware sync" khusus domain (mis. pairing alat keluarga) — tidak ada di enam repo;
  yang ada hanya picker BLE generik dan form kode pairing dari repo lain di `adopt/`.
- UI antrean offline yang menampilkan jumlah item + tombol retry per item — yang ada hanya daftar
  upload file dengan ikon status, tanpa retry per baris.
- `confirmUpdate()` pada `lib/registerServiceWorker.ts` dideklarasikan tetapi tidak diimplementasikan
  di repo `smarts-uz-js-next-pwa-serwist`, sehingga alur update banner di repo itu tidak lengkap.

## Rekap verdict

- AS-IS: 1
- AS-IS + CLI: 0
- ADAPT-LIGHT: 6
- ADAPT: 16
- SEARCH_ONLINE: 0
- **Total item: 23**
