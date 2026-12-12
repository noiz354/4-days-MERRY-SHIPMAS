# Batch 4 — No-Auth Room & Realtime

Scope: `adopt/kud-planning-poker` dan `adopt/buildsense-ai-sumi`.
Fokus: alur room tanpa login, identitas, ordering pesan, reconnect/resume, dan apa
yang rusak kalau dua server berdiri di belakang load balancer.

Tidak ada repo di batch ini yang punya `.codegraph/`, jadi `rg` + `read` dipakai
sesuai aturan brief.

---

## kud-planning-poker

**License:** `LICENSE#L1-L3` — MIT License, `Copyright (c) 2026 Erwann Mest`; dikuatkan `package.json#L4` `"license": "MIT"`.

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| framework | `next` **16.4.6** | `package.json#L24` |
| UI runtime | `react` **19.3.1**, `react-dom` **19.3.1** | `package.json#L27-L28` |
| bahasa | `typescript` **^7**, `@types/node` **^26** | `package.json#L36`, `package.json#L43` |
| realtime server | `partyserver` **0.5.10** | `package.json#L25` |
| realtime client | `partysocket` **1.3.0** | `package.json#L26` |
| animasi | `framer-motion` **14.14.0** | `package.json#L22` |
| deploy server | `wrangler` **4.170.0**, `@cloudflare/workers-types` **5.20261129.1** | `package.json#L33`, `package.json#L45` |
| UI kit | `@base-ui/react` 1.9.0, `tailwindcss` ^4, `shadcn` 4.23.1 | `package.json#L18`, `package.json#L42`, `package.json#L41` |
| scripts | `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"party:dev": "wrangler dev"`, `"party:deploy": "wrangler deploy"`, `"test": "vitest run"` | `package.json#L8-L15` |
| runtime CI | `node-version: 26`, `npx tsc --noEmit`, `npm test` | `.github/workflows/ci.yml#L15-L19` |
| Dockerfile / docker-compose | **TIDAK ADA** di repo | daftar file lengkap repo (tidak ada `Dockerfile*`, `docker-compose*`) |
| konfigurasi Worker | `main: party/index.ts`, DO binding `Main` → `PokerRoom`, migrasi `v1` `new_sqlite_classes` | `wrangler.jsonc#L3-L8` |

`next.config.ts` hanya berisi satu hal, dan itu host dev hardcode:
`allowedDevOrigins: ["162.49.165.13"]` (`next.config.ts#L4`).

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `party/index.ts` | 920 | seluruh server class `PokerRoom` + fetch handler |
| `party/connection-params.ts` | 55 | clamp/parse query param koneksi |
| `party/project-state.ts` | 21 | proyeksi vote per-viewer (mask) |
| `party/connection-params.test.ts` | 106 | batas clamp |
| `party/project-state.test.ts` | 127 | aturan masking |
| `src/app/page.tsx` | 526 | landing + create/join room |
| `src/app/room/[id]/page.tsx` | 16 | gate `?name=` |
| `src/app/room/[id]/guest-room.tsx` | 252 | clientId/hostSecret localStorage |
| `src/app/layout.tsx` | 46 | metadata PWA |
| `src/app/manifest.ts` | 33 | manifest route |
| `src/hooks/use-party-room.ts` | 290 | partysocket + message dispatch |
| `src/hooks/use-share-room.ts` | 37 | copy code/link |
| `src/lib/types.ts` | 171 | `RoomState`, `Message` union |
| `src/lib/settings.ts` | 63 | localStorage settings/prune |
| `src/lib/room-code.ts` | 10 | generator kode 6 karakter |
| `src/lib/avatar.ts` | 6 | URL DiceBear |
| `src/lib/constants.ts` | 1 | `VOTE_MASK` |
| `src/lib/session-stats.ts` | 126 | reducer reveal |
| `src/lib/decks.ts` | 57 | preset deck |
| `src/components/room-view.tsx` | 1766 | konsumen state utama |
| `src/components/seat-avatar.tsx` | 166 | presence per kursi |
| `src/components/presence-toasts.tsx` | 120 | toast join/leave |
| `src/components/table-card.tsx` | 104 | kartu + `voteRevision` |
| `src/components/playing-card.tsx` | 70 | kartu tangan |
| `src/components/vote-summary.tsx` | 138 | statistik reveal |
| `src/components/break-overlay.tsx` | 151 | voting break |
| `src/components/onboarding-hints.tsx` | 197 | hint localStorage |
| `scripts/crew.js` | 64 | load test klien (`wss://` + `?clientId=`) |
| `package.json`, `wrangler.jsonc`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `components.json`, `LICENSE`, `.github/workflows/ci.yml` | — | konfigurasi penuh |

Dikecualikan (dan alasannya): `src/components/rage-arena.tsx` (1469 baris, game
canvas 2D — hanya memakai pesan `rage-move`/`snack-*` yang sudah dibaca di
`party/index.ts`), `pixel-pet.tsx`/`pixel-dealer.tsx`/`pixel-plant.tsx`/`pixel-waiter.tsx`
(animasi pixel-art murni, tanpa jaringan), `src/lib/sounds.ts` (WebAudio),
`src/lib/rage-*.ts` (fisika lokal), `src/components/ui/*` (primitif shadcn),
`*.md`/`docs/*` (dilarang sebagai bukti perilaku oleh brief).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

1. **Buat room = murni di browser, tanpa request HTTP.** `handleCreate`
   memanggil `generateRoomCode()`, menulis `localStorage["poker-host-<code>"] =
   crypto.randomUUID()`, lalu `router.push("/room/<code>?name=…&avatar=…")`
   (`src/app/page.tsx#L124-L133`). Tidak ada endpoint pembuatan room.
2. **Kode room 6 karakter**, alfabet `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (tanpa
   I/L/O/0/1), `CODE_LENGTH = 6` (`src/lib/room-code.ts#L1-L8`).
