# cyrildiagne-ar-cutpaste

**Niche:** "AR Cut & Paste" — jembatan antara HP dan desktop: arahkan kamera HP ke layar Photoshop, tahan layar untuk *cut* (objek dipotong dari kamera via salience detection), lepas untuk *paste* (objek ditempel balik ke dokumen Photoshop tepat di posisi kursor/screen point yang dikenali). Targetnya desainer/artis yang butuh memindahkan objek nyata ke kanvas tanpa alat tambahan. Posisinya **demo aplikasi lengkap 3 bagian** (Expo RN client, Flask orchestrator, BASNet service), bukan library.

**Stack:** Expo/React Native + TypeScript (`react-native`, `expo-camera`, `expo-image-manipulator`) · Python 3 + Flask + flask-cors (`PIL`, `numpy`, `screenpoint`, `pyscreenshot`, `requests`) · BASNet (image segmentation) sebagai service eksternal · ExtendScript `script.js` dijalankan via `PhotoshopConnection` (library `photoshop-python-api`/`ps`).

**Entry point:** `app/App.tsx:41` `App()` → UI kamera, `server/src/main.py:29` `app = Flask(__name__)` → tiga route (`/`, `/ping`, `/cut`, `/paste`) di `server/src/main.py:34-114`; server dijalankan `server/src/main.py:186-189`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `App` | app/App.tsx:41-... | ganti gestur tahan/lepas jadi cut/paste |
| `onPressIn` / `onPressOut` | app/App.tsx:135-155 | tahan → `cut()`, lepas → `paste()` |
| `cut` (client) | app/App.tsx:65-100 | ambil foto, kirim ke `/cut`, simpan base64 hasil |
| `paste` (client) | app/App.tsx:102-133 | foto resize 350x700 lalu POST `/paste` |
| `Server` | app/components/Server.tsx:3-57 | base URL hardcoded + `ping/cut/paste` |
| `save` (`/cut`) | server/src/main.py:49-109 | kirim ke BASNet, composite mask, simpan `cut_current.png` |
| `paste` (`/paste`) | server/src/main.py:113-183 | screenshot → `screenpoint.project` → `ps.paste` |
| `ps.paste` | server/src/ps.py:13-29 | translate koordinat layar → dokumen, jalankan ExtendScript |
| `pasteImage` | server/src/script.js:1-19 | copy layer di Photoshop, `translate(x,y)` |

**Alur kerja singkat:**
1. Startup: client `server.ping()` untuk membangunkan service BASNet (app/App.tsx:57, server/src/main.py:39-44).
2. Tahan layar → `onPressIn` → `cut()` ambil gambar kamera (app/App.tsx:135-138).
3. `/cut` menerima jpg, forward ke BASNet, lalu `Image.composite(ref, empty, mask)` memotong background dan menyimpan `cut_current.png` (server/src/main.py:84-98).
4. Lepas layar → `onPressOut` → `paste()` ambil foto baru yang berisi layar Photoshop (app/App.tsx:146-151).
5. `/paste` ambil screenshot desktop, `screenpoint.project(view_arr, screen_arr)` mencari titik tengah view di layar (server/src/main.py:142-154).
6. Koordinat dikirim ke `ps.paste` → ExtendScript menempel layer hasil cut pada dokumen aktif (server/src/main.py:168, server/src/ps.py:21-24).

**Yang menarik / gotcha:**
- Inti triknya bukan AR sungguhan: lokasi target dihitung dengan **template matching** `screenpoint.project` antara foto kamera dan screenshot (server/src/main.py:151-154) — murah, tapi gagal total kalau layar tidak terlihat (`screen not found`, baris 173-183).
- Base URL client hardcoded `http://192.168.1.29:8080` (app/components/Server.tsx:3), jadi hanya jalan di jaringan satu orang; `--photoshop_password` default `123456` di server/src/main.py:20.
- State global lewat file di cwd (`cut_received.jpg`, `cut_mask.png`, `cut_current.png`), bukan storage sungguhan → dua request paralel saling menimpa.
- TODO eksplisit: penskalaan hasil cut dikali 3 secara manual, belum berdasar jarak pandang (server/src/main.py:92-94). Tidak ada test di ketiga komponen.

**Relevansi untuk Family Travel Co-Pilot:** abaikan implementasinya (butuh Photoshop + jaringan lokal). Yang bisa ditiru hanya pola **satu orchestrator Flask yang menyembunyikan model berat di balik HTTP**, relevan bila nanti ada langkah AI (mis. auto-tag foto perjalanan).
