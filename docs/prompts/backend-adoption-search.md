# Prompt: Pencarian Backend Proyek (Adopsi, Bukan Tulis Sendiri)

Tujuan: menemukan backend open-source yang **sudah ada** dan bisa menutup kebutuhan
proyek ini dengan penambahan kode paling sedikit. Bukan menulis backend baru, bukan
merancang arsitektur baru, bukan mengganti frontend.

Baca dulu: `docs/SPEC.md` (§3 stack, §5 tabel & kontrak tool), `docs/FLOW.md`
(kontrak sesi), `docs/hackathon-48h-lean-blueprint.md` (batas waktu).

---

## KONTRAK PENCARIAN

**Bahasa backend bebas.** Go, Rust, Python, Elixir, TypeScript — tidak masalah. Yang
diikat adalah antarmuka dan lingkungan, bukan bahasanya.

**Lingkungan yang tidak boleh berubah:**
1. Frontend tetap Next.js PWA (App Router) yang sudah dirancang. Backend berkomunikasi
   lewat HTTP + SSE (atau WebSocket dengan adapter tipis).
2. Postgres yang sudah berjalan di VPS **dipakai apa adanya**, termasuk ekstensi
   `pgvector`. Tidak boleh menambah instance Postgres kedua atau vector DB kedua.
3. Deployment tetap **1 container tambahan** di Docker network VPS + reverse proxy yang
   sudah ada (HTTPS untuk mic/kamera/geolocation).
4. Maksimal **2 API key eksternal**: `GEMINI_API_KEY` dan `TELEGRAM_BOT_TOKEN`. Kandidat
   yang mewajibkan key ketiga (Stripe, OpenAI, Clerk, dsb.) untuk jalur demo = reject.
5. Lisensi harus mengizinkan self-host + demo publik hackathon (MIT/Apache/AGPL masih
   boleh; "source available"/BSL/komersial berbayar = reject).

**Boleh ada SaaS opsional**, tapi jalur demo wajib jalan 100% self-host.

---

## 9 KAPABILITAS YANG DINILAI

Semuanya penting; tidak ada ambang minimum. Nilai per kandidat: `tercover` /
`sebagian` / `tidak`. Jangan menyimpulkan dari README — buktikan dari kode.

| # | Kapabilitas | "Tercover" berarti | Gap yang masih diterima |
|---|---|---|---|
| 1 | Sesi & anggota | Buat trip dengan kode 6 digit, join per anggota, identitas anggota bertahan lintas device, peran berasal dari server | Tidak ada UI; endpoint saja |
| 2 | Realtime sync + replay | Perubahan sampai ke N klien < 1 dtk, event yang terlewat bisa di-replay (`Last-Event-ID` atau ekuivalen) | WS sebagai ganti SSE bila adapter < 100 baris |
| 3 | Antrean offline + auto-sync | Aksi `SUDAH`/`NANTI` yang dibuat offline tidak dobel saat online (idempotensi per aksi) | Antrean sisi klien tetap milik kita, asal server punya mutasi idempoten |
| 4 | Scheduler + lock idempotensi | Job pada `T-45m/T-15m/T-5m`, `UNIQUE(trip, alert_key)`, selamat dari restart container | Tabel lock tetap milik kita |
| 5 | Orkestrasi tool-calling LLM | Multi-tool dalam 1 turn + structured output | Sudah tertutup Vercel AI SDK; repo hanya menang bila lebih ringkas tanpa key baru |
| 6 | Vector RAG di `pgvector` existing | Embed + similarity + filter `scope`/`family_key` di Postgres yang sama | Boleh tanpa reranker |
| 7 | Upload & analisis gambar | Simpan file + kirim base64 ke model + persist hasil deteksi | Boleh tanpa antrean background |
| 8 | Bridge Telegram | Kirim pesan ke `chat_id` tanpa layanan perantara berbayar | Boleh `fetch()` langsung |
| 9 | OTel → Arize Phoenix | Trace panggilan agen diekspor ke endpoint OTLP yang sudah ada | Boleh exporter generik |

---

## ATURAN VERIFIKASI (wajib, ini yang membedakan hasil pakai dan tidak)