3. **Gate nama:** halaman room me-redirect ke `/?join=<id>` bila `?name=` kosong,
   lalu meneruskan `hostId`, `name`, `avatar` ke `GuestRoom`
   (`src/app/room/[id]/page.tsx#L10-L14`).
4. **Identitas klien:** `clientId` = `localStorage["poker-client-<roomId>"]`,
   dibuat sekali dengan `crypto.randomUUID()` (`src/app/room/[id]/guest-room.tsx#L16-L23`);
   `hostSecret` dibaca dari `localStorage["poker-host-<roomId>"]`
   (`src/app/room/[id]/guest-room.tsx#L35-L39`). Keduanya dikirim sebagai query
   param WebSocket (`src/hooks/use-party-room.ts#L116-L124`).
5. **Koneksi:** `usePartySocket({ host, room: roomId, query: {clientId, name, avatar, hostSecret} })`
   ke `PARTYKIT_HOST` (`src/hooks/use-party-room.ts#L116-L124`), dengan default
   host hardcode (lihat §4).
6. **Server: room = satu Durable Object.** `class PokerRoom extends Server` dengan
   `static options = { hibernate: true }` (`party/index.ts#L96-L97`). Fetch handler
   `routePartykitRequest(request, env, { onBeforeConnect })` (`party/index.ts#L909-L919`).
7. **`onConnect`** mem-parse query (`parseConnectionParams`), menyimpan
   `{clientId, secret, name, avatar}` lewat `conn.setState(...)` agar bertahan saat
   hibernasi (`party/index.ts#L153-L164`), menetapkan host, lalu mem-broadcast
   state penuh ke semua koneksi (`party/index.ts#L193-L209`).
8. **`onMessage`**: satu `switch` atas `Message.type`; setiap mutasi state diikuti
   `this.broadcastState()` di akhir handler (`party/index.ts#L244-L268`,
   `party/index.ts#L767`). Pesan ephemeral (`reaction`, `rage`, `snack-*`,
   `prop-poked`, `cat-strolled`) di-broadcast langsung tanpa mengubah state
   (`party/index.ts#L352-L448`).
9. **Broadcast = snapshot penuh + proyeksi per-koneksi.** `broadcastState()` →
   `projectState(state, conn.state?.clientId)` → `conn.send({type:"state", state})`
   (`party/index.ts#L898-L906`); `projectState` mengganti vote orang lain dengan
   `VOTE_MASK` sebelum reveal (`party/project-state.ts#L8-L20`).
10. **Persistensi:** setiap `broadcastState()` memanggil `persist()` yang menulis
    `{"room": {state, hostSecret}}` ke `this.ctx.storage.put` (`party/index.ts#L891-L906`).
    `onStart` memuat ulang snapshot setelah wake-up (`party/index.ts#L113-L119`).
11. **TTL room 24 jam** lewat alarm DO: `setAlarm(now + 24h)`, dan `onAlarm` hanya
    menghapus key `"room"` bila tidak ada koneksi hidup (`party/index.ts#L62`,
    `party/index.ts#L125-L140`).
12. **Client render:** `onMessage` men-switch tipe pesan; `state` di-`normalizeState`
    agar field baru/absent tidak merusak UI (`src/hooks/use-party-room.ts#L20-L35`,
    `src/hooks/use-party-room.ts#L132-L221`).

```mermaid
flowchart LR
  A["Landing / (client)"] -->|"generateRoomCode() + localStorage poker-host-<code>"| B["router.push /room/<code>?name&avatar"]
  B --> C["RoomPage (server) gate ?name"]
  C --> D["GuestRoom: clientId+hostSecret dari localStorage"]
  D -->|"usePartySocket query clientId,name,avatar,hostSecret"| E["Worker fetch: routePartykitRequest"]
  E --> F["PokerRoom DO instance (1 per room id)"]
  F -->|"onConnect: conn.setState + participants"| F
  F -->|"broadcastState: snapshot penuh, vote di-mask per conn"| D
  F -->|"storage.put('room') tiap broadcast"| G[("DO storage")]
  F -->|"setAlarm +24h, onAlarm hapus 'room' bila kosong"| G
  D -->|"send({type:'vote'|'reveal'|...})"| F
```

**Ordering & konsistensi.** Semua mutasi terjadi di satu instance DO (single-threaded
per object), dan setiap mutasi mengirim ulang seluruh `RoomState`, bukan delta.
Tidak ada sequence number, timestamp, atau `Last-Event-ID`: urutan yang dilihat
klien = urutan snapshot yang dikirim server. Pesan efemeral tidak diurutkan
terhadap snapshot dan boleh hilang tanpa mempengaruhi state.

**Presence.** Join/leave adalah pesan `{type:"presence", event:"join"|"leave"}`
yang dikirim selain snapshot (`party/index.ts#L211-L222`, `party/index.ts#L770-L797`).
`socket` multi-tab dijaga: koneksi kedua untuk `clientId` yang sama tidak
menghapus participant (`party/index.ts#L145-L151`).

**Reconnect.** Tidak ada replay. Klien yang tersambung ulang mendapat snapshot
penuh terbaru dari `onConnect` (`party/index.ts#L193-L209`), tetapi pesan yang
dikirim klien saat socket tertutup tidak di-buffer di kode mana pun
(`send = msg => socket.send(...)`, `src/hooks/use-party-room.ts#L225`).
Status UI hanya "connecting"/"connected"/"reconnecting"
(`src/hooks/use-party-room.ts#L16`, `#L125-L131`), dan banner reconnect muncul di
`src/app/room/[id]/guest-room.tsx#L195-L200`. Participant lama dipertahankan
(karena `existing` dipakai ulang), jadi refresh tidak membuat nama ganda
(`party/index.ts#L169`, `#L197-L206`).

