# binwiederhier-ntfy

**Niche:** Server notifikasi pub-sub berbasis HTTP (self-hosted pengganti Pushover/Pushbullet): klien `curl`/CLI mem-`POST` pesan ke sebuah *topic*, dan semua subscriber topic itu menerimanya lewat long-poll JSON, SSE, WebSocket, atau raw stream. Targetnya sysadmin/developer yang butuh alert dari skrip dan aplikasi mobile (Android/iOS memakai Firebase). Ini **server produksi + CLI client** dalam satu repo Go, dengan cluster, auth, attachment S3, dan cache pesan.

**Stack:** Go (module `heckel.io/ntfy/v2`), `urfave/cli/v2` untuk CLI (`main.go:9-11`), SQLite/Postgres untuk message cache (`server/server.go:441-449`), S3 atau filesystem untuk attachment (`server/server.go:452-459`), Firebase, Twilio (`twilio/client.go:30`), Prometheus metrics (`server/server.go:710`). Test ada dan banyak (`server/server_test.go`, `server/topic_test.go`, `user/manager_test.go`).

**Entry point:** `main.go:20-43` → CLI `cmd.New()` lalu `app.Run(os.Args)` (satu binary: server, publish, subscribe, user, dll.). Request HTTP masuk lewat `server/server.go:692` `handle`.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `handle` | `server/server.go:692-713` | Router tunggal: auth → `handleInternal` → error mapping + metrik |
| `handlePublish` | `server/server.go:1239` | Entry publish (header/JSON/body); tolak saat drain `:1107-1109` |
| `handlePublishInternal` | `server/server.go:1106` | Parse body dengan `MessageSizeLimit`, rate limit visitor |
| `handleSubscribeRaw` / `SSE` / `WS` | `server/server.go:1681,1667,1816` | Empat transport subscriber |
| `topic.Publish` | `server/topic.go:129-137` | Sebar pesan live ke subscriber, `Keepalive()` topic |
| `topic.PublishMissed` | `server/topic.go:139+` | Replay dari cache ke klien yang reconnect |
| `subscriber`/`topicSubscriber` | `server/topic.go:54,37` | Antrian per-klien |
| `createMessageCache` | `server/server.go:441-450` | Pilih Nop/Postgres/SQLite/Mem berdasarkan config |
| `createAttachmentStore` | `server/server.go:452-459` | Pilih S3 vs file lokal |
| `execPublish` | `cmd/publish.go:90` | Implementasi CLI `ntfy publish` |
| `NewClient` (cluster/twilio) | `cluster/client.go:42`, `twilio/client.go:30` | Cluster antar-node dan SMS fallback |

**Alur kerja singkat:**
1. `main.go:32` membangun CLI; perintah `serve` menjalankan server HTTP.
2. Setiap request lewat `handle` (`server.go:692`): auth (`maybeAuthenticate:693`) lalu routing.
3. `POST /<topic>` → `handlePublish` → `handlePublishInternal` (`server.go:1106`) membaca body & menulis ke cache (`createMessageCache`).
4. `topic.Publish` (`topic.go:129`) meneruskan ke subscriber yang belum punya pesan itu.
5. Subscriber reconnect → `PublishMissed` (`topic.go:139`) mengirim ulang dari cache sesuai `CacheDuration`.
6. Publish juga memicu Firebase/Twilio untuk push ke app mobile, dan metrik Prometheus.

**Yang menarik / gotcha:**
- Satu `handle` raksasa (`server/server.go:692`) + `handleInternal` — routing manual, bukan `http.ServeMux` modern; semua error dipetakan lewat `errHTTP` (`:715-716`). Konsekuensinya: menambah endpoint = menyentuh file 2000+ baris.
- Ada mode **drain** eksplisit: `s.readOnly.Load()` menolak publish dengan 503 (`server.go:1107-1109`) agar load balancer bisa memindahkan trafik dengan aman. Ini kelas detail operasional yang jarang ada di proyek serupa.
- Abstraksi cache & attachment dipilih sekali di startup dari string config (`s3://` prefix, `server.go:453`) — mendukung "tanpa cache" (`NewNopStore`, `:443`) sebagai mode sah.
- Test tersebar luas dan menandai handler via caller (`server_admin_test.go`, `server_drain_test.go`), jadi blast radius perubahan handler bisa dilacak — kontras dengan repo lain di daftar ini.
- `tools/loadtest/main.go:65-83` adalah load tester bawaan dengan target default 71 RPS "prod average" — indikator beban nyata yang dipertahankan di repo.

**Relevansi untuk Family Travel Co-Pilot:** Tiru **model topic + replay-dari-cache** (`topic.go:129,139`) untuk notifikasi perjalanan (mis. perubahan itinerary) yang harus tetap diterima client yang sempat offline. Juga tiru pola `createMessageCache`/`createAttachmentStore` (pilih backend dari config, sediakan Nop). Jangan tiru router manual-nya.
