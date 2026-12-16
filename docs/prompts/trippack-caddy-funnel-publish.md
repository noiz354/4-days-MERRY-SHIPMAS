# Prompt: Terbitkan Trippack Lokal ke Internet Lewat Caddy + Tailscale Funnel

> Terbitkan prompt ini ke coding agent (di WSL yang sama). Tujuan: aplikasi
> Trippack yang berjalan lokal bisa dibuka orang lain dari internet lewat
> subpath `/trippack` pada hostname Funnel yang sudah aktif, tanpa merusak
> layanan lama (AdminLTE/OpenDVR) di Caddy yang sama.

## Konteks terverifikasi (audit 2026-12-16, jangan asumsikan ulang — cek lagi)

- **Funnel aktif**: `https://laptop-8au4pktk-5.tail3689cd.ts.net/` → proxy
  `http://127.0.0.1:8443`. Daemon tailscale jalan dengan socket custom
  `/home/norman2/tailscale/tailscaled.sock` (perintah `tailscale …` polos
  akan gagal "daemon not running"; selalu pakai `--socket=…` itu).
- **Caddy di :8443 masih proses manual** sesi agent (`caddy run --config
  ~/.config/caddy/autosave.json`, tanpa systemd), akan mati saat sesi/WSL
  berakhir. Isi autosave: `/` → 302 `/dash/adminlte/`; `/dash/adminlte/*`
  static; `/socket.io/*`, `/opendvr/*`, `/webrtc/*`, `/api/*`, `/web/*`
  → `127.0.0.1:25600` (hidup); `/nurby/*` → `:25500` (mati, 502); `/hls/*`
  → `:24130`. Semua subpath di atas sudah teruji 200/302/401 lewat Funnel.
- **Caddy sistem** (`/etc/caddy/Caddyfile`, systemd) hanya `:8098 →
  127.0.0.1:8099` (upstream mati, 502). **Jangan sentuh** file ini; `sudo`
  di WSL ini butuh password manusia.
- **Repo**: `/home/norman2/11-12-26-AGENT-STACK-48`. `.env.local`:
  `NEXT_PUBLIC_API_MODE=live`, `NEXT_PUBLIC_API_BASE=` (kosong = same-origin
  `/api`), `DATABASE_URL` terisi. Fitur base-path **sudah ada**:
  `NEXT_PUBLIC_BASE_PATH` dibaca `next.config.*` (jadi `basePath` Next) dan
  `lib/api.ts` mem-prefix fetch dari situ. Template Caddy-nya juga sudah
  ditulis sebagai varian berkomentar di `deploy/Caddyfile` (`handle_path
  /trippack/*` + strip prefix + pengecualian SSE) — pakai itu sebagai
  acuan, jangan mengarang pola baru.
- Port yang sudah terpakai: 2019 (admin Caddy sistem), 4001 (mock),
  443@IP-tailnet (Tailscale sendiri), 8443 (Caddy manual), 25600, 24130.
  Port 3917 adalah port QA Windows-Chrome — jangan pakai untuk app publik.

## Prinsip (keras)

1. **Tambah subpath, jangan ganti total.** Root `/` dan semua route lama di
   :8443 harus tetap berperilaku sama (`/` tetap 302, `/web/` tetap 200).
   Matcher `/trippack/*` harus menang atas route catch-all.
2. **Tanpa sudo.** Config Caddy sumber disimpan sebagai file milik user
   (usulan: `~/caddy/Caddyfile`), **bukan** mengedit `autosave.json` mentah
   (file hasil generate — akan tertimpa) dan bukan `/etc/caddy/Caddyfile`.
   Konfigurasi lama dimigrasikan dari autosave apa adanya ke Caddyfile
   sumber itu, ditambah blok trippack, lalu proses manual lama diganti
   proses baru dari file sumber tersebut.
3. **App di port internal baru**: `next start` di **3100**, bind
   `127.0.0.1` saja (publik hanya lewat Caddy+Funnel). Build-nya wajib
   dibake dengan `NEXT_PUBLIC_BASE_PATH=/trippack` dan
   `NEXT_PUBLIC_API_MODE=live` + `NEXT_PUBLIC_API_BASE=` (kosong) — tanpa
   bake seperti itu, chunk JS dan fetch API akan kabur ke root hostname.
4. **SSE tidak boleh dibuffer/dikompres**: blok `/trippack/api/*/events`
   dengan `flush_interval -1` dan `header X-Accel-Buffering "no"`
   (ikuti `deploy/Caddyfile`).
5. **Service worker** (`app/sw.ts`, Serwist): pastikan scope-nya di bawah
   `/trippack/` setelah bake basePath; uji reload + offline dasar dari
   browser sungguhan, jangan klaim dari membaca kode.
6. **Matikan server lewat pemilik port**: `ss -ltnp | grep :PORT` lalu kill
   PID-nya. Dilarang `pkill -f <nama>` (bisa mengenai shell agent sendiri).
7. **Jangan staging massal**: `git add <path>` eksplisit per berkas
   (worktree berbagi sesi agent lain; `package.json` dkk. bisa kotor
   bukan karena kamu).

## Tugas

### 1. Bekukan konfigurasi lama ke Caddyfile sumber

- Adaptasikan isi `~/.config/caddy/autosave.json` menjadi Caddyfile
  manusiawi di `~/caddy/Caddyfile` yang **setara perilaku**: listen `:8443`,
  `auto_https` off (Funnel yang menerminasi TLS publik), route persis sama
  seperti tabel di Konteks. Buktikan kesetaraannya: jalankan instance baru
  di port uji (mis. `:8444`) dari file itu dan bandingkan respons tiap
  subpath lama terhadap hasil audit di Konteks (200/302/401 harus sama).
