# vercel-ai-sdk-rag-starter

**Niche:** Starter RAG (Retrieval-Augmented Generation) untuk AI SDK: rencananya menyimpan "resource" (teks pengetahuan), meng-embed, lalu menjawab chat berbasis retrieval. Kenyataannya di repo ini yang ada baru **kerangka ingest**: tabel `resources`, server action `createResource`, dan halaman hello-world. Bagian embedding, pencarian kemiripan, route chat, dan UI chat **tidak ada di index** (lihat gotcha). Posisinya: contoh minimal untuk dipelajari/diperluas, bukan aplikasi jadi.

**Stack:** TypeScript + Next.js App Router (server actions `'use server'`) + Drizzle ORM (`drizzle-orm/postgres-js`) + PostgreSQL + `zod`/`drizzle-zod`; shadcn primitive (`components/ui/button.tsx`, `label.tsx`); `nanoid`.

**Entry point:** `app/page.tsx:1-3` → `Chat` yang hanya merender `Hello, world!`. Jalur data: `lib/actions/resources.ts:10` `createResource` (server action).

**Modul inti (dari codegraph):**
| Simbol | Lokasi | Peran |
|---|---|---|
| `Chat` | `app/page.tsx:1` | halaman placeholder, belum ada chat |
| `createResource` | `lib/actions/resources.ts:10-23` | validasi input → insert `resources` → kembalikan string status |
| `resources` | `lib/db/schema/resources.ts:8-20` | tabel `resources(id nanoid, content text, timestamps)` |
| `insertResourceSchema` | `lib/db/schema/resources.ts:23-29` | `createSelectSchema` dikurangi kolom id/timestamp |
| `NewResourceParams` | `lib/db/schema/resources.ts:32` | tipe input action |
| `db` / `client` | `lib/db/index.ts:5-6` | koneksi `postgres(env.DATABASE_URL)` + `drizzle(client)` |
| `Button`/`buttonVariants`, `labelVariants` | `components/ui/button.tsx:7-42`, `label.tsx:9` | primitive UI shadcn, belum dipakai fitur |

**Alur kerja singkat:**
1. Client (belum ada UI-nya) memanggil `createResource({content})`.
2. `insertResourceSchema.parse` memvalidasi (`resources.ts:12`).
3. `db.insert(resources).values({content}).returning()` (`:14-17`).
4. Mengembalikan `'Resource successfully created.'` atau pesan error (`:19-23`).
5. **Tidak ada langkah embedding/chat** yang tersambung ke alur ini di index.

**Yang menarik / gotcha:**
- Nama repo menjanjikan RAG, tapi **tidak ada simbol** `embed`, `embeddings`, `vector`, `cosine`, `findRelevantContent`, maupun route chat — pencarian codegraph untuk istilah itu mengembalikan "No relevant code found". Ini starter setengah jadi (atau file-fiturnya di luar index).
- `createResource` menelan semua error menjadi string (`:20-23`), termasuk kegagalan DB — pemanggil tidak bisa membedakan sukses/gagal selain dari isi teks.
- Tidak ada test; `resources` hanya 1 caller.
- `insertResourceSchema` memakai `createSelectSchema(resources).extend({})` (`:23-24`) — pola siap diperluas untuk kolom baru (mis. `embedding`).

**Relevansi untuk Family Travel Co-Pilot:** Hanya berguna sebagai pola tabel+server action Drizzle untuk knowledge base; alur RAG harus ditulis sendiri. Jangan jadikan acuan implementasi retrieval.
