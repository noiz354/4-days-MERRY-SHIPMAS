# Spec: PostgreSQL + Drizzle Database Design — Family Travel Co-Pilot

> **Status:** Draft Spesifikasi Kanonik (Single Source of Truth untuk B1–B4)  
> **Tanggal:** 13 Desember 2026  
> **Target Implementasi:** `lib/server/db/schema.ts`, `lib/server/db/client.ts`, `lib/server/db/seed.ts`, `drizzle.config.ts`  
> **Sumber Kontrak:** [mock/server.mjs](../../../mock/server.mjs), [lib/types.ts](../../../lib/types.ts), [lib/trip-wire.ts](../../../lib/trip-wire.ts), [docs/MOCK-API.md](../../MOCK-API.md), [GLOSSARY.md](../../../GLOSSARY.md), [docs/prompts/BACKEND-ARCHITECTURE-AND-PROMPTS.md](../BACKEND-ARCHITECTURE-AND-PROMPTS.md), [docs/prompts/backend/INDEX.md](../backend/INDEX.md) (19 task B1–B4).

---

## 0. Global Agent Skills yang Dipilih & Digunakan

Dari audit 214 skill global di `~/.agents/skills/` (tidak ada skill khusus `drizzle-schema` atau `postgres-schema-design`), spesifikasi ini disusun memakai kombinasi **6 global agent skills** berikut:

| Skill Global (`~/.agents/skills/`) | Peran dalam Spesifikasi Ini |
| :--- | :--- |
| **`spec-driven-development`** | Struktur spesifikasi kanonik (Objective, Tech Stack, Commands, Project Structure, Code Style, Testing Strategy, Boundaries, Success Criteria, Open Questions) serta eksposur asumsi sebelum implementasi. |
| **`domain-modeling`** | Penyelarasan kosakata tabel/kolom/enum dengan [GLOSSARY.md](../../../GLOSSARY.md) (`Trip`, `Member`, `Phase`, `Zone`, `Offload Policy`, `Stop`, `Vision Sweep`, `Flashback`, `Alert Level`) dan resolusi eksplisit kontradiksi antara `docs/SPEC.md` awal vs `mock/server.mjs` vs `lib/types.ts`. |
| **`api-and-interface-design`** | Prinsip *contract-first*: menyelaraskan bentuk kolom & tipe Drizzle 1:1 terhadap wire contract `docs/MOCK-API.md` dan `lib/types.ts` (nol lapisan DTO mapper lewat `$inferSelect`, tidak membocorkan kolom internal). |
| **`prisma-migration-reviewer`** *(diadaptasi ke Drizzle)* | Guardrail keamanan skema & migrasi PostgreSQL: FK indexing wajib, aturan `NOT NULL`/backfill, penanganan `UNIQUE` tanpa duplikat, kebijakan perubahan enum aman, dan penilaian lock `ALTER TABLE`. |
| **`prisma-query-optimizer`** *(diadaptasi ke Drizzle)* | Perancangan indeks komposit & partial index berdasarkan pola query nyata di seluruh 19 task B1–B4, eliminasi N+1 pada `GET /api/trips/:tripId`, dan proyeksi kolom selektif. |
| **`db-seed-generator`** *(diadaptasi ke Drizzle)* | Pengurutan topologi dependensi FK dan pola upsert idempoten untuk `lib/server/db/seed.ts` (Jury Demo Trip `482910` + Past Trip `771204`). |

---

## 1. Objective & Asumsi Arsitektur

### Objective
Menyediakan rancangan basis data operasional PostgreSQL (11 tabel, 12 PostgreSQL enum) yang:
1. Menggantikan seluruh state in-memory di [mock/server.mjs](../../../mock/server.mjs) (`db.trips`, `members`, `items`, `stops`, `memories`, `scans`, `debriefs`, `pushSubs`, `alerts`, `actions`, `tokens`) dengan persistensi ACID yang bertahan saat restart server.
2. Menjamin **paritas 100%** terhadap kontrak wire [docs/MOCK-API.md](../../MOCK-API.md) dan tipe klien [lib/types.ts](../../../lib/types.ts) sehingga 16 **Screen** frontend berjalan di `NEXT_PUBLIC_API_MODE=live` tanpa perubahan komponen UI (kecuali patch `applicationServerKey` pada B2-03).
3. Menegakkan seluruh invariant kritikal di level database: idempotensi offline queue (`action_dedupes`), lock anti-spam eskalasi ADHD (`escalation_logs`), proteksi race condition `plan/generate` (`trips.plan_generated`), dan kebijakan pruning Web Push 4.0 (`push_subscriptions.status`).

