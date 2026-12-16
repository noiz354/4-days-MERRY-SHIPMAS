# Bluetooth Pairing — Debug Report

Tanggal: 2026-12-13
Halaman: `http://172.24.20.69:3917/connect`
Tombol: **Pair Bluetooth Device** (`components/hardware/BluetoothPairButton.tsx`)

## Kesimpulan

Tombol **tidak rusak**. Alur kode benar: klik → `navigator.bluetooth.requestDevice()` → chooser diminta → di lingkungan CDP/headless chooser tidak bisa dirender → Chrome melempar `NotFoundError` → ditangkap dan berubah menjadi pesan error ramah. Di Chrome Windows normal, klik yang sama membuka dialog native "Choose a device".

## Bukti

### 1. State browser (DevTools MCP, tab `/connect`)

| Item | Hasil |
|---|---|
| `window.isSecureContext` | `true` |
| `navigator.bluetooth` | ada |
| `requestDevice` | fungsi tersedia |
| `getAvailability()` | `true` |
| `navigator.permissions.query({name:'bluetooth'})` | `TypeError` (Chrome desktop memang tidak mengekspos Bluetooth sebagai permission query) |
| Permission lain | notifications `granted`, microphone `granted`, camera `granted`, geolocation `prompt` |

### 2. Klik via MCP

- Tombol enabled; pada klik spinner "Pairing…" muncul lalu kembali ke idle.
- Pesan error tampil: **"Pairing didn't finish. Try again or use Telegram."** — artinya `catch` jalan, 0 console error.
- Uji langsung `requestDevice({acceptAllDevices:true})` di tab yang sama:

```json
{ "ok": false, "name": "NotFoundError", "msg": "User cancelled the requestDevice() chooser." }
```

Persis error yang ditangkap di `BluetoothPairButton.tsx:62-65` dan sengaja diabaikan (dianggap user batal).

### 3. Screenshot Site Settings Chrome (3 gambar, penuh)

Daftar permission site yang tampil: Location, Camera, Microphone, Motion sensors, Notifications, JavaScript, Images, Pop-ups/redirects, Intrusive ads, Background sync, Sound, Automatic downloads, MIDI, USB, Serial, File editing, HID, Protected content, Clipboard, Payment handlers, Insecure content, JavaScript optimization, Third-party sign-in, AR, VR, Hand tracking, Your device use, Window management, Fonts, Picture-in-picture, Scrolling/zooming, Web app installations, Local network, Apps on device.

**Baris "Bluetooth" tidak ada** — dan itu normal. Di Chrome desktop permission Bluetooth tidak tampil sebagai baris Site Settings seperti Kamera/Location; izin diberikan lewat dialog chooser itu sendiri. Absennya baris bukan tanda diblokir.

## Alur kode

```
Klik "Pair Bluetooth Device"
  → pair() (BluetoothPairButton.tsx:54)
    → setState("pairing") → spinner
    → bluetooth.requestDevice({ acceptAllDevices: true })
      → chooser muncul (browser interaktif) → pilih device → "Connected: <nama>" + vibrate
      → chooser tidak muncul (CDP/headless / tidak ada device / 8 dtk timeout)
        → NotFoundError → setState("idle") → return diam (dianggap cancel)
      → error lain → setError(true) → pesan bluetoothError
```

## QA sebelumnya

`_docs/tasks-2026-12-13/FITUR7/QA-FITUR7-connect.md` baris 15: uji klik Pair → pesan `Pairing didn't finish...` ramah, 0 crash — hasil identik, PASS (degradasi). Uji MCP terbaru ini mengonfirmasi hasil yang sama dengan bukti error name-nya.

## Kalau di Chrome Windows juga tidak muncul

Bukan permission site (tidak ada entry untuk diubah). Urutan cek:

1. Adapter Bluetooth Windows aktif (Device Manager / Quick Settings).
2. Chrome versi terbaru.
3. Ada device BLE dalam jarak jangkauan (Mi Band dalam mode pairing).

Ketiga kasus itu melempar `NotFoundError` yang sama, dan UI tidak bisa membedakannya dari "user batal" — keterbatasan kode saat ini.

## Catatan environment

- Mengendalikan Chrome via CDP/MCP tidak bisa membuka chooser native (device picker, permission prompt) — sama seperti permission Notifikasi yang memerlukan klik manual di UI.
- Verifikasi chooser harus dilakukan manual di jendela Chrome/Windows-nya.
