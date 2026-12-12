# kud-planning-poker

**Niche:** Aplikasi *real-time estimation* untuk tim agile (planning poker): buat room dengan kode, semua peserta vote kartu, host reveal, lalu statistik (median, rata-rata, spread, konsensus) dan riwayat round disimpan. Diferensiasinya adalah lapisan sosial/game di atas alur dasar — speaker roll, reaksi emoji, snack, dan bahkan arena tinju multiplayer ("rage arena"). Ini aplikasi jadi, bukan library.

**Stack:** TypeScript, Next.js App Router (`src/app/**`), PartyKit/PartyServer di atas Cloudflare Durable Object (`party/index.ts`), React, Tailwind, localStorage untuk identitas & preferensi. Test memakai Vitest-style pada modul `src/lib/*`.

**Entry point:** `src/app/room/[id]/page.tsx:9` (`RoomPage`) → `GuestRoom` (`src/app/room/[id]/guest-room.tsx:25-60`) → `usePartyRoom` → koneksi ke `party/index.ts` (normalisasi state di `src/hooks/use-party-room.ts:20`). Halaman utama `src/app/page.tsx` membuat kode room via `generateRoomCode` (`src/lib/room-code.ts:4`).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `RoomState` | `src/lib/types.ts:67` | Snapshot seluruh state room, dipakai server + semua komponen |
| `onStart` / `onAlarm` | `party/index.ts:113-140` | Hidrasi state tersimpan; hapus room saat kosong |
| `onConnect` | `party/index.ts:153-174` | Menempelkan `clientId/secret/name/avatar` ke koneksi, gate approval |
| `broadcastState` | `party/index.ts:898` | Proyeksi state per koneksi (mask vote) lalu broadcast |
| `RoomPage`/`GuestRoom` | `src/app/room/[id]/page.tsx:9`, `guest-room.tsx:25-60` | Client ID persisten per room, host secret dari localStorage |
| `computeVoteStats` | `src/lib/vote-stats.ts:1-47` | Tally, median, average, min/max, spread, consensus |
| `isConsensus` | `src/lib/session-stats.ts:9,47` | Statistik lintas-round untuk recap |
| `RoomView` | `src/components/room-view.tsx:111-169` | Props raksasa: vote, reveal, deck, timer, rage, snack, approval |
| `createRemoteSmoother` | `src/lib/rage-smoothing.ts:1-44` | Dead-reckoning posisi pemain remote di arena |

**Alur kerja singkat:**
1. `src/app/page.tsx` membuat kode room (`room-code.ts:4`), host menyimpan secret di localStorage (`guest-room.tsx:35-39`).
2. Client membuka koneksi PartyKit; `onConnect` membaca query params dan meng-attach identitas ke koneksi (`party/index.ts:153-164`).
3. Setiap perubahan state disimpan di Durable Object storage lalu di-`broadcastState` (`:898`); vote orang lain di-mask per koneksi.
4. Peserta vote → host `reveal` → `computeVoteStats` menghitung tally/median/spread (`vote-stats.ts:26-47`).
5. Round disimpan ke history (`onSaveRound`, `room-view.tsx:127`) dan recap dihitung `session-stats.ts`.
6. Saat semua koneksi putus, `onAlarm` menghapus snapshot room (`party/index.ts:129-140`).

**Yang menarik / gotcha:**
- Identitas hanya `clientId` di localStorage + `hostSecret` plaintext (`guest-room.tsx:16-23,35-39`); tidak ada autentikasi — cocok untuk tim internal, bukan publik.
- Masking vote dilakukan di server per koneksi (`party/index.ts:157-159` komentar eksplisit), jadi reveal tidak bisa dibocorkan lewat devtools sebelum waktunya.
- `RoomView` punya ~60 props termasuk game/rage/snack (`room-view.tsx:111-169`) — feature creep nyata; logika inti poker bisa hilang di antara fitur sosial.
- Yang teruji justru modul murni (`vote-stats.test.ts`, `session-stats.test.ts`, `rage-smoothing.test.ts`, `room-code.test.ts`); komponen dan `party/index.ts` tanpa test.
- `onAlarm` hanya menghapus snapshot room, bukan seluruh storage, karena storage dipakai fallback PartyServer (`party/index.ts:135-139`) — detail yang mudah salah saat refactor.

**Relevansi untuk Family Travel Co-Pilot:** Tiru pola room Durable Object + state broadcast per-koneksi untuk fitur kolaborasi live (voting destinasi, polling itinerary). Abaikan rage/ snack/ prop. Vote masking dan pembersihan room otomatis adalah dua pola yang layak diadopsi.
