# jorisre-react-screen-wake-lock

**Niche:** Hook React tunggal untuk **Screen Wake Lock API**: mencegah layar HP/laptop mati selama halaman aktif (mis. navigasi turn-by-turn, video, sesi baca). Bukan framework — paket kecil yang membungkus `navigator.wakeLock` dengan state, guard double-request, callback lifecycle, dan opsi reacquire saat tab kembali terlihat. Target: developer React yang butuh perilaku ini tanpa menulis plumbing sendiri.

**Stack:** TypeScript, React (hooks), browser Screen Wake Lock API (`WakeLockSentinel`, `WakeLockType`). Ada example app React (Vite-style) dan test berbasis React testing.

**Entry point:** `src/use-wake-lock.ts:13` → `useWakeLock(options)` adalah satu-satunya export inti; contoh pemakaian di `example/src/App.tsx:14-49`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `WakeLockOptions` | `src/use-wake-lock.ts:6-11` | `onError`, `onRequest`, `onRelease`, `reacquireOnPageVisible` |
| `useWakeLock` | `src/use-wake-lock.ts:13-90` | State `released`, ref sentinel, deteksi `isSupported` |
| `request` | `src/use-wake-lock.ts:25-56` | `navigator.wakeLock.request(type)`; tolak jika sudah ada / tidak didukung |
| `release` | `src/use-wake-lock.ts:58-71` | Rilis sentinel; warn jika dipanggil sebelum request |
| `handleVisibilityChange` | `src/use-wake-lock.ts:75-83` | Reacquire lock saat `visibilityState === 'visible'` |
| `onrelease` handler | `src/use-wake-lock.ts:42-47` | Set `released`, panggil `onRelease`, null-kan ref |
| `App` / `handleChange` | `example/src/App.tsx:14-49` | Toggle switch + log request/release/error |

**Alur kerja singkat:**
1. Consumer memanggil `useWakeLock({ onRequest, onRelease, onError })` (`App.tsx:19-34`).
2. Hook menghitung `isSupported` saat render (`use-wake-lock.ts:23`) — tidak reaktif, hanya dicek sekali per render.
3. Aksi user → `request()`; jika `wakeLock.current != null` atau tidak didukung, hanya `console.warn` dan keluar (`:27-37`).
4. Sukses → sentinel disimpan di ref, `onrelease` dipasang, `onRequest` + `setReleased(false)` (`:40-50`).
5. `release()` memanggil `sentinel.release()`; event `onrelease` menormalkan state kembali.
6. Jika `reacquireOnPageVisible`, listener `visibilitychange` dipasang dan dibersihkan di cleanup (`:73-89`).

**Yang menarik / gotcha:**
- `request`/`release` **tidak melempar error** ke pemanggil: kegagalan hanya lewat `onError` atau `console.warn`, jadi UI harus punya fallback sendiri.
- Nilai awal `released` adalah `undefined`, dan komentar `:43` mengakui `sentinel.released` masih eksperimental — state bisa tidak akurat di browser lama.
- `isSupported` dihitung di body hook (bukan state), sehingga SSR/hydration aman tetapi tidak bereaksi jika API muncul belakangan.
- Test ada (`test/use-wake-lock.test.tsx`, locator dari blast radius; rentang baris tidak muncul di output), menutup `request`, `release`, dan `handleVisibilityChange`; ini paket kecil yang justru cukup teruji.
- `reacquireOnPageVisible` memanggil `request` yang menangkap error sendiri, sehingga `try/catch` di `:77-81` praktis tidak pernah menangkap apa pun.

**Relevansi untuk Family Travel Co-Pilot:** Adopsi langsung untuk mode navigasi/itininerary "layar jangan mati" di perjalanan; 90 baris, tanpa dependency. Perlu ditambah state UI untuk membedakan "tidak didukung" vs "gagal request".