**Identitas host.** Host bukan akun: `hostSecret` adalah bearer token di query
string. Koneksi pertama yang membawa `?hostSecret=<apa saja>` menetapkannya
sebagai secret room (`party/index.ts#L167-L168`), dan semua kontrol host
(`reveal`, `reset`, `set-deck`, `admit`, `clear-history`, …) dicek dengan
`isHost = senderSecret === this.hostSecret` (`party/index.ts#L254`, contoh
penolakan `party/index.ts#L309-L313`).

### 4. Blueprint Adopsi

**Copy-Paste Ready**

- `party/project-state.ts` (21 baris, `projectState`) — proyeksi per-viewer
  (mask vote sendiri vs orang lain) tidak bergantung Cloudflare sama sekali;
  satu-satunya dependensi adalah tipe `RoomState` + konstanta `VOTE_MASK`.
- `party/connection-params.ts` (`clampConnectionUrl`, `parseConnectionParams`) —
  pola membatasi input koneksi (id 128, teks 120) sebelum masuk state.
- `src/lib/room-code.ts` (`generateRoomCode`) + `src/lib/settings.ts`
  (`touchRoom`, `pruneStaleRooms`) — pola room code 6 karakter dan pembersihan
  localStorage 7 hari (`src/lib/settings.ts#L23-L48`).
- `src/app/room/[id]/page.tsx#L9-L15` — pola gate "wajib nama sebelum masuk room".
- `src/app/manifest.ts` — manifest PWA lewat route Next, bukan file statis.

**Perlu Adaptasi**

- Seluruh `party/index.ts` **tidak bisa dipindah apa adanya** ke container Node.
  Bukti ketergantungan Cloudflare: `Server`/`routePartykitRequest` dari
  `partyserver` (`party/index.ts#L1-L7`), `this.ctx.storage.get/put/delete/setAlarm`
  (`party/index.ts#L114-L137`), `this.getConnections()` (`party/index.ts#L146`),
  dan `ExportedHandler<Cloudflare.Env>` (`party/index.ts#L909-L920`). Semua itu
  API Durable Object/Workers; **TIDAK DITEMUKAN DI KODE** adapter Node/`ws`.
  Untuk 1 container Next.js, yang bisa dibawa hanya bentuk state + reducer
  (`party/index.ts` L244-L768) yang harus ditulis ulang di atas `ws` + Postgres
  (atau `LISTEN/NOTIFY`), dengan snapshot penuh per perubahan seperti sekarang.
- `src/hooks/use-party-room.ts#L76-L80` — ganti `usePartySocket` + host
  hardcode dengan client SSE/WebSocket sendiri. `partysocket` tidak dipakai di
  tempat lain.
- Struktur pesan `Message` (`src/lib/types.ts#L91-L171`) bisa dipakai ulang
  sebagai kontrak; transport-nya yang diganti.

**Jebakan / Hidden Dependency / Mismatch**

- **Hardcoded URL produksi**: `PARTYKIT_HOST` default
  `"planning-poker.kud-space.workers.dev"` (dev: `"127.0.0.1:8787"`)
  (`src/hooks/use-party-room.ts#L76-L80`), diulang di `scripts/crew.js#L21-L23`.
- **Hardcoded redirect**: `onRequest()` me-redirect 302 ke
  `https://planning-poker.beansontoast.app` (`party/index.ts#L121-L123`) — request
  HTTP non-WS ke worker tidak pernah dilayani.
- **Hardcoded dev host**: `allowedDevOrigins: ["162.49.165.13"]`
  (`next.config.ts#L4`).
- **Dependency eksternal avatar**: setiap avatar di-render dari
  `https://api.dicebear.com/9.x/pixel-art/svg?...` (`src/lib/avatar.ts#L4`),
  dipanggil di `seat-avatar.tsx#L62` dan `presence-toasts.tsx#L67`. Tanpa
  internet, semua kursi kosong gambarnya.
- **`persist()` tidak di-await** (`void this.ctx.storage.put`, `party/index.ts#L891-L896`).
  State yang di-broadcast bisa lebih baru daripada yang tersimpan bila instance
  mati tepat setelah kirim.
- **Host bisa hilang permanen**: tidak ada jalur "claim host" selain menjadi
  koneksi pertama yang membawa secret (`party/index.ts#L167`). Kalau localStorage
  host terhapus sementara `hostSecret` sudah tersimpan di DO, room tidak punya
  host sampai alarm 24 jam menghapus snapshot (`party/index.ts#L129-L140`).
- **Deny tidak menutup koneksi** (sengaja), jadi klien yang ditolak tetap
  terhubung dan tetap menerima snapshot state penuh (`party/index.ts#L693-L703`,
  `party/index.ts#L256-L262`).
- Klaim riset yang diuji:
  - `VERIFIED` — "room server-nya PartyServer di Cloudflare Workers (WebSocket),
    bukan SSE": transportnya `usePartySocket` (`src/hooks/use-party-room.ts#L116`)
    + `WebSocket` mentah di `scripts/crew.js#L28`.
  - `VERIFIED` — "kode room 6 karakter, no-auth, host secret localStorage,
    `party/index.ts`, PWA manifest" (`_CLAIMS.md` C18): `room-code.ts#L1-L8`,
    `guest-room.tsx#L35-L39`, `party/index.ts#L96`, `src/app/manifest.ts#L3`.
  - `MISMATCH` — riset menyebut "6-**digit** PIN/kode ruangan"
    (`docs/open-source-adoption-research.md` §4.1 poin 3): kode adalah 6
    **karakter** alfanumerik dari alfabet 31 huruf/angka (`room-code.ts#L1-L2`),
    bukan digit.
  - `MISMATCH` — riset menyebut "Framer Motion 12": `package.json#L22` menulis
    `"framer-motion": "14.14.0"`.
  - `MISMATCH` — blueprint riset menyebut `public/manifest.json`:
    **TIDAK DITEMUKAN**; manifest dibuat sebagai route `src/app/manifest.ts`.
  - `MISMATCH` — riset menyebut "Next.js 16 … TypeScript" tanpa versi; aktual
    `typescript: "^7"` (`package.json#L43`).
  - `TIDAK DITEMUKAN DI KODE` — mekanisme resume/replay pesan (`Last-Event-ID`
    atau antrean kirim). Satu-satunya pemulihan adalah snapshot penuh di
    `onConnect` (`party/index.ts#L193-L209`).

