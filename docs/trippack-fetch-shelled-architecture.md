# TripPack Agent — Arsitektur di Balik Layar

> Dengan stack yang sudah dirampingkan menjadi **Fetch.ai (ASI:One) + Shelled AI**,
> arsitektur di belakang layar **TripPack Agent** cukup terdiri dari 4 komponen
> utama ini agar semua syarat hadiah ($1.500 + $700) terpenuhi dan tetap selesai
> di bawah 20 detik.

## 1. Inti Agent (Fetch.ai / ASI:One)

- **Runtime Python (`uAgents` + `fetch-hackkit`):** Menangani Chat Protocol
  ASI:One dengan `mailbox=True` supaya langsung terhubung ke Agentverse
  (`agent1q...`) tanpa perlu konfigurasi *ingress* rumit.
- **Otak Cepat (`asi1-mini`):** Dipakai hanya untuk mengekstrak parameter dari
  pesan pengguna (kota tujuan, lama perjalanan, kendaraan, usia anak/kebutuhan
  khusus) agar latensi tetap rendah.
- **Async Orchestrator:** Memastikan *acknowledgement* (`ChatAcknowledgement`)
  langsung terkirim, lalu semua pemanggilan eksternal dijalankan secara paralel
  dengan batas *timeout* ketat (< 15 detik).

## 2. Data Nyata & Logic TripPack (Syarat "Real Job" < 20 Detik)

- **Live Weather API (Async):** Ambil prakiraan cuaca rute/tujuan secara
  *real-time* (misalnya lewat Open-Meteo yang gratis, cepat, dan tanpa API key,
  atau langsung tembak endpoint/MCP TripPack yang sudah kamu buat).
- **Packing & Alert Engine:** Gunakan logika deterministik TripPack untuk
  menggabungkan data cuaca + profil keluarga (anak, mabuk perjalanan, alergi,
  susu/obat, jenis kendaraan) menjadi daftar bawaan dan peringatan
  (*perishable snacks*, obat, dll.) secara instan.

## 3. Telemetri Wajib (Merry Shipmas)

- **User Counter (`fetch_users_ping.py`):** Dipanggil di belakang layar setiap
  kali ada pengguna baru yang mengirim pesan ke agent, menggunakan *hashing*
  `HMAC-SHA256` (`channel: fetch`, `hashed_person_id`) tanpa menyimpan
  identitas asli.

## 4. Integrasi Shelled AI (Syarat Power-Up $700)

- **Fitur yang Dibangun di Shelled (`app.shelled.ai`):** Gunakan Shelled untuk
  membangun minimal 1 fitur yang benar-benar berjalan—paling pas dan cepat
  adalah **halaman web *Shareable Packing Checklist*** (tampilan ringkas untuk
  mengecek/mencentang daftar barang bawaan hasil generate agent) atau modul
  *packing calculator*-nya. Simpan *live preview* dan *screenshot* sesinya
  untuk bukti *submit*.
- **Runtime Enrichment (Opsional tapi kuat):** Panggil remote MCP **QR MCP**
  (`https://qrmcp.tools/mcp`) secara paralel di backend agent, sehingga balasan
  di ASI:One langsung menyertakan **QR Code** yang mengarah ke halaman
  checklist buatan Shelled AI (atau PWA TripPack-mu).

---

## Alur Eksekusi Singkat (Target ~4–8 Detik)

> Pengguna chat di ASI:One → Agent kirim `Ack` → `asi1-mini` ekstrak detail
> perjalanan → Paralel (`Live Weather API` + `TripPack Packing Logic` +
> `QR MCP` + `fetch_users_ping`) → Agent balas di ASI:One dengan checklist +
> peringatan cuaca + link/QR ke halaman checklist.

```mermaid
flowchart TD
    A[Pengguna chat di ASI:One] --> B[Agent kirim ChatAcknowledgement]
    B --> C[asi1-mini ekstrak<br/>kota, durasi, kendaraan, profil anak]
    C --> D1[Live Weather API<br/>Open-Meteo / MCP TripPack]
    C --> D2[TripPack Packing & Alert Engine]
    C --> D3[QR MCP: generate QR<br/>ke halaman checklist Shelled]
    C --> D4[fetch_users_ping<br/>HMAC-SHA256 user counter]
    D1 --> E[Agent balas di ASI:One:<br/>checklist + peringatan cuaca + link/QR]
    D2 --> E
    D3 --> E
```

### Inferensi konteks

- **Repo tujuan submission:** `git@github.com:noiz354/4-days-MERRY-SHIPMAS.git`
  (remote `origin` saat ini) — file ini disimpan di `docs/` repo tersebut.
- **Dua track hadiah:** Fetch.ai Merry Shipmas ($1.500, syarat: agent ASI:One
  berfungsi + telemetri `fetch_users_ping`) dan Shelled AI Power-Up ($700,
  syarat: minimal 1 fitur berjalan dibangun di `app.shelled.ai`).
- **Batas latensi:** total respons < 20 detik, target eksekusi ~4–8 detik;
  semua panggilan eksternal paralel dengan timeout < 15 detik.
- **Prompt scaffold coding agent** (ditawarkan di pesan asli, belum dibuat):
  struktur backend Python `uAgents` + Weather API + `fetch_users_ping` + QR MCP.

Mau saya buatkan **prompt lengkap untuk *coding agent*** kamu agar langsung
men-*scaffold* struktur backend Python `uAgents` + Weather API +
`fetch_users_ping` + QR MCP ini sekaligus?
