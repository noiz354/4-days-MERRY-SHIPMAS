# taherfattahi-VebkoArRemoteAssistance

**Niche:** Aplikasi Android "AR remote assistance": teknisi lapangan menunjukkan panel/perangkat lewat kamera, dan ahli jarak jauh melihat video live, menggambar anotasi, sambil berbicara (WebRTC 1:1). Lapisan AR memakai Vuforia untuk menandai area panel (mis. `VOutA`, `COutA`, `AUXDC`) pada image target, sehingga anotasi menempel pada perangkat fisik. Target: dukungan teknis industri (listrik/elektronik).

**Stack:** Java + Android SDK; **libwebrtc di-vendor sebagai source** (`libwebrtc/src/main/java/org/webrtc/*`), modul `rtc-meeting` (wrapper WebRTC), Vuforia SDK (`vuforia/`), Firebase (FCM + RTDB untuk signaling), Socket.IO client, SQLite lokal.

**Entry point:** `app/src/main/java/ir/vebko/www/vebkoarremoteassistance/SplashScreen.java` → `NodejsActivity` (home/kontak). Sesi panggilan: `rtc-meeting/.../WebRTCManager.java:25`. AR view: `vuforia/ImagePlayback.java:60`.

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `WebRTCManager` | `rtc-meeting/src/main/java/com/dds/webrtclib/WebRTCManager.java:25` | orkestrasi call; 10 caller (activity, WebrtcUtil, JavaWebSocket) |
| `PeerConnectionHelper` | `rtc-meeting/.../PeerConnectionHelper.java:53-118` | factory, local stream, ICE server builder, role Caller/Receiver |
| `IWebSocket` | `rtc-meeting/.../ws/IWebSocket.java:9` | abstraksi signaling; dipakai manager + peer helper |
| `NodejsActivity` | `app/.../nodejs/NodejsActivity.java:53` | hub fitur; `getProfileFromServer:428`, `addProfileToServer:570` |
| `WebrtcUtil` | `app/.../nodejs/WebrtcUtil.java:26` | jembatan FCM → WebRTCManager (dipakai receiver answer/decline) |
| `DrawingView` | `app/.../vuforia/DrawingView.java:18-46` | kanvas anotasi (Path+Paint), titik disimpan `listOfListsPoints` |
| `ImagePlaybackRenderer` | `app/.../vuforia/ImagePlaybackRenderer.java:78-86` | peta rectangle area panel pada target Vuforia |

**Alur kerja singkat:**
1. `PeerConnectionHelper` membangun `PeerConnectionFactory`, kamera 960x540@30 H264 (`PeerConnectionHelper.java:59-64`), ICE servers dari `MyIceServer[]` (`:108-117`).
2. Signaling: `IWebSocket` (Socket.IO) + FCM untuk undangan/terima/tolak (`fcm/HandleAnswerReceiver`, `HandleDeclineReceiver` → `WebrtcUtil`).
3. `onRemoteJoinToRoom` (`PeerConnectionHelper.java:153-161`) membuat `Peer` dan menambah local stream → offer/answer/ICE.
4. Ahli menggambar di `DrawingView`; titik (`listOfListsPoints`, `DrawingView.java:22`) dikirim ke sisi lain.
5. Vuforia `ImagePlaybackRenderer` memetakan rectangle panel (`:83-86`) agar anotasi selaras dengan perangkat nyata.

**Yang menarik / gotcha:**
- **Tidak ada test sama sekali** di seluruh simbol inti (semua "no tests found within 3 caller hops") — sangat rapuh untuk produk lapangan.
- Folder `nodejs/` adalah sisa backend Node lama; kini signaling lewat Firebase/Socket.IO dalam satu activity besar (`NodejsActivity`, 8 caller) — penamaan menyesatkan.
- `libwebrtc` di-vendor penuh (ratusan file `org.webrtc`) → build berat, upgrade manual; versi WebRTC terkunci di repo.
- Logika AR bergantung pada koordinat hardcoded di renderer (`Rectangle(546,849,909,916)`, `:83`) — hanya cocok untuk satu layout image target.

**Relevansi untuk Family Travel Co-Pilot:** Abaikan Vuforia dan vendored libwebrtc; tiru pola role Caller/Receiver + abstraksi `IWebSocket` bila perlu "live share trip"; jangan tiru activity monolitik.