**Failure modes kalau 2 server di belakang load balancer**

1. **State terbelah total.** Otoritas state adalah field instance
   `private state: RoomState` (`party/index.ts#L99`) plus snapshot di
   `ctx.storage` milik DO itu. Dua proses Node = dua salinan memori; `broadcastState()`
   hanya mengiterasi `this.getConnections()` milik proses sendiri
   (`party/index.ts#L898-L906`). Klien di server A tidak pernah melihat vote
   klien di server B, dan dua host bisa "menang" bersamaan.
2. **Persistensi bentrok.** `storage.put("room", …)` menulis seluruh snapshot
   (last-write-wins, tanpa versi/ETag) (`party/index.ts#L891-L896`). Dua writer
   akan saling menimpa; reload `onStart` (`party/index.ts#L113-L119`) bisa
   memunculkan state dari proses lain.
3. **Alarm/TTL ganda.** `setAlarm` + `onAlarm` menghapus key saat ruangan
   dianggap kosong (`party/index.ts#L125-L140`); pengecekan "kosong" hanya melihat
   koneksi lokal, jadi instance yang tidak punya koneksi akan menghapus room
   milik instance lain.
4. **Rate limit per-koneksi tidak berlaku lintas proses.** `lastReactionAt`,
   `lastRageAt`, `eatenSnacks` adalah `Map`/`Set` di memori instance
   (`party/index.ts#L101-L109`); dedup "first claim wins" untuk snack
   (`party/index.ts#L429-L447`) dan throttle 250/150/30/400/40 ms menjadi tidak
   konsisten.
5. Yang **tidak** rusak: satu klien yang pindah server tetap mendapat snapshot
   penuh saat `onConnect`, jadi UI tidak error — hanya kehilangan kontinuitas
   (vote/room state dari server lain).

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `NEXT_PUBLIC_PARTYKIT_HOST` | `src/hooks/use-party-room.ts#L77`, `scripts/crew.js#L22` | tidak | fallback: `127.0.0.1:8787` saat `NODE_ENV === "development"`, selain itu `planning-poker.kud-space.workers.dev` (`#L76-L80`). Tanpa skema (`host` saja). |
| `NODE_ENV` | `src/hooks/use-party-room.ts#L78` | tidak (diset Next) | hanya memilih host dev vs prod |

Tidak ada `.env*`, tidak ada secret server, tidak ada kredensial di kode
(dicek dengan `rg 'process\.env'`; hanya 3 hit di atas).

**Kebutuhan eksternal:** Cloudflare Workers + Durable Object (binding `Main`,
class `PokerRoom`, migrasi `new_sqlite_classes` — `wrangler.jsonc#L3-L8`); port
dev `8787` untuk `wrangler dev` dan `3000` untuk `next dev`
(`package.json#L8`, `#L12`); akses HTTPS ke `api.dicebear.com` untuk avatar
(`src/lib/avatar.ts#L4`).

VERDICT: **REFERENCE ONLY** — UI/UX room no-auth dan kontrak pesan `Message` bisa
dipakai, tapi server realtime-nya terikat Durable Object (storage, alarm,
`routePartykitRequest`) sehingga tidak jalan di 1 container Node tanpa ditulis ulang.
File paling berguna: `party/index.ts` (bentuk state otoritatif + reducer, 920 baris).

---

## buildsense-ai-sumi

**License:** `LICENSE#L1-L3` — MIT License, `Copyright (c) 2025 BuildSense AI`; dikuatkan `package.json#L5` `"license": "MIT"`.

### 1. Fakta Stack Aktual

| item | nilai | bukti |
|---|---|---|
| framework | `next` **^15.5.6** (App Router) | `package.json#L36` |
| UI | `react` **^19.2.0**, `react-dom` **^19.2.0** | `package.json#L37-L38` |
| validasi | `zod` **^4.1.13** | `package.json#L48` |
| state klien | `zustand` **^5.0.8** | `package.json#L49` |
| Redis | `ioredis` **^5.8.2** | `package.json#L33` |
| CRDT | `yjs` **^13.6.28**, `y-protocols` **^1.0.6**, `y-websocket` **^3.0.0**, `y-indexeddb` **^9.0.12** | `package.json#L45-L47`, `#L44` |
| WS server | `ws` **^8.18.3** (proses terpisah, `tsx`) | `package.json#L42`, `#L12-L14` |
| auth | `jose` **^6.2.12** (verifikasi JWT lokal) | `package.json#L34` |
| DB | **`node:sqlite`** (`DatabaseSync`), bukan Postgres/Drizzle | `src/db/index.ts#L11`, `#L2-L4` |
| scripts | `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"ws-server": "tsx src/server/ws-server.ts"`, `"co-edit-daemon": "tsx src/server/co-edit-daemon.ts"`, `"test": "vitest run"` | `package.json#L8-L16` |
| base path | `NEXT_PUBLIC_BASE_PATH` → `basePath` + `assetPrefix` | `next.config.ts#L13-L17` |
| Dockerfile / compose / drizzle.config | **TIDAK ADA** | daftar file lengkap repo |

