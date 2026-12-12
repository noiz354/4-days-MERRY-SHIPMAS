# buildsense-ai-sumi

**Niche:** Editor dokumen kolaboratif dengan **agent AI yang mengusulkan edit sebagai preview per-blok** yang harus disetujui reviewer — mirip Google Docs + Cursor: AI tidak menulis langsung, tapi mengirim `PendingEditRow` yang bisa di-apply/reject satu per satu. Ada juga layer "A2UI": agent bisa mengubah tata letak workspace (buka panel, fokus rentang baris, ganti main block). Targetnya tim yang menulis dokumen teknis dengan bantuan agent. Ini aplikasi penuh (Next.js + daemon CLI + installer), bukan library.

**Stack:** TypeScript, Next.js + React, Zustand store (`stores/ui-store.ts`), Yjs + `y-websocket` untuk CRDT co-edit (`src/server/co-edit-daemon.ts:28-33`), `node:sqlite` (`src/pending-edits.ts:12`), SSE untuk push UI patch (`components/workspace-shell.tsx:51-52`), Python installer (`sumi-kit/install.py:38`). Ada test (`tests/smoke.test.ts`, `tests/pending-edits.test.ts`).

**Entry point:** `src/server/co-edit-daemon.ts:262` → daemon CLI yang menyinkronkan direktori lokal ke dokumen remote; `components/workspace-shell.tsx:37` → shell UI utama.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `WorkspaceShell` | `components/workspace-shell.tsx:37` | Layout: panel sidebar/AI/inspector + main block, hidrasi dari URL |
| `WorkspaceMainBlock` | `src/a2ui/schema.ts:18-22` | Enum `editor|preview|graph|management` |
| `UiPatch` | `src/a2ui/schema.ts:26-49` | Perintah struktural agent: buka dokumen, set panel, `focus_document_range`, `pending_edit_changed` |
| `JsonRenderPayload`/`SumiSpecRenderer` | `src/a2ui/schema.ts:92`, `components/a2ui/json-render.tsx:143` | Render kartu kaya dari JSON agent |
| `AiChatPanel` | `components/ai-chat-panel.tsx:146` | Panel chat agent di shell |
| `PendingEditRow` | `src/pending-edits.ts:15-27` | Satu baris edit per blok, status `pending|applying|applied|rejected` |
| `addPendingEdit` | `src/pending-edits.ts:42+` | Pecah edit jadi banyak baris agar reviewer bisa pilih per chunk |
| `main` (daemon) | `src/server/co-edit-daemon.ts:262` | Watch dir lokal ↔ remote via Yjs |
| `syncEntry` / `pushPendingEdit` | `src/server/co-edit-daemon.ts:147,117` | Sinkron dua arah + hash anti-echo |
| `WatchEntry` | `src/server/co-edit-daemon.ts:28-40` | `localHash`/`remoteHash` untuk mencegah loop pantulan |

**Alur kerja singkat:**
1. `WorkspaceShell` membaca `?doc=` / `?invite=` dari URL dan menghidrasi `useUiStore` (`workspace-shell.tsx:38-57`).
2. `useUiEvents` berlangganan SSE patch UI (`workspace-shell.tsx:51`); agent mengirim `UiPatch` untuk mengubah layout.
3. Agent mengusulkan edit → `addPendingEdit` menulis satu `PendingEditRow` per blok (`pending-edits.ts:48-49`).
4. Reviewer menerima `pending_edit_changed` (`schema.ts:45-47`) dan memutuskan per blok.
5. Untuk pengeditan langsung, `co-edit-daemon` membuka `Y.Doc`/`Y.Text` per file dan sync lewat `WebsocketProvider`.
6. Perubahan lokal/remote dibandingkan hash agar tidak saling memantulkan (`co-edit-daemon.ts:34-37,147`).

**Yang menarik / gotcha:**
- Desain "agent sebagai usulan, bukan penulis" sangat eksplisit di kode: `PendingEditRow` punya `userId` = **reviewer** dan `authorId` = agent (`pending-edits.ts:19-20`). Ini model approval yang bisa langsung ditiru.
- Ada dua lapis UI-agent: `UiPatch` (struktural, minimal, sengaja tidak besar — komentar "Don't pre-build a huge enum" `schema.ts:10-11`) dan `JsonRender` (kartu kaya). Pemisahan yang sehat.
- Daemon memakai **whole-file block** untuk pending edit, dengan komentar jujur bahwa "co-edit is coarse, RelPos anchoring is for granular edits" (`co-edit-daemon.ts:119`). Batasan diketahui dan didokumentasikan di kode.
- Komentar anti-echo hash (`co-edit-daemon.ts:34-37`) menandakan loop sinkronisasi pernah jadi masalah nyata.
- `node:sqlite` dipakai langsung (bukan Prisma) untuk pending edits — pilihan sengaja agar tanpa langkah migrasi.

**Relevansi untuk Family Travel Co-Pilot:** **Sangat relevan** untuk pola agent→usulan→approval: tiru `PendingEditRow` (status machine + per-blok decision) untuk itinerary yang diubah AI. Tiru juga `UiPatch` sebagai kontrak sempit antara agent dan UI. Abaikan CRDT/Yjs dan daemon filesystem kecuali Co-Pilot mengedit file.