- `caddy validate --config ~/caddy/Caddyfile` harus lulus sebelum lanjut.

### 2. Tambah blok trippack ke Caddyfile sumber

Blok kurang lebih seperti ini (sesuaikan dengan acuan `deploy/Caddyfile`
di repo, termasuk header keamanan secukupnya — jangan kurangi dari sana
untuk jalur trippack):

```caddyfile
@trippack path /trippack/*
handle @trippack {
	header X-Accel-Buffering "no"
	handle_path /trippack/* {
		reverse_proxy 127.0.0.1:3100 {
			flush_interval -1
		}
	}
}
```

Letakkan blok **sebelum** route catch-all `/` → `/dash/adminlte/`. Lalu
`caddy adapt`/`validate` dan uji instance di `:8444` dulu.

### 3. Build & jalankan app di 3100 dengan basePath

- `NEXT_PUBLIC_BASE_PATH=/trippack NEXT_PUBLIC_API_MODE=live
  NEXT_PUBLIC_API_BASE= npm run build:clean`, lalu
  `npx next start -p 3100 -H 127.0.0.1`.
- Catat `.next/BUILD_ID` dan waktu build untuk laporan (server lama yang
  start sebelum build menyajikan bundle basi).

### 4. Publish lewat Funnel yang sudah ada

- Funnel **tidak diubah** (tetap menunjuk `127.0.0.1:8443`); yang diganti
  adalah proses Caddy manual di :8443: matikan PID pemilik port 8443,
  jalankan `caddy run --config ~/caddy/Caddyfile` (nohup/background,
  `setsid` bila perlu agar tak ikut mati oleh timeout shell). Ulangi cek
  `tailscale --socket=… funnel status` — URL dan target harus tetap.
- Jadikan permanen semampunya tanpa sudo: tulis unit systemd --user atau
  skrip start yang terdokumentasi di `~/caddy/`; nyatakan eksplisit di
  laporan bahwa proses ini tetap tidak menempel ke boot WSL.

## Acceptance Criteria (nilai eksak, bukan "terlihat jalan")

1. Dari **internet** (bukan localhost): `GET
   https://laptop-8au4pktk-5.tail3689cd.ts.net/trippack/` → **200** dan
   HTML memuat landing Trippack (bukan dashboard lama, bukan 502).
2. Aset & API di bawahnya ikut: chunk `/_next/…` ter-prefix `/trippack`,
   dan `GET …/trippack/api/demo/trip` → **200** JSON (initial demo), semua
   lewat hostname publik yang sama.
3. Layanan lama utuh: `/` tetap **302** ke `/dash/adminlte/`,
   `/dash/adminlte/` **200**, `/web/` **200** — bandingkan dengan tabel
   audit sebelum/sesudah.
4. Dua pengunjung terisolasi: dua konteks browser terpisah menekan Start
   Jury Demo (atau dua `POST …/api/demo/start`) dari URL publik →
   `tripId`, kode, token **berbeda**; mutasi item di sesi A tidak mengubah
   sesi B (AC demo-session tetap berlaku dari jalur publik).
5. SSE: tab kedua di trip yang sama menerima perubahan (mis. `member.joined`
   atau item) **tanpa refresh** lewat jalur `/trippack/api/*/events`.
6. Console browser di kedua konteks: **nol** error/warn dari aplikasi
   (abaikan noise antivirus `gc.kis.v2.scr.kaspersky-labs.com` bila muncul,
   sebutkan bila itu penyebabnya).
7. Reload halaman `/trippack/` tetap 200 dan service worker terdaftar
   dengan scope `/trippack/` (baca dari browser, bukan dari kode).

## Verifikasi runtime (wajib, skill browser-testing-with-devtools)

- Dua `new_page` dengan `isolatedContext` berbeda pada origin publik yang
  sama; screenshot landing `/trippack/` dari konteks eksternal; bukti
  `tripId`/kode berbeda dari storage masing-masing page.
- Sertakan output status tiap URL pada AC 1–3 dan 7 (kode HTTP eksplisit).

## Keamanan & rollback (sebutkan eksplisit di laporan serah)

- Funnel = **internet publik tanpa login**. Trippack live mode menulis ke
  Postgres yang sama (`DATABASE_URL` lokal): siapa pun bisa membuat trip
  dan sesi demo. Itu memang tujuan uji publik, tetapi nyatakan risikonya;
  jangan expose mock (`:4001`) — app publik harus same-origin `/api` ke
  Next-nya sendiri. Jangan commit `.env.local` / token apa pun.
- Rollback = hentikan proses Caddy baru, jalankan lagi proses lama
  `caddy run --config ~/.config/caddy/autosave.json`, matikan `next start`
  :3100. Funnel tak perlu diubah sama sekali.

## Bukti serah

Laporan akhir wajib: isi final blok trippack di Caddyfile sumber, tabel
AC 1–7 per baris (lulus/gagal + nilai), screenshot landing publik, dan
langkah rollback yang sudah disiapkan (belum dijalankan). Tanpa nilai
eksak, anggap belum selesai.

## Larangan

- Jangan menghapus/ mengubah route lama di :8443 (`/dash/*`, `/web/*`,
  `/opendvr/*`, dst.) dan jangan mengubah target Funnel.
- Jangan sentuh `/etc/caddy/Caddyfile` dan jangan pakai sudo.
- Jangan ubah kontrak API/sesi trippack — task ini hanya jalur publish
  (Caddy + bake basePath + proses).
- Jangan kembali token statis apa pun; sesi demo tetap per pengunjung.