Tidak ada `drizzle-orm`, tidak ada `pg`, tidak ada `ai`/Vercel AI SDK. Stack yang
diklaim riset ("SSE + self-hosted WebSocket") benar, tapi ini **bukan** aplikasi
no-auth dan **bukan** Postgres.

### 2. File Kode yang Dibaca Utuh

| path | baris | catatan |
|---|---|---|
| `src/ui-bus/event-bus.ts` | 256 | bus 3 tier: ring memori, listener, log durabel |
| `src/ui-bus/sse-handler.ts` | 150 | varian Node `http` (tidak dipakai route) |
| `app/api/ui/events/route.ts` | 152 | SSE `ReadableStream` + `Last-Event-ID` |
| `app/api/ui/publish/route.ts` | 66 | publisher internal (`x-internal-secret`) |
| `lib/use-ui-events.ts` | 131 | klien `EventSource` → Zustand |
| `lib/use-session.ts` | 65 | token `sessionStorage["sumi.token"]` |
| `lib/api-path.ts` | 21 | prefix `NEXT_PUBLIC_BASE_PATH` |
| `lib/http-auth.ts` | 54 | Web Request → actor |
| `src/auth/actor.ts` | 212 | ekstraksi JWT/ApiKey/cookie gateway |
| `src/auth/gateway-viewer.ts` | 97 | viewer cookie gateway artifact |
| `src/db/index.ts` | 249 | skema SQLite + migrasi |
| `src/storage/index.ts` | 179 | penyimpanan file lokal |
| `src/server/redis-client.ts` | 54 | singleton ioredis, opsional |
| `src/server/yjs-persistence.ts` | 197 | update Yjs di Redis list |
| `src/server/ws-server.ts` | 1098 | `ws` + y-protocols sync/awareness |
| `components/editor/collaborative-editor.tsx` | 527 | `WebsocketProvider` + IndexedDB |
| `stores/ui-store.ts` | 266 | `applyUiPatch` |
| `app/api/projects/route.ts` | 27 | buat project |
| `app/api/invite/redeem/route.ts` | 35 | join via projectId |
| `app/api/auth/me/route.ts` | 13 | identitas + daftar project |
| `app/api/friends/route.ts` | 217 | proxy social graph CatsCo |
| `app/api/intents/route.ts` | 267 | fan-out patch ke semua member |
| `tests/sse-replay.test.ts` | 143 | 3 test resume |
| `package.json`, `next.config.ts`, `.env.example`, `tsconfig.json`, `vitest.config.ts`, `LICENSE` | — | konfigurasi penuh |

Dikecualikan (dengan alasan): `components/editor/*` selain
`collaborative-editor.tsx` (ekstensi CodeMirror: dekorasi diff, toolbar, outline —
tidak menyentuh transport), `components/*.tsx` lain (UI murni),
`sumi-kit/` (installer Python + skill shell, bukan runtime aplikasi),
`sui-*/**` tidak ada, `*.md`/`README*` (dilarang brief sebagai bukti perilaku).

### 3. Arsitektur & Alur Eksekusi (Code-Verified)

**A. SSE event bus (inti "realtime patch")**

1. `POST /api/ui/publish` divalidasi `x-internal-secret` dengan
   `crypto.timingSafeEqual`; **bila `INTERNAL_API_SECRET` kosong, route selalu 401**
   (`app/api/ui/publish/route.ts#L12-L30`). Body `{userId, projectId, patch, source}`
   di-`validateUiPatch` lalu `publishUiPatch(...)` (`#L39-L63`).
2. `publishUiPatch` membuat event `{id: "ui_<ms>_<rand>", type:"ui_patch", userId,
   projectId, patch, createdAt: Date.now()}` (`src/ui-bus/event-bus.ts#L184-L193`),
   memasukkan ke ring memori maks 50 (`#L195`, `#L43`), memanggil listener
   in-process untuk `userId` itu (`#L197-L206`), lalu `await persist(event)`
   (`#L208`).
3. `persist` menulis satu file JSON ke storage lokal di key
   `sumi/ui-events/<userId>/<createdAt>_<id>.json` (`#L75-L77`, `#L132-L145`);
   retention **10 menit** dan maks **120 event per user** (`#L45-L47`,
   `#L106-L130`). Kegagalan persist hanya di-log, publish tetap sukses (`#L140-L143`).
4. `GET /api/ui/events` mewajibkan `actorFromRequest` → 401 bila tidak ada
   (`app/api/ui/events/route.ts#L33-L36`), membaca `last-event-id`
   (`#L41-L43`), membuka `ReadableStream` SSE (`#L45`), mengirim frame `ready`
   (`#L80-L86`).
5. Resume: event id dari header dicari di antara 200 event terakhir; bila ketemu,
   `after = anchor.createdAt` dan `limit = 200`, lalu `listUiEvents(afterCreatedAt: after)`;
   bila id tidak dikenal/kosong → `after = 0, limit = 20` (tail) (`#L88-L107`).
6. `listUiEvents` menggabungkan ring memori + file durabel, dedupe per `id`, urut
   `createdAt` naik, lalu `.slice(-limit)` (`src/ui-bus/event-bus.ts#L232-L249`).
7. Stream hidup dari dua sumber: `subscribeUiEvents` (in-process, push instan)
   (`app/api/ui/events/route.ts#L109`) dan **poll 1 detik** ke log durabel dengan
   `afterCreatedAt: lastSeen` (`#L111-L123`) — poll inilah yang menutup event yang
   terlewat. Heartbeat `ping` tiap 20 detik (`#L125-L127`). Dedupe per koneksi
   dibatasi 200 id (`#L16`, `#L62-L71`).
8. Frame `ui_patch` membawa `id: <event.id>` (`#L19-L28`, `#L77`), jadi browser
   menyimpan `Last-Event-ID` sendiri dan mengirimnya saat reconnect.