### Asumsi yang Diekspos (Surfacing Assumptions)
1. **Tanpa `pgvector` di PostgreSQL:** Pencarian vektor/grafik RAG dipindahkan ke server eksternal **LightRAG v1.5.5+** (`X-API-Key`, lihat [B2-02](../backend/B2-02-lightrag.md)). Tabel `memories` menyimpan cache operasional + skor `similarity` deterministik sebagai fallback saat LightRAG timeout/offline, sehingga PostgreSQL standar (tanpa ekstensi `pgvector`) langsung jalan.
2. **Single-Family Demo Scope, Multi-Tenant Ready:** Setiap entitas lintas-trip membawa `family_key` (`"demo-family"` atau `"family-<code>"`) agar upgrade multi-tenant pasca-hackathon tidak membutuhkan rewrite tabel.
3. **Prefixed Text IDs:** Primary key memakai string berawalan (`trip_<uuid>`, `mem_<uuid>`, `item_<uuid>`, `stop_<uuid>`, `memory_<uuid>`, `scan_<uuid>`, `debrief_<uuid>`, `alert_<uuid>`, `push_<uuid>`) agar identik 100% dengan `mock/server.mjs` dan ekspektasi regex/log QA.
4. **Timestamp UTC via `mode: "date"`:** Semua kolom waktu memakai `timestamptz` dengan Drizzle `mode: "date"` agar `JSON.stringify` menghasilkan ISO-8601 UTC persis (`"2026-12-12T06:00:00.000Z"`), menjaga komparasi leksikografis `server.updatedAt < local.updatedAt` di [lib/trip-wire.ts](../../../lib/trip-wire.ts#L65-L67).
5. **Satu Instance Node.js (Hackathon Deployment):** SSE ring buffer (200 event/trip) dan cache cuaca MET Norway tetap in-memory (tidak disimpan ke Postgres) untuk menghindari write amplification.

### Resolusi Kontradiksi Domain (`SPEC.md` vs `mock/server.mjs` vs `lib/types.ts`)

| Topik | Kontradiksi yang Ditemukan | Keputusan Kanonik di Spesifikasi DB |
| :--- | :--- | :--- |
| **`Item.status`** | `docs/SPEC.md` §5 menyebut `ACTIVE \| PACKED \| PENDING \| MISSING`, tetapi `lib/types.ts:47`, `lib/trip-wire.ts:33`, dan `mock/server.mjs:13` membatasi ketat ke `PENDING \| PACKED`. | Enum `item_status` hanya **`PENDING`**, **`PACKED`**. |
| **`Stop` lokasi** | `docs/SPEC.md` §5 menyimpan kolom datar `name, lat, lng`, sedangkan `lib/types.ts:76-81` & `lib/trip-wire.ts:43-48` mewajibkan objek nested `place: { id, name, lat, lng }` (komponen akan crash bila `stop.place` tidak ada). | Kolom `place` bertipe `jsonb` (`Place`) — zero-mapper parity dengan `lib/types.ts`. |
| **`Trip.origin` & `destination`** | `docs/SPEC.md` §5 memecah jadi 6 kolom datar, sedangkan `lib/types.ts:34-35` & `mock/server.mjs:207,452` memakai `Place` nested `{ id, name, lat, lng }`. | Kolom `origin` dan `destination` bertipe `jsonb` (`Place`). |
| **`Member.joined`** | `lib/types.ts:24` menampilkan `joined?: boolean` pada response `GET /api/trips/:tripId`. | **Tidak disimpan sebagai kolom** (`B1-01`). Diturunkan real-time dari eksistensi baris di tabel `sessions` untuk `(trip_id, member_id)`. |
| **`trips.plan_generated`** | Tidak ada di `docs/SPEC.md` §5, tetapi wajib di `mock/server.mjs:763-764` dan `B3-05` untuk guard atomic `409 ALREADY_GENERATED`. | Kolom internal `plan_generated boolean NOT NULL DEFAULT false` pada `trips` (tidak dikirim ke wire `Trip`). |
| **`debrief.phases` & `durationMin`** | `B3-07` mencatat `durationMin` & riwayat waktu selesai fase belum punya sumber di B1. | Kolom internal `phase_history jsonb NOT NULL DEFAULT '[]'` pada `trips`, diisi atomik tiap `PATCH /phase` sehingga `B3-07` menurunkan `phases[]` dan `durationMin` nyata tanpa menambah tabel ke-12. |
| **Auth LightRAG** | `docs/prompts/BACKEND-ARCHITECTURE-AND-PROMPTS.md` lama memakai JWT `/login`, tetapi audit reuse + `B2-02` menetapkan `X-API-Key` + `v1.5.5+`. | Tidak ada tabel cache token LightRAG di DB; hanya kolom opsional `memories.lightrag_track_id` untuk jejak ingest async. |
| **Web Push status** | `mock/server.mjs:718-725` tidak punya status, tetapi `B2-03` mewajibkan `404/410 → hapus baris`, `401/403 → nonaktifkan`. | Tambah kolom `status` (`ACTIVE \| SUSPENDED`), `last_error_code`, dan `last_success_at` pada `push_subscriptions`. |

### State yang Sengaja TIDAK Masuk PostgreSQL

| State | Lokasi Penyimpanan | Alasan Tidak di PostgreSQL |
| :--- | :--- | :--- |
| SSE Event Ring Buffer (200/trip) | In-memory `lib/server/sse-hub.ts` | Menghindari write amplification per ketukan `SUDAH`/`NANTI`; kontrak B1-03 eksplisit memakai ring in-memory. |
| Cache Cuaca MET Norway & Geocode | In-memory `lib/server/services/weather.ts` | Data eksternal sementara berbasis header `Expires − Date`; aman dibangun ulang saat restart. |
| Embedding Vektor & Knowledge Graph | Server **LightRAG v1.5.5+** (Tailnet) | Dedicated RAG engine; `memories` di Postgres menjadi fallback deterministik. |
| LLM / Tool Traces | **Arize Phoenix** via `@ai-sdk/otel` | Observability terpisah; tidak mencampuri beban OLTP operasional. |
| Foto Mentah Vision (`imageBase64`) | Memori request sementara (≤2 MB) | Menghindari pembengkakan DB & retensi data sensitif; hanya deteksi terstruktur yang disimpan di `vision_scans`. |

---

## 2. Tech Stack & Commands

### Tech Stack (Terkunci di `package.json`)
- **Database:** PostgreSQL 16+ / 18 (self-hosted / Docker VPS)
- **ORM:** `drizzle-orm@^0.45.4`
- **Driver:** `postgres@^4.3.0` (`postgres.js` via `drizzle-orm/postgres-js`)
- **Schema Tooling:** `drizzle-kit@^0.31.11`
- **Validation:** `zod@^4.6.7`

### Commands (Ditambahkan ke `package.json` pada B1-01)
```bash
# Push skema langsung saat dev/hackathon (cepat & idempoten)
npm run db:push          # drizzle-kit push (lokal sekali pakai saja; JANGAN di VPS demo — lihat §8)

# Generate file migrasi SQL versioned untuk produksi/audit (jalur kanonik sejak hari pertama)
npm run db:generate      # drizzle-kit generate

# Jalankan migrasi SQL
npm run db:migrate       # drizzle-kit migrate

# Seed Jury Demo Trip (idempoten, aman dijalankan berulang kali)
npm run db:seed          # npx tsx lib/server/db/seed.ts  (atau node --experimental-strip-types)

# Verifikasi seluruh guardrail repo (typecheck + lint + deps + hygiene + barrels + tests)
npm run check
```

---

## 3. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    trips ||--o{ members : "has roster (1..8)"
    trips ||--o{ sessions : "scopes auth"
    trips ||--o{ items : "tracks packing list"
    trips ||--o{ action_dedupes : "deduplicates offline taps"
    trips ||--o{ trip_stops : "logs transit stops"
    trips ||--o{ memories : "stores active/episodic notes"
    trips ||--o{ vision_scans : "records camera sweeps"
    trips ||--o| trip_debriefs : "caches 1:1 retrospective"
    trips ||--o{ escalation_logs : "locks proactive alerts"
    trips ||--o{ push_subscriptions : "targets optional web push"

    members ||--o{ sessions : "authenticates via"
    members ||--o{ items : "assigned to"
    members ||--o{ memories : "authored by (optional)"
    members ||--o{ vision_scans : "triggered by (optional)"
    members ||--o{ push_subscriptions : "subscribed on device (optional)"

    items ||--o{ action_dedupes : "referenced by (set null)"
    items ||--o{ escalation_logs : "flagged item (set null)"

    trips {
        text id PK "trip_<uuid>"
        text family_key "NOT NULL, indexed"
        text family_name "NOT NULL"
        varchar code UK "6-digit string, leading-zero safe"
        jsonb origin "Place {id,name,lat,lng}"
        jsonb destination "Place {id,name,lat,lng}"
        timestamptz departure_at "NOT NULL"
        timestamptz checkout_at "NOT NULL"
        text vehicle_type "NOT NULL (MPV, SUV, ...)"
        trip_phase phase "8-phase monotonic enum"
        int distance_km "DEFAULT 0"
        boolean telegram_connected "DEFAULT false"
        boolean miband_enabled "DEFAULT false"
        boolean plan_generated "INTERNAL, DEFAULT false"
        jsonb phase_history "INTERNAL, DebriefPhase[]"
        timestamptz created_at "DEFAULT now()"
        timestamptz completed_at "NULLABLE"
    }

    members {
        text id PK "mem_<uuid>"
        text trip_id FK "CASCADE"
        text display_name "NOT NULL"
        text role "ayah|ibu|anak|lainnya"
        age_group age_group "ADULT|KID|TODDLER|SENIOR"
        text role_tag "DRIVER|COPILOT|PASSENGER"
        jsonb special_needs "string[] DEFAULT []"
        timestamptz created_at "DEFAULT now()"
    }

    sessions {
        text token PK "base64url(24B) or demo-ayah-token"
        text trip_id FK "CASCADE"
        text member_id FK "CASCADE"
        timestamptz created_at "DEFAULT now()"
        timestamptz expires_at "NULLABLE"
    }

    items {
        text id PK "item_<uuid>"
        text trip_id FK "CASCADE"
        text assigned_to FK "members.id"
        text name "NOT NULL"
        text category "ESSENTIAL|HEALTH_MEDICINE|..."
        storage_zone storage_zone "CABIN|TRUNK|PERSONAL_BAG|ROOM"
        offload_policy offload_policy "MUST_OFFLOAD|STAY_IN_VEHICLE|CHECKOUT_ONLY"
        boolean is_perishable "DEFAULT false"
        item_priority priority "CRITICAL|HIGH|NORMAL"
        text icon_key "Fluent 3D key, DEFAULT box"
        int quantity "CHECK 1..99, DEFAULT 1"
        item_status status "PENDING|PACKED"
        text location_note "NULLABLE"
        int remind_count "CHECK >= 0, DEFAULT 0"
        boolean is_core_must_have "DEFAULT false"
        boolean from_past_trip "DEFAULT false"
        timestamptz updated_at "DEFAULT now()"
    }

    action_dedupes {
        text trip_id PK,FK "CASCADE"
        text client_action_id PK "Client UUID from offline-queue"
        text item_id FK "NULLABLE, SET NULL"
        text action "DONE|LATER"
        jsonb response_json "Snapshot {item} for idempotent replay"
        timestamptz created_at "DEFAULT now()"
    }

    trip_stops {
        text id PK "stop_<uuid>"
        text trip_id FK "CASCADE"
        jsonb place "Place {id,name,lat,lng}"
        stop_type stop_type "REST_AREA|FUEL|FOOD|OTHER"
        int planned_duration_min "CHECK > 0, DEFAULT 20"
        timestamptz started_at "NULLABLE"
        timestamptz completed_at "NULLABLE"
        stop_status status "PLANNED|ACTIVE|COMPLETED"
        timestamptz created_at "DEFAULT now()"
    }

    memories {
        text id PK "memory_<uuid>"
        text family_key "NOT NULL"
        text trip_id FK "NULLABLE, SET NULL"
        text member_id FK "NULLABLE, SET NULL"
        memory_scope scope "TRIP_ACTIVE|FAMILY_EPISODE"
        text content "NOT NULL"
        jsonb tags "string[] DEFAULT []"
        double_precision similarity "DEFAULT 0.9"
        text lightrag_track_id "INTERNAL, NULLABLE"
        timestamptz created_at "DEFAULT now()"
    }

    vision_scans {
        text id PK "scan_<uuid>"
        text trip_id FK "CASCADE"
        text member_id FK "NULLABLE, SET NULL"
        vision_context scan_context "VEHICLE_OFFLOAD|ROOM_CHECKOUT"
        vision_status status "CLEAN|WARNING|NEEDS_CONFIRMATION"
        jsonb detections "HITL-filtered VisionDetection[]"
        boolean is_sample "DEFAULT false"
        timestamptz created_at "DEFAULT now()"
    }

    trip_debriefs {
        text id PK "debrief_<uuid>"
        text trip_id UK,FK "1:1 UNIQUE, CASCADE"
        int distance_km "DEFAULT 0"
        int duration_min "DEFAULT 0"
        int stops_count "DEFAULT 0"
        int readiness_score "CHECK 0..100"
        jsonb saved_items "string[]"
        jsonb learnings "string[]"
        jsonb route "{origin,destination,stops}"
        jsonb phases "DebriefPhase[]"
        timestamptz created_at "DEFAULT now()"
    }

    escalation_logs {
        text id PK "alert_<uuid>"
        text trip_id FK "UK(trip_id, alert_key), CASCADE"
        text alert_key "UK(trip_id, alert_key)"
        smallint level "CHECK IN (1,2,3)"
        text title "NOT NULL"
        text message "NOT NULL"
        text item_id FK "NULLABLE, SET NULL"
        text triggered_by "displayName or monitor"
        jsonb payload_json "Optional enriched alert metadata"
        timestamptz created_at "DEFAULT now()"
    }

    push_subscriptions {
        text id PK "push_<uuid>"
        text trip_id FK "NULLABLE, CASCADE"
        text member_id FK "NULLABLE, SET NULL"
        text endpoint UK "Browser push endpoint URL"
        jsonb keys "{p256dh, auth}"
        push_sub_status status "ACTIVE|SUSPENDED"
        int last_error_code "NULLABLE"
        timestamptz last_success_at "NULLABLE"
        timestamptz created_at "DEFAULT now()"
    }
```

---

## 4. Ringkasan 11 Tabel & Alasan Keberadaan Masing-Masing Tabel

| # | Tabel | Peran Domain (`GLOSSARY.md`) | Alasan Tabel Ini Ada (Kenapa Tidak Digabung / Dihapus) | Pemilik Task (B1–B4) |
|---|---|---|---|---|
| 1 | **`trips`** | **Trip** (Aggregate Root) | Menjadi induk seluruh state perjalanan, kode 6-digit unik `/join`, state machine 8 **Phase** searah, toggle koneksi hardware (`telegramConnected`, `mibandEnabled`), guard atomic `plan_generated`, dan `phase_history` untuk kalkulasi durasi debrief. Tanpa root ini, kepemilikan token (`requireOwnership`) dan ruang isolasi `familyKey` tidak punya jangkar. | B1-01, B1-02, B3-05, B3-07, B4-01 |
| 2 | **`members`** | **Member** (Roster Keluarga) | Memisahkan identitas & hak akses tiap orang dalam satu **Trip** (maks. 8 orang). Kolom `age_group` adalah satu-satunya penentu gerbang `assertAdult()` (`403 ROLE_LOCKED` bagi `KID`/`TODDLER`/`SENIOR`), sementara `special_needs` menjadi konteks wajib Planner AI (B3-05). Tidak boleh ditaruh di JSONB pada `trips` karena `items.assigned_to`, `sessions.member_id`, dan `POST /trips/join` membutuhkan referential integrity FK. | B1-01, B1-02, B1-04, B3-02, B3-05 |
| 3 | **`sessions`** | Sesi Opaque Token | Memetakan token Bearer/`?token=` ke `(trip_id, member_id)` agar paritas 100% dengan `mock/server.mjs` (termasuk token literal `demo-ayah-token`). Dipisah dari `members` karena satu **Member** bisa login di beberapa perangkat sekaligus (mis. HP Ayah + browser juri), dan eksistensi barisnya langsung menurunkan flag `member.joined` tanpa kolom boolean yang rawan tidak sinkron. | B1-01, B1-02, B1-03 |
| 4 | **`items`** | Barang Bawaan (**Focus Card**) | Menyimpan seluruh item pengepakan dengan **Zone** (`storage_zone`), **Offload Policy** (`offload_policy`), flag prioritas (`is_perishable`, `is_core_must_have`, `from_past_trip`), status (`PENDING`/`PACKED`), dan counter `remind_count`. Menjadi entitas yang paling sering di-update (ketukan `SUDAH`/`NANTI`, CRUD `/plan`, AI Planner, Brain-Dump, Voice multi-tool, Vision matching), sehingga harus ternormalisasi dengan indeks `(trip_id, status)`. | B1-01, B1-04, B3-02, B3-04, B3-05, B3-06 |
| 5 | **`action_dedupes`** | Log Idempotensi Offline Queue | Menangani skenario kritis PWA offline (gunung/basement): `lib/offline-queue.ts` mengirim ulang `POST /actions` dengan `clientActionId` yang sama saat sinyal kembali. Tabel terpisah dengan PK komposit `(trip_id, client_action_id)` + snapshot `response_json` menjamin aksi `LATER` tidak menggandakan `remind_count`, tidak memancarkan SSE kedua, dan mengembalikan snapshot persis eksekusi pertama walau item sudah berubah kemudian. | B1-04 |
| 6 | **`trip_stops`** | **Stop** (Rest Area / SPBU) | Menyimpan pemberhentian sementara di fase `TRANSIT` beserta `place`, durasi rencana (`planned_duration_min`), dan timestamp `started_at`/`completed_at`. Terpisah agar Monitor Otonom (B4-01) bisa melakukan scan partial index `WHERE status = 'ACTIVE'` untuk memicu peringatan `T-5m` mini-sweep sebelum berangkat lagi (`stop_<stopId>_t5`), serta menyusun rute di Garmin Debrief. | B1-01, B1-05, B3-02, B3-07, B4-01 |
| 7 | **`memories`** | Memori Kerja & Episodik (**Flashback**) | Menyimpan dua lapis pengetahuan: `TRIP_ACTIVE` (lokasi barang saat ini: *"Tas obat di jok tengah"*) dan `FAMILY_EPISODE` (pelajaran lintas-trip untuk **Flashback**). Walaupun pencarian semantik utama memakai LightRAG (B2-02), tabel Postgres ini wajib ada sebagai **source of truth lokal + graceful fallback** saat LightRAG offline/timeout agar voice PTT, vision overlay, dan debrief tidak pernah error 500. | B1-01, B1-05, B2-02, B3-02, B3-07 |
| 8 | **`vision_scans`** | Audit **Vision Sweep** (HITL) | Mencatat hasil pemindaian kamera (`VEHICLE_OFFLOAD` / `ROOM_CHECKOUT`), status akhir hasil perhitungan kode HITL (`CLEAN`/`WARNING`/`NEEDS_CONFIRMATION`), serta array deteksi terfilter (`>=0.50`, `box_2d` 0..1000, `matchedItemId`). Menjadi audit trail bagi juri & sumber daftar `savedItems` saat menyusun debrief, tanpa menyimpan blob gambar 2 MB di database. | B3-06, B3-07 |
| 9 | **`trip_debriefs`** | Ringkasan Garmin Debrief (1:1) | Meng-cache hasil kalkulasi metrik perjalanan dan retrospektif AI (`learnings[]`) tepat satu kali per trip (`UNIQUE(trip_id)`). Tanpa tabel ini, setiap refresh halaman `/debrief` akan memanggil LLM ulang (lambat, mahal, dan wording berubah-ubah) serta tidak bisa menyimpan pre-seeded debrief untuk Jury Demo Trip. | B1-01 (seed), B3-07 |
| 10 | **`escalation_logs`** | Lock & Audit **Alert Level** 1–3 | Berfungsi ganda sebagai **distributed idempotency lock** (`UNIQUE(trip_id, alert_key)`) dan riwayat eskalasi. Mencegah cron monitor (B4-01) atau klik berulang mengirim badai alert Level 3 / Telegram / getaran Mi Band / Web Push untuk kondisi yang sama, sekaligus menyimpan payload yang di-emit ke SSE `alert.triggered`. | B4-01 |
| 11 | **`push_subscriptions`** | Langganan Web Push VAPID | Menyimpan endpoint & kunci enkripsi browser (`p256dh`, `auth`) dengan auth opsional (`trip_id` nullable agar user bisa mengaktifkan push dari `/settings` bahkan sebelum/saat sesi aktif). Dilengkapi `status` (`ACTIVE`/`SUSPENDED`) agar sender `web-push@4.0.0` (B2-03) dapat menerapkan kebijakan produksi: `404/410` hapus baris, `401/403` suspend tanpa membuang jejak error. | B1-02, B2-03, B4-01 |

---

## 5. Spesifikasi Detail Skema (Enums & 11 Tabel)

### 5.1 PostgreSQL Enums (12 Enum Kanonik)

| Enum Name (PG) | Drizzle Export | Nilai Valid | Sumber Kontrak |
|---|---|---|---|
| `trip_phase` | `tripPhaseEnum` | `DRAFT`, `PRE_DEPARTURE`, `TRANSIT`, `ARRIVAL_OFFLOADING`, `STAY`, `PRE_CHECKOUT`, `FINAL_SWEEP`, `COMPLETED` | `lib/types.ts:1-10` |
| `age_group` | `ageGroupEnum` | `ADULT`, `KID`, `TODDLER`, `SENIOR` | `lib/types.ts:14` |
| `storage_zone` | `storageZoneEnum` | `CABIN`, `TRUNK`, `PERSONAL_BAG`, `ROOM` | `lib/types.ts:49` |
| `offload_policy` | `offloadPolicyEnum` | `MUST_OFFLOAD`, `STAY_IN_VEHICLE`, `CHECKOUT_ONLY` | `lib/types.ts:48` |
| `item_priority` | `itemPriorityEnum` | `CRITICAL`, `HIGH`, `NORMAL` | `docs/SPEC.md:167` |
| `item_status` | `itemStatusEnum` | `PENDING`, `PACKED` | `lib/types.ts:47` |
| `stop_type` | `stopTypeEnum` | `REST_AREA`, `FUEL`, `FOOD`, `OTHER` | `mock/server.mjs:680` |
| `stop_status` | `stopStatusEnum` | `PLANNED`, `ACTIVE`, `COMPLETED` | `lib/types.ts:86` |
| `memory_scope` | `memoryScopeEnum` | `TRIP_ACTIVE`, `FAMILY_EPISODE` | `lib/types.ts:92` |
| `vision_context` | `visionContextEnum` | `VEHICLE_OFFLOAD`, `ROOM_CHECKOUT` | `mock/server.mjs:898` |
| `vision_status` | `visionStatusEnum` | `CLEAN`, `WARNING`, `NEEDS_CONFIRMATION` | `mock/server.mjs:925` |
| `push_sub_status` | `pushSubStatusEnum` | `ACTIVE`, `SUSPENDED` | `B2-03` |

*(Total 12 domain enum kecil yang mengunci semua nilai tertutup pada wire contract. Catatan migrasi: jangan hapus nilai enum tanpa migrasi baris lama; menambah nilai memakai `ALTER TYPE ... ADD VALUE`.)*

---

### 5.2 Tabel 1: `trips`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`trip_<uuid>`) |
| `family_key` | `familyKey` | `text` | NO | — | `"demo-family"` atau `` `family-${code}` `` |
| `family_name` | `familyName` | `text` | NO | — | Nama tampil keluarga (mis. `"Keluarga Pratama"`) |
| `code` | `code` | `varchar(6)` | NO | — | `UNIQUE`; `CHECK (code ~ '^[0-9]{6}$')` — **wajib string** agar leading zero terjaga |
| `origin` | `origin` | `jsonb` | NO | — | `$type<Place>()` (`{ id, name, lat, lng }`) |
| `destination` | `destination` | `jsonb` | NO | — | `$type<Place>()` (`{ id, name, lat, lng }`) |
| `departure_at` | `departureAt` | `timestamptz` | NO | — | `mode: "date"` → ISO-8601 UTC |
| `checkout_at` | `checkoutAt` | `timestamptz` | NO | — | `mode: "date"` → dipakai monitor `T-45m/15m/5m` |
| `vehicle_type` | `vehicleType` | `text` | NO | — | Mis. `"MPV"`, `"SUV"`, `"SEDAN"` |
| `phase` | `phase` | `trip_phase` | NO | `'DRAFT'` | Transisi searah (forward-only) |
| `distance_km` | `distanceKm` | `integer` | NO | `0` | `CHECK (distance_km >= 0)` |
| `telegram_connected` | `telegramConnected` | `boolean` | NO | `false` | Wire: `Trip.telegramConnected` |
| `miband_enabled` | `mibandEnabled` | `boolean` | NO | `false` | Wire: `Trip.mibandEnabled` |
| `plan_generated` | `planGenerated` | `boolean` | NO | `false` | **Internal** — guard atomic `B3-05` (`409 ALREADY_GENERATED`) |
| `phase_history` | `phaseHistory` | `jsonb` | NO | `'[]'::jsonb` | **Internal** — `$type<DebriefPhase[]>()` untuk `B3-07` |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Wire: `Trip.createdAt` |
| `completed_at` | `completedAt` | `timestamptz` | YES | `NULL` | Diisi saat masuk fase `COMPLETED` |

**Indeks:**
- `trips_code_uidx` (`UNIQUE (code)`) — lookup `GET /api/trips/by-code/:code` & `POST /api/trips/join`.
- `trips_family_key_idx` (`(family_key)`) — query `GET /api/families/:familyKey/flashback` & `GET /api/flashback`.
- `trips_active_monitor_idx` (`(phase, checkout_at) WHERE phase IN ('PRE_DEPARTURE', 'TRANSIT', 'PRE_CHECKOUT', 'FINAL_SWEEP')`) — partial index khusus loop cron B4-01.

**Invariant:**
- Transisi fase hanya boleh maju sesuai urutan indeks `PHASES`; jika mundur/sama → `409 INVALID_TRANSITION`.
- Klaim `plan/generate` memakai atomic conditional update:
  `UPDATE trips SET plan_generated = true WHERE id = $1 AND phase = 'DRAFT' AND plan_generated = false RETURNING id`.
- Proyeksi wire `Trip` (`lib/types.ts:29-45`) **tidak** menyertakan `planGenerated` dan `phaseHistory`.

---

### 5.3 Tabel 2: `members`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`mem_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `display_name` | `displayName` | `text` | NO | — | Mis. `"Ayah"`, `"Ibu"`, `"Anak"` |
| `role` | `role` | `text` | NO | — | `"ayah" \| "ibu" \| "anak" \| "lainnya"` |
| `age_group` | `ageGroup` | `age_group` | NO | — | Penentu `assertAdult()` (`ADULT` saja) |
| `role_tag` | `roleTag` | `text` | NO | `'PASSENGER'` | `"DRIVER" \| "COPILOT" \| "PASSENGER"` |
| `special_needs` | `specialNeeds` | `jsonb` | NO | `'[]'::jsonb` | `$type<string[]>()` (mis. `["mabuk-darat", "alergi"]`) |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | **Internal** (opsional; menjaga urutan roster deterministik) |

**Indeks:**
- `members_trip_id_idx` (`(trip_id, created_at)`) — FK index + urutan roster konsisten pada `GET /api/trips/:tripId` dan `GET /api/trips/by-code/:code`.

**Invariant:**
- Maksimal **8 anggota per trip** (1 host + maks. 7 ekstra → `400 TOO_MANY_MEMBERS` pada `POST /api/trips`).
- Flag `joined` di response `GET /api/trips/:tripId` diturunkan via `LEFT JOIN` / subquery `EXISTS` ke `sessions`.

---

### 5.4 Tabel 3: `sessions`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `token` | `token` | `text` | NO | — | `PRIMARY KEY` (`base64url` 32 char atau `"demo-ayah-token"`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `member_id` | `memberId` | `text` | NO | — | `FK → members(id) ON DELETE CASCADE` |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Waktu pembuatan token |
| `expires_at` | `expiresAt` | `timestamptz` | YES | `NULL` | `NULL` = tidak kedaluwarsa (demo); jika terisi, `auth.ts` cek `expiresAt > now()` |

**Indeks:**
- PK pada `token` — single-row index lookup untuk setiap request ber-Bearer dan SSE `?token=`.
- `sessions_trip_member_idx` (`(trip_id, member_id)`) — menghitung `joined` per member dan menemukan token Ayah pada `GET /api/demo/trip`.

**Invariant:**
- `member_id` harus milik `trip_id` yang sama (divalidasi di `createTrip` & `joinTrip`).
- Token tidak pernah dicetak di log error atau `/api/health`.

---

### 5.5 Tabel 4: `items`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`item_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `assigned_to` | `assignedTo` | `text` | NO | — | `FK → members(id) ON DELETE CASCADE` |
| `name` | `name` | `text` | NO | — | Nama barang |
| `category` | `category` | `text` | NO | — | `ESSENTIAL \| SNACK_DRINK \| HEALTH_MEDICINE \| VEHICLE \| KID_GEAR \| WEATHER \| DOCUMENT` |
| `storage_zone` | `storageZone` | `storage_zone` | NO | — | GLOSSARY: **Zone** (`CABIN \| TRUNK \| PERSONAL_BAG \| ROOM`) |
| `offload_policy` | `offloadPolicy` | `offload_policy` | NO | — | GLOSSARY: **Offload Policy** (`MUST_OFFLOAD \| STAY_IN_VEHICLE \| CHECKOUT_ONLY`) |
| `is_perishable` | `isPerishable` | `boolean` | NO | `false` | Prioritas atas saat `ARRIVAL_OFFLOADING` |
| `priority` | `priority` | `item_priority` | NO | `'NORMAL'` | `CRITICAL \| HIGH \| NORMAL` |
| `icon_key` | `iconKey` | `text` | NO | `'box'` | Kunci Fluent 3D Emoji valid |
| `quantity` | `quantity` | `integer` | NO | `1` | `CHECK (quantity >= 1 AND quantity <= 99)` |
| `status` | `status` | `item_status` | NO | `'PENDING'` | `PENDING \| PACKED` |
| `location_note` | `locationNote` | `text` | YES | `NULL` | Mis. `"Jok tengah"` |
| `remind_count` | `remindCount` | `integer` | NO | `0` | `CHECK (remind_count >= 0)`; naik `+1` pada action `LATER` |
| `is_core_must_have` | `isCoreMustHave` | `boolean` | NO | `false` | Core-6 Gate flag (`B3-05`) |
| `from_past_trip` | `fromPastTrip` | `boolean` | NO | `false` | Badge `From past trip` / tab `PAST` (`B3-05`) |
| `updated_at` | `updatedAt` | `timestamptz` | NO | `now()` | Diperbarui pada setiap mutasi (`mergeItem` race guard) |

**Indeks:**
- **Dilarang:** indeks satu-kolom `(trip_id)` terpisah — redundan terhadap prefiks kiri `items_trip_status_idx` di bawah (write amplification di tabel terpanas). Fetch daftar item sudah terlayani indeks komposit itu.
- `items_trip_status_idx` (`(trip_id, status)`) — hitung progress (`PACKED` vs total) dan scan item `PENDING` oleh monitor B4-01 & Vision Sweep B3-06.
- `items_assigned_to_idx` (`(assigned_to)`) — FK index wajib (`prisma-migration-reviewer`).

**Invariant:**
- `assigned_to` wajib merupakan `member.id` yang memiliki `trip_id` sama dengan item (`PATCH/POST items` → `400 VALIDATION`).
- Semua kolom tabel `items` cocok 1:1 dengan `Item` di [lib/types.ts](../../../lib/types.ts#L51-L71) sehingga `select()` langsung menjadi payload wire tanpa mapper.

---

### 5.6 Tabel 5: `action_dedupes`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `trip_id` | `tripId` | `text` | NO | — | `PK (bagian 1)`, `FK → trips(id) ON DELETE CASCADE` |
| `client_action_id` | `clientActionId` | `text` | NO | — | `PK (bagian 2)` — ID unik dari `lib/offline-queue.ts` |
| `item_id` | `itemId` | `text` | YES | `NULL` | `FK → items(id) ON DELETE SET NULL` |
| `action` | `action` | `text` | NO | — | `CHECK (action IN ('DONE', 'LATER'))` |
| `response_json` | `responseJson` | `jsonb` | NO | — | `$type<{ item: Item }>()` — snapshot respons eksekusi pertama |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Audit waktu eksekusi |

**Indeks:**
- Composite `PRIMARY KEY (trip_id, client_action_id)` — menangani lookup & `ON CONFLICT DO NOTHING` secara atomik.
- `action_dedupes_item_id_idx` (`(item_id)`) — FK index agar `DELETE FROM items` (`ON DELETE SET NULL`) tidak memindai tabel penuh.

**Alur Transaksi Anti-Race (`B1-04`):**
```ts
// Di dalam db.transaction(async (tx) => { ... }):
// 1. Cek/insert dengan onConflictDoNothing pada (tripId, clientActionId) setelah
//    mengunci baris item (SELECT ... FOR UPDATE) atau insert-first dengan placeholder
//    lalu update responseJson dalam transaksi yang sama.
// 2. Jika onConflictDoNothing mengembalikan [] -> baca response_json yang sudah committed
//    dan kembalikan { ...prior.responseJson, deduped: true } TANPA emit SSE kedua.
// 3. Jika insert menang -> update items (status + remindCount + updatedAt),
//    simpan snapshot ke response_json, commit, lalu emit SSE `item.updated` tepat 1x.
```
> **Penting:** Membungkus `insert(actionDedupes)` + `update(items)` dalam **satu transaksi** mencegah dua request offline paralel dengan `clientActionId` sama saling menimpa `remindCount`.

---

### 5.7 Tabel 6: `trip_stops`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`stop_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `place` | `place` | `jsonb` | NO | — | `$type<Place>()` (`{ id, name, lat, lng }`) — paritas `lib/types.ts:81` |
| `stop_type` | `stopType` | `stop_type` | NO | `'REST_AREA'` | `REST_AREA \| FUEL \| FOOD \| OTHER` |
| `planned_duration_min` | `plannedDurationMin` | `integer` | NO | `20` | `CHECK (planned_duration_min > 0)` |
| `started_at` | `startedAt` | `timestamptz` | YES | `NULL` | Diisi saat status menjadi `ACTIVE` (jika masih `NULL`) |
| `completed_at` | `completedAt` | `timestamptz` | YES | `NULL` | Diisi saat status menjadi `COMPLETED` |
| `status` | `status` | `stop_status` | NO | `'PLANNED'` | `PLANNED \| ACTIVE \| COMPLETED` |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | **Internal** — tie-breaker sort saat `started_at IS NULL` |

**Indeks:**
- `trip_stops_trip_started_idx` (`(trip_id, started_at)`) — urutan kronologis di `GET /api/trips/:tripId` & `/debrief`.
- `trip_stops_active_idx` (`(trip_id, started_at) WHERE status = 'ACTIVE'`) — partial index untuk monitor B4-01 (`stop_<stopId>_t5`).

---

### 5.8 Tabel 7: `memories`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`memory_<uuid>`) |
| `family_key` | `familyKey` | `text` | NO | — | Partisi lintas-trip (`"demo-family"`, `"family-<code>"`) |
| `trip_id` | `tripId` | `text` | YES | `NULL` | `FK → trips(id) ON DELETE SET NULL` (episode tetap hidup walau trip lama dihapus) |
| `member_id` | `memberId` | `text` | YES | `NULL` | `FK → members(id) ON DELETE SET NULL` |
| `scope` | `scope` | `memory_scope` | NO | — | `TRIP_ACTIVE \| FAMILY_EPISODE` |
| `content` | `content` | `text` | NO | — | Teks catatan lokasi atau cerita pelajaran trip |
| `tags` | `tags` | `jsonb` | NO | `'[]'::jsonb` | `$type<string[]>()` |
| `similarity` | `similarity` | `double precision` | NO | `0.9` | Skor dasar (`0.05..0.99`) untuk fallback deterministik (`B1-05`, `B3-07`) |
| `lightrag_track_id` | `lightragTrackId` | `text` | YES | `NULL` | **Internal** — `trackId` hasil mirror async LightRAG (B2-02 / B3-07) |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Waktu pencatatan |

**Indeks:**
- `memories_trip_id_idx` (`(trip_id)`) — FK index + filter `TRIP_ACTIVE`.
- `memories_family_scope_idx` (`(family_key, scope, created_at DESC)`) — query `GET /api/trips/:tripId/memories` (`trip_id = ? OR family_key = ?`) dan fallback Flashback `scope = 'FAMILY_EPISODE'`.

**Catatan Proyeksi Wire:**
- `GET /api/trips/:tripId/memories` mengembalikan `{ id, content, scope, similarity, createdAt }` (urut `similarity DESC`, tanpa `lightragTrackId`).
- `POST /api/trips/:tripId/memories` mengembalikan `{ memory: { id, familyKey, tripId, memberId, scope, content, tags, similarity, createdAt } }`.

---

### 5.9 Tabel 8: `vision_scans`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`scan_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `member_id` | `memberId` | `text` | YES | `NULL` | `FK → members(id) ON DELETE SET NULL` |
| `scan_context` | `scanContext` | `vision_context` | NO | — | `VEHICLE_OFFLOAD \| ROOM_CHECKOUT` |
| `status` | `status` | `vision_status` | NO | — | `CLEAN \| WARNING \| NEEDS_CONFIRMATION` (hasil kode HITL, bukan VLM) |
| `detections` | `detections` | `jsonb` | NO | `'[]'::jsonb` | `$type<VisionDetection[]>()` — terfilter `confidence >= 0.50` & `box_2d` ter-clamp `0..1000` |
| `is_sample` | `isSample` | `boolean` | NO | `false` | Membedakan `sample: true` demo vs foto kamera nyata |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Waktu sweep |

**Indeks:**
- `vision_scans_trip_created_idx` (`(trip_id, created_at DESC)`) — riwayat scan per trip & derivasi `savedItems` di B3-07.

---

### 5.10 Tabel 9: `trip_debriefs`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`debrief_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `UNIQUE`, `FK → trips(id) ON DELETE CASCADE` (relasi 1:1) |
| `distance_km` | `distanceKm` | `integer` | NO | `0` | `CHECK (distance_km >= 0)` |
| `duration_min` | `durationMin` | `integer` | NO | `0` | `CHECK (duration_min >= 0)` |
| `stops_count` | `stopsCount` | `integer` | NO | `0` | `CHECK (stops_count >= 0)` |
| `readiness_score` | `readinessScore` | `integer` | NO | `0` | `CHECK (readiness_score >= 0 AND readiness_score <= 100)` |
| `saved_items` | `savedItems` | `jsonb` | NO | `'[]'::jsonb` | `$type<string[]>()` |
| `learnings` | `learnings` | `jsonb` | NO | `'[]'::jsonb` | `$type<string[]>()` (3–4 butir dari AI retrospective) |
| `route` | `route` | `jsonb` | NO | — | `$type<{ origin: Place; destination: Place; stops: Place[] }>()` |
| `phases` | `phases` | `jsonb` | NO | `'[]'::jsonb` | `$type<DebriefPhase[]>()` |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | **Internal** — waktu pembuatan cache debrief |

**Indeks:**
- `trip_debriefs_trip_id_uidx` (`UNIQUE (trip_id)`) — O(1) short-circuit lookup pada `GET /api/trips/:tripId/debrief` + proteksi `onConflictDoNothing` terhadap dua request `/debrief` paralel.

---

### 5.11 Tabel 10: `escalation_logs`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`alert_<uuid>`) |
| `trip_id` | `tripId` | `text` | NO | — | `FK → trips(id) ON DELETE CASCADE` |
| `alert_key` | `alertKey` | `text` | NO | — | Kunci stabil monitor (`checkout_t5`, `stop_<id>_t5`, dll.) atau manual (`manual_l3_<ts>`) |
| `level` | `level` | `smallint` | NO | — | `CHECK (level IN (1, 2, 3))` — GLOSSARY: **Alert Level** |
| `title` | `title` | `text` | NO | — | Judul peringatan |
| `message` | `message` | `text` | NO | — | Pesan kontekstual peringatan |
| `item_id` | `itemId` | `text` | YES | `NULL` | `FK → items(id) ON DELETE SET NULL` |
| `triggered_by` | `triggeredBy` | `text` | NO | — | `member.displayName` (manual) atau `"monitor"` (cron) |
| `payload_json` | `payloadJson` | `jsonb` | YES | `NULL` | **Internal/Enrichment** — `itemName`, `ownerName`, `locationNote`, status kirim Telegram/Push |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Waktu pemicuan (`alert.createdAt`) |

**Indeks:**
- `escalation_logs_trip_alert_key_uidx` (`UNIQUE (trip_id, alert_key)`) — **Idempotency Lock** wajib untuk `B4-01`.
- `escalation_logs_trip_created_idx` (`(trip_id, created_at DESC)`) — audit riwayat eskalasi per trip.
- `escalation_logs_item_id_idx` (`(item_id)`) — FK index untuk `ON DELETE SET NULL`.

---

### 5.12 Tabel 11: `push_subscriptions`

| Kolom SQL | Drizzle Prop | Tipe PG | Null | Default | Constraint / Catatan Wire |
|---|---|---|---|---|---|
| `id` | `id` | `text` | NO | — | `PRIMARY KEY` (`push_<uuid>`) |
| `trip_id` | `tripId` | `text` | YES | `NULL` | `FK → trips(id) ON DELETE CASCADE` (opsional karena `/api/push/subscribe` auth opsional) |
| `member_id` | `memberId` | `text` | YES | `NULL` | `FK → members(id) ON DELETE SET NULL` |
| `endpoint` | `endpoint` | `text` | NO | — | `UNIQUE` — URL endpoint Push Service (FCM/Apple/Mozilla) |
| `keys` | `keys` | `jsonb` | NO | `'{}'::jsonb` | `$type<Record<string, string>>()` (`p256dh`, `auth`) — **jangan pernah di-log** |
| `status` | `status` | `push_sub_status` | NO | `'ACTIVE'` | `ACTIVE \| SUSPENDED` (kebijakan `B2-03`: 401/403 → `SUSPENDED`, 404/410 → `DELETE`) |
| `last_error_code` | `lastErrorCode` | `integer` | YES | `NULL` | Status HTTP terakhir dari `WebPushError.statusCode` |
| `last_success_at` | `lastSuccessAt` | `timestamptz` | YES | `NULL` | Timestamp pengiriman berhasil terakhir |
| `created_at` | `createdAt` | `timestamptz` | NO | `now()` | Waktu registrasi |

**Indeks:**
- `push_subscriptions_endpoint_uidx` (`UNIQUE (endpoint)`) — upsert bersih ketika perangkat yang sama re-subscribe (`onConflictDoUpdate` mengaktifkan kembali `status = 'ACTIVE'` dan memperbarui `trip_id`/`member_id`/`keys`).
- `push_subscriptions_trip_active_idx` (`(trip_id) WHERE status = 'ACTIVE'`) — partial index untuk fan-out `sendAlertPush({ tripId })` (B2-03 / B4-01).

---

## 6. Project Structure & Canonical Code Style

### Project Structure (Nol Barrel `index.ts`)
```text
drizzle.config.ts                # Membaca DATABASE_URL dari .env.local -> .env; schema: lib/server/db/schema.ts
drizzle/                         # Output SQL migration dari `drizzle-kit generate`
lib/server/db/
├── client.ts                    # Singleton postgres.js + drizzle(conn, { schema }) + guard globalThis dev (~20 LOC)
├── schema.ts                    # 12 pgEnum + 11 pgTable + tipe $inferSelect/$inferInsert (<= 220 LOC)
└── seed.ts                      # Idempotent seed Jury Demo Trip ("482910") + Past Trip ("771204") (<= 220 LOC)
```
> **Catatan Batas Ukuran File (`BACKEND-ARCHITECTURE-AND-PROMPTS.md` §2):** Jika `schema.ts` mendekati 220 baris, pisahkan enum/tipe ke `lib/server/db/enums.ts` dan tabel ke `lib/server/db/schema.ts` (tetap **tanpa** `index.ts`).

### Code Style (Idiomatis Drizzle 0.45.4 + `postgres@4.3.0`)
```ts
// lib/server/db/schema.ts (potongan kanonik — perhatikan camelCase prop + snake_case SQL + mode:"date")
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type { DebriefPhase, Item, Place } from "@/lib/types";

export const tripPhaseEnum = pgEnum("trip_phase", [
  "DRAFT", "PRE_DEPARTURE", "TRANSIT", "ARRIVAL_OFFLOADING",
  "STAY", "PRE_CHECKOUT", "FINAL_SWEEP", "COMPLETED",
]);

export const trips = pgTable(
  "trips",
  {
    id: text("id").primaryKey(),
    familyKey: text("family_key").notNull(),
    familyName: text("family_name").notNull(),
    code: varchar("code", { length: 6 }).notNull(),
    origin: jsonb("origin").$type<Place>().notNull(),
    destination: jsonb("destination").$type<Place>().notNull(),
    departureAt: timestamp("departure_at", { withTimezone: true, mode: "date" }).notNull(),
    checkoutAt: timestamp("checkout_at", { withTimezone: true, mode: "date" }).notNull(),
    vehicleType: text("vehicle_type").notNull(),
    phase: tripPhaseEnum("phase").notNull().default("DRAFT"),
    distanceKm: integer("distance_km").notNull().default(0),
    telegramConnected: boolean("telegram_connected").notNull().default(false),
    mibandEnabled: boolean("miband_enabled").notNull().default(false),
    planGenerated: boolean("plan_generated").notNull().default(false),
    phaseHistory: jsonb("phase_history").$type<DebriefPhase[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
  },
  (t) => [
    uniqueIndex("trips_code_uidx").on(t.code),
    index("trips_family_key_idx").on(t.familyKey),
    index("trips_active_monitor_idx")
      .on(t.phase, t.checkoutAt)
      .where(sql`${t.phase} IN ('PRE_DEPARTURE', 'TRANSIT', 'PRE_CHECKOUT', 'FINAL_SWEEP')`),
    check("trips_code_digits_chk", sql`${t.code} ~ '^[0-9]{6}$'`),
    check("trips_distance_nonneg_chk", sql`${t.distanceKm} >= 0`),
  ],
);

export const actionDedupes = pgTable(
  "action_dedupes",
  {
    tripId: text("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
    clientActionId: text("client_action_id").notNull(),
    itemId: text("item_id").references(() => items.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    responseJson: jsonb("response_json").$type<{ item: Item }>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.tripId, t.clientActionId] }),
    index("action_dedupes_item_id_idx").on(t.itemId),
    check("action_dedupes_action_chk", sql`${t.action} IN ('DONE', 'LATER')`),
  ],
);
```

---

## 7. Strategi Seeding Idempoten (`lib/server/db/seed.ts`)

Diadaptasi dari aturan topological dependency ordering & idempotent upsert (`db-seed-generator`):

### Urutan Topologi Insert (Induk → Anak)
1. **`trips`** (2 baris dengan ID deterministik untuk idempotensi):
   - Past Trip: `id = "trip_demo_past_lembang"`, `code = "771204"`, `familyKey = "demo-family"`, `phase = "COMPLETED"`, `distanceKm = 154`, `completedAt = 2026-11-16T05:30:00.000Z`.
   - Active Demo Trip: `id = "trip_demo_active_lembang"`, `code = "482910"`, `familyKey = "demo-family"`, `familyName = "Keluarga Pratama"`, `phase = "ARRIVAL_OFFLOADING"`, `origin = Jakarta`, `destination = Lembang`, `vehicleType = "MPV"`, `distanceKm = 154`, `telegramConnected = false`, `mibandEnabled = false`, `planGenerated = true`.
2. **`members`** (4 baris):
   - Active Trip: `mem_demo_ayah` (Ayah / `ayah` / `ADULT` / `DRIVER`), `mem_demo_ibu` (Ibu / `ibu` / `ADULT` / `COPILOT`), `mem_demo_anak` (Anak / `anak` / `KID` / `PASSENGER`).
   - Past Trip: `mem_demo_past_ayah` (Ayah / `ayah` / `ADULT` / `DRIVER`).
3. **`sessions`** (1 baris kanonik):
   - `token = "demo-ayah-token"`, `tripId = "trip_demo_active_lembang"`, `memberId = "mem_demo_ayah"`.
4. **`items`** (8 baris pada Active Trip — 2 `PACKED` + 6 `PENDING` = progress **2/8 = 25%**, persis `mock/server.mjs:242-249`):
   - Koper keluarga, Tas obat (`CRITICAL`, `"Jok tengah"`), Susu kotak & buah (`isPerishable: true`), Charger HP, Botol minum anak (`STAY_IN_VEHICLE`), Jas hujan (`STAY_IN_VEHICLE`), Dokumen & STNK (`PACKED`, `CRITICAL`), Perlengkapan mandi (`PACKED`, `CHECKOUT_ONLY`).
5. **`trip_stops`** (2 baris pada Active Trip):
   - Rest Area KM 57 (`REST_AREA`, `COMPLETED`, 25 mnt) dan SPBU KM 88 (`FUEL`, `ACTIVE`, 15 mnt).
6. **`memories`** (3 baris):
   - 2 `TRIP_ACTIVE` (Tas obat di jok tengah `0.88`, Charger HP di tas selempang hitam `0.84`).
   - 1 `FAMILY_EPISODE` tertaut ke `trip_demo_past_lembang` (cerita hujan KM 88 & susu basi, tags `['lembang', 'gunung', 'hujan', 'susu']`, `similarity = 0.81` → lolos gate Flashback `>= 0.72`).
7. **`trip_debriefs`** (1 baris untuk Active Trip — persis `mock/server.mjs:276-286`, `readinessScore = 87`, 3 `savedItems`, 3 `learnings`, 4 `phases`).

### Aturan Idempotensi Ketat (`B1-01` Risiko #2)
- Seluruh insert seed memakai **ID deterministik** + `.onConflictDoNothing()` — **JANGAN** memakai `DELETE`/`TRUNCATE` di `ensureDemoSeed()` karena `GET /api/demo/trip` hanya memastikan demo trip ada dan **tidak boleh menghapus data trip buatan user** atau mereset mutasi yang sedang diuji.
- Menjalankan `npm run db:seed` dua kali berturut-turut harus menghasilkan jumlah baris yang identik persis tanpa error duplikat.

---

## 8. Migration, Query & Performance Guardrails

Diadaptasi dari `prisma-migration-reviewer` dan `prisma-query-optimizer` untuk PostgreSQL + Drizzle:

### Checklist Keamanan Migrasi
- [ ] Nol `DROP TABLE` / `DROP COLUMN` tanpa strategi rename sementara (`_deprecated_*`).
- [ ] Nol `SET NOT NULL` pada kolom eksisting tanpa backfill `UPDATE` terlebih dahulu.
- [ ] Nol penghapusan nilai `pgEnum` tanpa memigrasikan baris yang masih memakainya.
- [ ] Setiap kolom FK yang dipakai filter/join memiliki indeks pendukung; kolom `member_id` di `memories`/`vision_scans`/`push_subscriptions` **wajib** punya indeks tersendiri (bukan sekadar kolom kedua komposit).
- [ ] Semua kolom waktu memakai `timestamptz` (UTC), bukan `timestamp without time zone`.
- [ ] `client.ts` memakai connection pool `max: 10` (env `DATABASE_POOL_MAX`, rumus `2 × vCPU`, cap aman di bawah PG `max_connections=100`) + `queue_timeout: 10` (gagal keras, bukan hang diam) + `idle_timeout: 30` + guard `globalThis` (anti-exhaustion saat Next.js HMR). **`max_lifetime` dibiarkan default** (acak 30–60 mnt per koneksi). **Tanpa** `prepare: false` pada koneksi Docker/VPS langsung (default `prepare: true` benar); `prepare: false` (+ `max_pipeline: 1` untuk Supavisor) hanya bila `DATABASE_URL` menunjuk pooler transaction-mode **lama tanpa `max_prepared_statements`** (PgBouncer ≥1.21 sudah mendukungnya, jadi default tetap benar di sana).

### Pola Query Anti-N+1 (Wajib di `lib/server/services/*`)
- **`GET /api/trips/:tripId` (Bundle):** Eksekusi **4 query paralel** via `Promise.all([getTrip, getMembersWithJoined, getItems, getStops])` **manual join + proyeksi kolom eksplisit** (bukan relational `db.query…with` di jalur panas — SQL-nya opak, menarik kolom internal, dan membuang keuntungan pipeline postgres.js). Maks. 4 round-trip konstan, nol loop query per member/item. Flag `joined` dihitung dalam 1 query SQL menggunakan `EXISTS (SELECT 1 FROM sessions s WHERE s.trip_id = members.trip_id AND s.member_id = members.id)` — bukan loop N+1! `progress` diturunkan dari array `items` yang sudah diambil (tanpa query hitung ke-5).
- **Auth adalah 1 JOIN, bukan 3 lookup:** `auth.ts` menyelesaikan `sessions JOIN members JOIN trips ON … WHERE s.token = $1` dalam **satu round-trip**, memproyeksikan hanya `tripId, memberId, displayName, role, ageGroup, phase, expiresAt`. Di mode demo, biaya ini mendominasi jumlah query — jangan tarik `trips.*`.
- **Monitor B4-01 (`evaluateActiveTripsOnce`):** Hanya scan trip aktif lewat partial index `trips_active_monitor_idx` dan stop aktif lewat `trip_stops_active_idx`, dengan **`SET LOCAL statement_timeout = '5000'` DAN `SET LOCAL lock_timeout = '2000'` di dalam `db.transaction`** (di luar transaksi keduanya no-op di Drizzle postgres-js; `statement_timeout` sendiri tidak membatasi tunggu lock) agar cron tidak pernah menahan lock request user.
- **Proyeksi Kolom Selektif:** Query publik `trips` mengecualikan `planGenerated` dan `phaseHistory`; query `memories` mengecualikan `lightragTrackId`, `tags` pada jalur list; query `push_subscriptions` tidak pernah mengekspos `keys` ke response atau log — **`keys` hanya boleh di-select oleh sender** (`endpoint, keys WHERE trip_id = ? AND status = 'ACTIVE'`), tidak pernah di jalur subscribe/audit.
- **`phase_history` wajib satu conditional UPDATE atomik** (bukan read-modify-write di kode TS): `UPDATE trips SET phase = $to, phase_history = phase_history || jsonb_build_array(…), completed_at = … WHERE id = $1 AND phase = $from RETURNING phase` — 0 baris = `409 INVALID_TRANSITION`. Write amplification bukan isu: ≤7 transisi seumur trip, ~500 B jsonb, tanpa TOAST.
- **Hanya satu proses Node.** Ring buffer SSE dan loop monitor bersifat process-local; menjalankan >1 worker/proses akan memecah replay dan menggandakan loop secara diam-diam. Ini guardrail keras, bukan preferensi.
- **Indeks yang dilarang:** indeks satu-kolom `(trip_id)` di `items` redundan terhadap prefiks kiri `(trip_id, status)` — jangan dibuat (write amplification di tabel terpanas). Partial index trip aktif menyertakan kolom `departure_at` via `INCLUDE` (gate `pre_dep_t30` memfilter darinya).
- **Migrasi:** `db:generate` + `db:migrate` sejak hari pertama di VPS demo; `db:push` hanya untuk DB lokal sekali pakai (introspeksi DB hidup tanpa riwayat, bisa divergen schema↔repo diam-diam, dan `ALTER TYPE … ADD VALUE` enum tidak bisa di dalam blok transaksi).
- **Retensi wajib sebelum deploy nyata:** `action_dedupes` dan `escalation_logs` tumbuh tak terbatas dengan snapshot penuh — tambahkan prune berbasis `created_at` (mis. >90 hari) sebelum produksi; di skala demo tidak berbahaya.

---

## 9. Testing Strategy & Boundaries

### Testing Strategy
- **Lokasi Test:** `tests/backend-b1-db.test.mjs` (Node native `node --test`, mengikuti `npm run test`).
- **Yang Harus Diuji (Integration terhadap Postgres nyata):**
  1. `db:push` + `db:seed` dijalankan **2× berturut-turut** → idempoten (jumlah baris exact: 2 trips, 4 members, 1 session, 8 items, 2 stops, 3 memories, 1 debrief).
  2. `trips.code` menyimpan leading zero (`"004821"`) dan menolak kode duplikat / non-digit.
  3. `action_dedupes`: dua request paralel dengan `(tripId, clientActionId)` sama → `remindCount` hanya naik `1×` dan replay mengembalikan snapshot item pertama.
  4. `escalation_logs`: insert dua kali dengan `(tripId, alertKey)` sama → insert kedua mengembalikan `[]` (`onConflictDoNothing`).
  5. `trips.plan_generated`: dua update kondisional paralel → hanya satu yang menang, yang kedua menerima `0 rows` → `409 ALREADY_GENERATED`.
  6. `push_subscriptions`: upsert pada `endpoint` yang sama mengembalikan status `SUSPENDED` → `ACTIVE`; delete pada `404/410` tidak meninggalkan orphan.
  7. `ON DELETE CASCADE` / `ON DELETE SET NULL`: menghapus trip membersihkan child table, sementara menghapus item tidak merusak baris `action_dedupes` atau `escalation_logs`.
  8. **Saturasi pool:** dua GET bundle konkuren tidak mengantre tanpa batas — dengan `queue_timeout: 10`, kegagalan muncul sebagai error, bukan hang; assert waktu tunggu < ambang.
  9. **Pemakaian indeks:** `pg_stat_user_indexes` menunjukkan `idx_scan > 0` untuk indeks bundle/auth/monitor (dan tidak ada indeks redundan `(trip_id)` pada `items`).
  10. **Ambang ukur demo-day:** bundle p95 > 50 ms → periksa antrean pool dulu, indeks kedua; auth > 30% total waktu DB → JOIN sudah dipakai, pertimbangkan cache token; seq scan pada tabel >100k baris → kerja indeks dimulai. Di bawah semua ambang: ship apa adanya, ukur ulang pasca-hackathon.

### Boundaries
- **Always:** Gunakan Drizzle typed query builder (`eq`, `and`, `sql` berparameter); jalankan `npm run typecheck:fast` setelah edit `schema.ts`; jaga konsistensi `lib/types.ts`.
- **Ask First:** Menambah tabel ke-12, menambah ekstensi Postgres (`pgvector`), atau mengubah constraint `UNIQUE`/`ENUM` yang memengaruhi migrasi data eksisting.
- **Never:** Menyimpan `imageBase64` di Postgres; membuat `lib/server/db/index.ts` (melanggar `barrels:check`); me-log `DATABASE_URL`, `sessions.token`, atau `push_subscriptions.keys`; mengimpor dari `app/` atau `components/` di dalam `lib/server/db/*`.

---

## 10. Success Criteria

Spesifikasi ini dianggap **terpenuhi penuh** saat implementasi B1–B4 lulus seluruh kondisi terukur berikut:
1. `drizzle-kit generate` + `migrate` menerapkan seluruh 12 enum, 11 tabel, 20 indeks/unique constraint (tanpa indeks redundan `(trip_id)` pada `items`), dan 11 check constraint ke PostgreSQL kosong tanpa error. (`db:push` hanya untuk DB lokal sekali pakai.)
2. `npm run db:seed` idempoten (2× run sukses) dan menghasilkan bundle `GET /api/trips/:tripId` yang secara struktural **identik 100%** dengan [mock/server.mjs](../../../mock/server.mjs) (progress `2/8 = 25%`, 3 member dengan Ayah `joined: true`, 2 stop, 3 memori).
3. Seluruh 19 task di [docs/prompts/backend/INDEX.md](../backend/INDEX.md) (B1-01 s.d. B4-02) dapat diimplementasikan **tanpa menambah satu pun tabel baru** dan **tanpa lapisan DTO mapper manual**.
4. Semua invariant konkurensi (`action_dedupes`, `escalation_logs`, `plan_generated`, `trip_debriefs`) terverifikasi di level database lewat `onConflictDoNothing` / conditional `UPDATE`.
5. `npm run check` (`typecheck`, `lint`, `deps:check`, `hygiene:check`, `barrels:check`, `test`) dan `npm run build` hijau.

---

## 11. Open Questions (Keputusan Ringan Sebelum Implementasi B1-01)

1. **`trips.code` saat trip `COMPLETED`:** Saat ini `UNIQUE(code)` bersifat global permanen antar seluruh trip (paritas `mock/server.mjs:449`). Dengan ruang 1.000.000 kode 6-digit, kolisi di demo nyaris nol — apakah sudah cukup global `UNIQUE(code)` atau ingin partial unique khusus `WHERE phase <> 'COMPLETED'`? *(Rekomendasi: tetap global `UNIQUE(code)` untuk paritas penuh dengan mock & `/join`.)*
2. **Script runner `db:seed`:** `package.json` belum memasang `tsx`. Node 22/24 sudah mendukung TypeScript stripping (`node --experimental-strip-types`) atau kompilasi ringan — apakah ingin memakai `node --experimental-strip-types lib/server/db/seed.ts` (0 dependency baru) atau menambah `tsx` di `devDependencies`? *(Rekomendasi: `node --experimental-strip-types` — nol dependency baru.)*