1. **Setiap klaim butuh bukti kode**: `path/file.ext:baris` + nama fungsi/route. Repo
   yang tidak bisa di-clone/dibaca = `UNVERIFIED`, jangan dimasukkan ke shortlist.
2. **Metadata dari sumber, bukan ingatan**: `gh api repos/<owner>/<name>` untuk bintang,
   lisensi, commit terakhir, ukuran. Jangan mengarang angka.
3. **Commit terakhir ≤ 12 bulan** (kecuali arsip stabil yang eksplisit, sebutkan).
4. **Wajib punya jalur self-host**: `docker-compose`/`Dockerfile`/chart resmi. Kalau
   hanya cloud-hosted, reject.
5. **Hitung biaya adopsi dalam jam**, bukan "mudah/sulit": migrasi skema, adapter
   protokol, auth, deployment, risiko. Rentang jujur (mis. 3–6 jam), bukan angka tunggal.
6. **Jangan merekomendasikan menulis ulang frontend, mengganti Postgres, atau
   memindahkan hosting.** Kalau kandidat hanya bagus dengan syarat itu, masuk daftar
   reject.
7. **Tidak ada kandidat yang menutup 9/9.** Kalau kamu menemukan klaim 9/9, periksa
   ulang — hampir pasti ada yang dinilai dari README.

---

## FORMAT KELUARAN (persis urutan ini)

**1. Ringkasan keputusan** — 3–6 baris: pilihan utama, cadangan, dan mengapa.

**2. Shortlist** — maksimal 5 baris, satu baris per repo:

| Repo | Bahasa | Lisensi | ★ / commit terakhir | Self-host | Cakupan 1–9 | Gap konkret | Jam dihemat |
|---|---|---|---|---|---|---|---|

Kolom "Cakupan 1–9" ditulis seperti `1✓ 2✓ 3~ 4✓ 5✗ 6✓ 7~ 8✗ 9~`.
Kolom "Gap konkret" menyebut hal yang harus **kita** tulis (bukan "perlu penyesuaian").

**3. Bukti per kandidat** — untuk tiap baris shortlist, 3–6 butir `path:baris` yang
membuktikan kapabilitas paling penting (1–4).

**4. Reject** — 5–10 baris: repo/sistem yang tampak cocok + alasan satu kalimat
(butuh key berbayar, bukan self-host, SQLite-only, arsip, lisensi, dsb.).

**5. Rencana komposisi** — maksimal 2 repo. Sebutkan siapa pemilik kapabilitas mana,
titik sambung (endpoint/tabel), dan urutan pemasangan.

**6. Risiko & ketidakpastian** — hal yang tidak bisa dipastikan tanpa mencoba (mis.
kualitas replay, perilaku reconnect, biaya memori).

---

## TITIK AWAL PENCARIAN (kategori, bukan daftar lengkap)

Jangan berhenti di daftar ini; gunakan sebagai arah, lalu perluas.

- **BaaS self-host**: Supabase, Appwrite, Nhost, PocketBase, Parse Server, Directus.
- **Sinkronisasi/replikasi**: ElectricSQL, PowerSync, CouchDB+PouchDB, RxDB, Replicache.
- **Scheduler/workflow**: Temporal, Windmill, Inngest (self-host), Trigger.dev (self-host), n8n.
- **Backend agen/LLM**: Dify, Flowise, Langflow, Letta, LangGraph Server, Open WebUI.
- **Notifikasi**: ntfy (sudah ada di `adopt/binwiederhier-ntfy`), Apprise, Novu.

Catat juga kandidat yang **sudah ada di `adopt/`** — ongkos adopsinya lebih rendah
karena kodenya sudah di disk.

---

## DEFINITION OF DONE

- Tidak ada baris shortlist tanpa bukti `path:baris`.
- Tidak ada angka bintang/commit tanpa sumber `gh api`.
- Ada tepat satu pilihan utama + satu cadangan.
- Setiap klaim "tercover" untuk kapabilitas 1–4 disertai endpoint atau skema yang bisa
  kami panggil, bukan deskripsi fitur.
- Laporan ditulis ke `docs/adopt-audit/backend-candidates.md`.