9. Klien `useUiEvents` membuka `new EventSource(url)` dengan `?token=` dari
   `sessionStorage` (`lib/use-ui-events.ts#L40-L46`), memvalidasi tiap patch dengan
   `validateUiPatch`, lalu `applyUiPatch` ke Zustand (`#L48-L53`), plus patch
   intent/pending-edit ke store lain (`#L55-L101`).

**B. Kolaborasi dokumen (Yjs + WS)**

10. Klien membuat `new WebsocketProvider(effectiveWsUrl, `${projectId}-${fileId}`, ydoc, {params:{token}})`
    dan `IndexeddbPersistence("sumi-doc-<room>")` (`components/editor/collaborative-editor.tsx#L205-L223`).
11. `resolveWsUrl()`: `NEXT_PUBLIC_WS_URL` → `ws(s)://<hostname>:<NEXT_PUBLIC_WS_PORT|12345>`
    (`lib/utils.ts#L44-L53`).
12. Server WS meng-autentikasi tiap koneksi: `resolveActor` lalu
    `projectRoleFor(db, projectId, actor.id)`; gagal → `ws.close(1008, "unauthenticated"|"forbidden")`
    (`src/server/ws-server.ts#L893-L916`). Tidak ada jalur anonim.
13. Server mengirim `syncStep1` + awareness state, lalu meneruskan update lewat
    `doc.on("update")` ke semua klien lain di room (`#L954-L972`, `#L1044-L1055`).
    Role `viewer` ditolak untuk syncStep2/update (`#L987-L999`).
14. Persistensi Redis: `restoreDocument` / `storeUpdate` / `compactDocument`
    memakai list `sumi:{projectId}:{fileId-b64url}:updates` + hash `:meta`
    (`src/server/yjs-persistence.ts#L22-L34`, `#L76-L160`); tanpa `REDIS_URL`
    semua fungsi no-op → **in-memory saja** (`src/server/redis-client.ts#L30-L31`).

```mermaid
sequenceDiagram
  participant C as "Browser (EventSource)"
  participant R as "Next route GET /api/ui/events"
  participant B as "event-bus (module memory)"
  participant F as "storage lokal sumi/ui-events/<userId>/*.json"
  participant P as "POST /api/ui/publish"
  P->>B: publishUiPatch({id, userId, projectId, patch, createdAt})
  B->>B: ring 50 + listener in-process
  B->>F: persist (fire-and-forget, retensi 10 menit / 120 event)
  C->>R: GET ?projectId + Last-Event-ID
  R->>B: listUiEvents(limit 200) cari anchor id
  R-->>C: event ready
  R-->>C: ui_patch (id: <event.id>)
  B-->>R: subscribeUiEvents (push instan, proses sama)
  R->>F: poll 1 detik afterCreatedAt=lastSeen
  R-->>C: ui_patch (yang terlewat)
  R-->>C: ping 20 detik
```

**Ordering.** Urutan kanonik = `createdAt` (milidetik) hasil `Date.now()`, diurutkan
naik saat dibaca (`src/ui-bus/event-bus.ts#L246-L248`). Tidak ada sequence number.
Karena cursor resume adalah `createdAt` dan filter-nya `ev.createdAt <= after`
(`#L169`), dua event dalam milidetik yang sama akan **membuat salah satunya hilang**
saat replay — test-nya sendiri menyisipkan `await new Promise(r => setTimeout(r, 2))`
dengan komentar "保证 created_at 严格递增，避免同毫秒 id 游标歧义"
(`tests/sse-replay.test.ts#L106-L107`).

**Reconnect/resume.** Ring memori 50 + log durabel 10 menit/120 event + poll 1 detik.
Replay maksimum 200 event, tapi anchor hanya dicari di 200 event terakhir; bila
anchor sudah dipangkas retensi, server diam-diam jatuh ke tail 20 event
(`app/api/ui/events/route.ts#L88-L107`) — celah antara anchor dan 20 event terakhir
tidak dikirim dan tidak ada sinyal "gap" ke klien.

**Identitas.** Bukan no-auth: `Actor{kind:"user"|"agent", id:"u<uid>"|"a<uid>"}`
dari (a) `Authorization: Bearer <JWT HS256>` diverifikasi lokal dengan `OC_JWT_SECRET`,
(b) `Authorization: ApiKey cc_…` via introspect CatsCo, (c) `?token=`/`?api_key=`,
(d) cookie viewer gateway artifact (`src/auth/actor.ts#L54-L77`, `#L83-L95`;
`lib/http-auth.ts#L31-L41`). `POST /api/projects` hanya untuk `kind === "user"`
(`app/api/projects/route.ts#L15-L19`); join project lewat `POST /api/invite/redeem`
dengan `projectId` di body → role `viewer` (`app/api/invite/redeem/route.ts#L14-L31`).

### 4. Blueprint Adopsi

**Copy-Paste Ready**

- `src/ui-bus/sse-handler.ts` + `app/api/ui/events/route.ts`: pola SSE lengkap
  (handshake `ready`, `id:` per frame, dedupe 200 id, poll penyelamat, heartbeat 20 s,
  `X-Accel-Buffering: no`). Ini bagian yang benar-benar layak diambil.
- `src/ui-bus/event-bus.ts#L58-L104`: ring memori + `parseEvent` sebagai validator
  bentuk event (bertahan terhadap JSON rusak).
- `lib/use-ui-events.ts#L37-L111`: `EventSource` + validasi zod sebelum apply —
  pola aman untuk mengonsumsi stream tak tepercaya.
- `lib/api-path.ts`: satu fungsi untuk semua path di belakang base path.

**Perlu Adaptasi**

- **Key fan-out `userId` → `roomId`.** Bus memfilter per user
  (`src/ui-bus/event-bus.ts#L41`, `#L212-L225`); untuk "family room" satu event harus
  sampai ke semua anggota room. Repo sudah punya contoh fan-out per project:
  `broadcastToMembers` melakukan loop `project_members` lalu `publishUiPatch` per
  `subject_id` (`app/api/intents/route.ts#L40-L66`) — pola ini yang dipakai, tapi
  berarti N publish per event, bukan satu channel room.
- **Storage lokal → Postgres.** `persist`/`loadDurable` memakai `fs` lewat
  `StorageProvider` (`src/storage/index.ts#L47-L76`). Ganti dengan satu tabel
  `room_events(seq bigserial, room_id, project_id, created_at timestamptz, patch jsonb)`;
  `listUiEvents` menjadi `SELECT … WHERE room_id=$1 AND seq > $2 ORDER BY seq LIMIT $3`.
  Ini sekaligus menghapus bug cursor milidetik: pakai `seq`, bukan `createdAt`.
- **Push lintas proses.** Listener in-process (`#L197-L206`) tidak menyeberang
  container; pengganti di Postgres: `LISTEN/NOTIFY` pada channel room, atau poll
  1 detik yang sudah ada tetap dipertahankan sebagai jaring pengaman.
- **Auth.** Untuk no-login, `actorFromRequest` harus diganti identitas room
  (nama + avatar di cookie/`localStorage`), dan `projectRoleFor` diganti cek
  keanggotaan room. Tanpa itu semua route 401 (`app/api/ui/events/route.ts#L33-L36`).
- **Yjs/Redis.** `storeUpdate` menulis satu entri list per update dan baru
  dikompaksi saat `compactDocument` dipanggil manual (`src/server/yjs-persistence.ts#L129-L160`,
  dipanggil dari admin surface) — di Postgres ini menjadi tabel
  `doc_updates(room_id, seq, update bytea)` + snapshot periodik. Redis tetap bisa
  dipertahankan; `ioredis` hanya dipakai untuk Yjs, bukan SSE.

**Jebakan / Hidden Dependency / Mismatch**

- **Bukan no-auth.** Semua route dan WS menolak aktor kosong
  (`app/api/ui/events/route.ts#L33-L36`, `src/server/ws-server.ts#L903-L907`);
  `README`/komentar "auth is currently open (single-user dev mode)"
  (`app/api/ui/events/route.ts#L7-L8`) **tidak sesuai kode** — kode sudah memanggil
  `actorFromRequest` dan mengembalikan 401. `MISMATCH` internal-doc vs code.
- **`INTERNAL_API_SECRET` kosong = publish mati total** (`app/api/ui/publish/route.ts#L13-L14`),
  bukan "terbuka".
- **Secret/URL default**: `CATSCO_BASE_URL` → `http://localhost:8080`
  (`app/api/friends/route.ts#L13-L15`), `CATSCO_GATEWAY_URL` →
  `https://artifact.catsco.cc` (`src/auth/gateway-viewer.ts#L25-L29`),
  WS → `ws://localhost:12345` (`lib/utils.ts#L48-L52`), dan `.env.example#L2-L4`
  berisi placeholder JWT/service token — bukan secret nyawa, tapi wajib diganti.
- **DB bukan Postgres**: `node:sqlite` `DatabaseSync` (`src/db/index.ts#L11`),
  file `$SUMI_DATA_DIR/sumi.db` (`#L4`). Semua query Postgres di blueprint harus
  ditulis ulang (tidak ada ORM sama sekali).
- **Retensi replay 10 menit / 120 event** (`src/ui-bus/event-bus.ts#L45-L47`)
  jauh lebih kecil dari klaim "tahan putus"; reconnect setelah 10 menit = tail 20.
- **Patch tidak semuanya idempoten**: `applyUiPatch` mengantrekan `promptCommand`
  (`stores/ui-store.ts#L152-L168`), jadi replay 20 event terakhir bisa memicu ulang
  prompt AI. Patch navigasi (`open_document`) aman.
- Klaim riset yang diuji:
  - `VERIFIED` — "SSE bus `app/api/ui/events` + `app/api/ui/publish` + Zustand":
    route ada, `zustand` di `package.json#L49`, konsumen di `stores/ui-store.ts#L152`.
  - `VERIFIED` — "replay `Last-Event-ID`" ada di `app/api/ui/events/route.ts#L41-L107`
    dan diuji di `tests/sse-replay.test.ts#L112-L143`.
  - `VERIFIED` — "self-hosted WebSocket" (`package.json#L12`, `src/server/ws-server.ts#L826`).
  - `MISMATCH` — blueprint riset: "SSE … subscribe perubahan state per **roomCode**":
    **TIDAK DITEMUKAN** konsep roomCode; bus di-key `userId`, filter opsional
    `projectId` (`src/ui-bus/event-bus.ts#L18-L33`, `app/api/ui/events/route.ts#L38-L39`).
  - `MISMATCH` — "publisher dipicu oleh mutation checklist": tidak ada entitas
    checklist; publisher dipanggil dari pending-edits/shadow-docs/versions/intents
    (`rg 'publishUiPatch'` → 10 call-site non-test).
  - `TIDAK DITEMUKAN DI KODE` — Redis stream / `XADD` sebagai media replay. Redis
    hanya dipakai untuk update Yjs (`src/server/yjs-persistence.ts#L8-L9`);
    replay SSE memakai file lokal.

**Failure modes kalau 2 server di belakang load balancer**

1. **Push realtime hilang lintas instance.** `listenersByUserId` adalah `Map` di
   memori modul (`src/ui-bus/event-bus.ts#L41`); publish di container A hanya
   memanggil listener container A (`#L197-L206`). Klien yang terhubung ke B tidak
   dapat push — hanya bisa tertangkap oleh poll 1 detik **jika** log durabel dibagi.
2. **Log durabel per-container.** `getStorage()` menulis ke filesystem lokal
   (`src/storage/index.ts#L47-L76`, base `SUMI_DATA_DIR`); dua container punya dua
   direktori. Poll 1 detik di B tidak akan pernah melihat event yang ditulis A →
   event hilang permanen, bukan tertunda.
3. **Dedupe per koneksi 200 id** (`app/api/ui/events/route.ts#L66-L71`) cukup untuk
   satu instance; dengan dua sumber push (poll + listener) event ganda masih
   tersaring, tapi id tidak pernah dibagi antar instance.
4. **Cursor `createdAt` tabrakan** (`src/ui-bus/event-bus.ts#L169`): dua event
   milidetik sama dari dua instance saling meniadakan saat replay.
5. **Yjs aman** relatif: CRDT menggabungkan update dari instance mana pun, dan
   `REDIS_URL` bersama menyimpan update (`src/server/yjs-persistence.ts#L111-L127`),
   tapi **awareness** (kursor/presence) hanya disiarkan in-process
   (`src/server/ws-server.ts#L229-L246`) — kolaborator di instance lain tidak
   melihat kursor sampai sync berikutnya.
6. **Auth tetap konsisten** karena JWT diverifikasi lokal dengan secret bersama
   (`src/auth/actor.ts#L10`), jadi tidak ada kegagalan otorisasi lintas instance —
   hanya realtime-nya yang pecah.

### 5. Environment Variables & External Requirements

| var | dibaca di | wajib? | catatan |
|---|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | `next.config.ts#L13`, `lib/api-path.ts#L15` | tidak | prefix saat di belakang gateway artifact |
| `NEXT_PUBLIC_WS_URL` | `lib/utils.ts#L45`, `app/api/projects/[id]/agent-setup/route.ts#L66` | tidak | fallback `ws(s)://<hostname>:<port>` |
| `NEXT_PUBLIC_WS_PORT` | `lib/utils.ts#L50` | tidak | default `12345` |
| `NEXT_PUBLIC_SUMI_HTTP_URL` | `app/api/projects/[id]/agent-setup/route.ts#L69` | tidak | URL yang dibagikan ke agent |
| `NEXT_PUBLIC_TAP_ENABLED` | `components/workspace-shell.tsx#L193` | tidak | toggle toolbar TAP |
| `WS_PORT` | `src/server/ws-server.ts#L57` | tidak | default `12345` |
| `WS_CORS_ORIGIN` | `src/server/ws-server.ts#L65` | tidak | kosong = tanpa CORS |
| `INTERNAL_API_SECRET` | `app/api/ui/publish/route.ts#L13`, `src/server/ws-server.ts#L118`/`#L145` | **ya** untuk publish/admin | kosong → publish 401, admin route ditolak |
| `OC_JWT_SECRET` | `src/auth/catsco.ts#L34` | **ya** untuk JWT | HS256, dibaca saat module-eval |
| `CATSCO_BASE_URL` | `src/auth/catsco.ts#L29`, `app/api/friends/route.ts#L13` | ya untuk ApiKey/friends | default `http://localhost:8080` |
| `CATSCO_SERVICE_TOKEN` | `src/auth/catsco.ts#L32` | ya untuk introspect | token service |
| `CATSCO_ARTIFACT_APP_ID` | `src/auth/gateway-viewer.ts#L33` | tidak | mengaktifkan auth cookie gateway |
| `CATSCO_GATEWAY_URL` | `src/auth/gateway-viewer.ts#L26` | tidak | default `https://artifact.catsco.cc` |
| `CATSCO_API_KEY` | `src/agent-client.ts#L14`, `app/api/projects/[id]/agent-setup/route.ts#L126` | tidak | untuk agent bootstrap |
| `REDIS_URL` | `src/server/redis-client.ts#L15`/`#L31` | tidak | tanpa ini Yjs in-memory |
| `SUMI_DATA_DIR` | `src/db/index.ts#L215`, `src/storage/index.ts#L8` | tidak | default `./data` |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `TAP_MODEL` | `app/api/tap/route.ts#L50` (+ `.env.example#L29-L31`) | tidak | tanpa key, fitur TAP mati |
| `CATSCO_BASE_URL` (proxy) | `app/api/friends/route.ts#L14` | ya untuk fitur friends | — |

**Kebutuhan eksternal:** dua proses (Next.js + `ws-server` di port `12345`),
filesystem persisten untuk `SUMI_DATA_DIR`, Redis opsional untuk Yjs, dan server
CatsCo (`OC_JWT_SECRET` bersama, introspect API) untuk auth. Tidak ada Dockerfile,
tidak ada Postgres, tidak ada pgvector.

VERDICT: **ADOPT WITH ADAPTATION** — mekanisme SSE (id per frame, `Last-Event-ID`,
poll 1 detik, heartbeat, dedupe) adalah bagian terbaik dan bisa dipindah hampir
apa adanya, tapi harus diganti key `userId`→`roomId`, kursor `createdAt`→`seq`,
storage file→Postgres, dan seluruh lapisan auth harus dilepas untuk no-login.
File paling berguna: `app/api/ui/events/route.ts` (152 baris, pola resume SSE lengkap).

---

## Batch 4 — Ringkasan

| repo | verdict | license | hardest blocker | file paling berguna |
|---|---|---|---|---|
| `kud-planning-poker` | REFERENCE ONLY | MIT | Server = Durable Object Cloudflare (`ctx.storage`, `setAlarm`, `routePartykitRequest`); tidak ada adapter Node, state per-instance sehingga 2 container = 2 room berbeda | `party/index.ts` |
| `buildsense-ai-sumi` | ADOPT WITH ADAPTATION | MIT | Bus SSE di-key `userId` + log durabel di filesystem lokal; semua route/WS butuh CatsCo JWT — bukan no-auth, bukan Postgres | `app/api/ui/events/route.ts` |

