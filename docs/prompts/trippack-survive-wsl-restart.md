# Prompt Lanjutan: Membuat Server Trippack (Caddy + Funnel + App) Survive Restart/Reconnect WSL2

> Lanjutan dari `docs/prompts/trippack-caddy-funnel-publish.md`. Terbitkan
> prompt ini ke coding agent **setelah** prompt publish selesai dan
> terverifikasi (URL publik `https://laptop-8au4pktk-5.tail3689cd.ts.net/trippack/`
> sudah 200 dari internet). Tujuan: rantai itu hidup lagi sendiri setelah
> `wsl --shutdown`, reboot Windows, atau reconnect — tanpa agent menyalakan
> apa pun secara manual.

## Konteks terverifikasi (audit 2026-12-16 — cek lagi, jangan percaya buta)

- `/etc/wsl.conf` punya `[boot] systemd=true`; PID 1 adalah `systemd`.
  Artinya unit `systemctl --user` **bisa** survive reboot WSL — prasyarat
  utamanya sudah terpenuhi.
- `loginctl show-user norman2` → `Linger=yes`: user manager menyala sejak
  boot, bukan menunggu login shell pertama.
- `sudo` butuh password manusia → **semua unit harus `--user`**, tidak ada
  jalur `/etc/systemd/system/`. Unit sistem yang sudah ada tidak disentuh.
- Pola existing di mesin ini (di `~/.config/systemd/user/`, semua
  `Restart=on-failure`, `Wants=network-online.target`): `opendvr`,
  `nurby`, `litellm`, `agentmemory`, dll. Ikuti pola itu, jangan bikin
  pola baru. `tmux` terinstall tapi unit systemd menang untuk survive
  reboot.
- **Tailscale sudah survive**: unit sistem `tailscaled.service` di-override
  (`/etc/systemd/system/tailscaled.service.d/override.conf`) menjalankan
  daemon sebagai user `norman2` dengan statedir/socket di home
  (`--socket=/home/norman2/tailscale/tailscaled.sock`), dan Funnel
  terdaftar persisten di control plane (hostname ts.net sama setelah
  reconnect). Yang **belum** survive hanyalah proses manual:
  - Caddy `:8443` — sudah ada unit user `trippack-funnel.service`
    (`ExecStart=/usr/bin/caddy run --config %h/caddy/Caddyfile`, 
    `Restart=on-failure`) tetapi statusnya `linked` + `inactive`:
    enable-nya belum tuntas dan proses yang jalan sekarang masih manual
    (bukan milik unit). `.wants` default.target perlu diperiksa.
  - App `next start -p 3100 -H 127.0.0.1` — saat audit masih proses
    `npm exec` manual, belum ada unit-nya.
  - Mock `:4001` (`mock/server.mjs`) — manual; mode live tidak
    memerlukannya. Jangan jadikan dependensi jalur publik.
- App di :3100 menempel ke Postgres via `DATABASE_URL` di `.env.local`
  repo (`/home/norman2/11-12-26-AGENT-STACK-48`). Postgres-nya sendiri
  di luar scope prompt ini — cukup nyatakan sebagai asumsi.
- Prompt publish mewajibkan bake `NEXT_PUBLIC_BASE_PATH=/trippack` +
  `NEXT_PUBLIC_API_MODE=live`. Build yang ter-commit ke disk adalah
  yang dipakai ulang unit; **jangan** rebuild diam-diam dari unit.

## Prinsip (keras)

1. **Urutan hidup mengikuti rantai**: `network-online` → `tailscaled`
   (sistem, sudah ada) → Caddy `:8443` → app `:3100`. URL publik tidak
   berguna sebelum Caddy menyala; Caddy boleh menyala sebelum app
   (trippack akan 502 sesaat — itu dapat diterima, catat di laporan).
2. **Satu-satunya pemilik port**: proses manual yang sekarang memegang
   :8443 dan :3100 wajib dimatikan lewat PID pemilik port
   (`ss -ltnp | grep :PORT`), lalu unit yang mengambil alih. Dilarang
   `pkill -f <nama>` (bisa mengenai shell agent sendiri) dan dilarang dua
   proses merebut port yang sama.
3. **Tidak ada perubahan kontrak**: jangan ubah Caddyfile (selain bila
   publish belum selesai — selesaikan itu dulu), jangan ubah target
   Funnel, jangan rebuild/re-bake app, jangan sentuh unit sistem.
4. **Healthcheck eksplisit**: unit app memakai `ExecStartPost` atau
   dokumentasi perintah cek manual yang setara; kegagalan start harus
   terlihat dari `systemctl --user status`, bukan diam-diam 502.
5. **Stage eksplisit**: `git add <path>` per berkas (worktree berbagi
   sesi agent lain). File unit di `~/.config/systemd/user/` berada di luar
   repo — sebutkan path-nya di laporan, jangan paksa masuk git.

## Tugas

### 1. Unit app trippack (`trippack-app.service`, user)

Tulis `~/.config/systemd/user/trippack-app.service` mengikuti pola unit
existing:

```ini
[Unit]
Description=Trippack app :3100 (basePath /trippack, live mode)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=/home/norman2/11-12-26-AGENT-STACK-48
ExecStart=/usr/bin/npx next start -p 3100 -H 127.0.0.1
Restart=on-failure
RestartSec=3
# EnvironmentFile membaca .env.local repo (DATABASE_URL, dll.) —
# pastikan tidak ada secret yang tercetak ke journal.

[Install]
WantedBy=default.target
```

Catatan keputusan yang wajib dinyatakan di laporan: bila `npx` di PATH
unit user tidak menemukan node repo, pakai jalur absolut biner yang sama
seperti proses yang jalan sekarang (baca dari `ps`/unit existing
`opendvr`), jangan menebak.

### 2. Rapikan unit Caddy yang sudah ada

- `trippack-funnel.service` sudah benar bentuknya; selesaikan
  enable-nya: `systemctl --user daemon-reload`,
  `systemctl --user enable trippack-funnel.service` (dan app), lalu
  pastikan symlink `.wants/default.target` terbentuk.
- Bila enable gagal karena unit masih `linked` dari tempat lain, cari
  sumber link-nya dan rapikan — jangan buat unit kedua bernama mirip.

### 3. Migrasi kepemilikan port dari proses manual ke unit

1. Hidupkan unit-unitnya (`start`), lalu — dalam urutan yang tidak
   meninggalkan port kosong terlalu lama — matikan proses manual lama
   pemilik :3100 dan :8443, dan biarkan unit mengambil port itu
   (`Restart=on-failure` + start manual unit). Urutan aman: hidupkan
   unit app dulu (port 3100 masih dipegang manual → matikan manual →
   unit gagal-bind sekali lalu `RestartSec` menyambarinya; verifikasi
   ia akhirnya yang memegang port lewat `ss -ltnp`).
2. Verifikasi kepemilikan: `ss -ltnp` untuk :3100 dan :8443 harus
   menunjuk PID yang sama dengan `MainPID` unit-nya
   (`systemctl --user show -p MainPID <unit>`). Proses `npm exec`/
   `caddy run` manual tidak boleh tersisa.

### 4. Uji survive sungguhan (bagian terpenting)

Jangan klaim dari membaca unit. Buktikan dengan salah satu, urutan
preferensi:

1. **`wsl --shutdown` dari Windows** lalu buka WSL baru, tunggu
   `systemctl --user is-system-running` (atau unit aktif) stabil,
   `ss -ltnp` :3100/:8443 dipengang unit, dan URL publik 200 lagi.
   Bila agent tidak bisa menjalankan perintah Windows, minta manusia
   menjalankannya dan catat sebagai langkah manual di laporan — bukan
   diganti klaim.
2. Minimal bila (1) tidak tersedia: `systemctl --user restart
   trippack-app trippack-funnel` + matikan-menyala proses manual
   tiruan, lalu buktikan URL publik pulih — dan nyatakan eksplisit
   bahwa uji reboot penuh **belum** dilakukan.

Catat durasi dari "WSL baru terbuka" sampai URL publik 200 (nilai,
bukan kesan), karena di situlah reorder network-online terasa.

## Acceptance Criteria (nilai eksak)

1. Setelah reboot/reconnect WSL (atau restart unit setara pada jalur
   minimum): `systemctl --user is-enabled trippack-app
   trippack-funnel` → keduanya `enabled`; `is-active` → `active`.
2. `ss -ltnp` :3100 dan :8443 → PID = `MainPID` unit masing-masing;
   tidak ada proses manual `caddy run`/`next start` yatim.
3. Dari internet: `GET https://laptop-8au4pktk-5.tail3689cd.ts.net/trippack/`
   → **200**; `GET …/trippack/api/demo/trip` → **200** JSON; layanan lama
   `/` tetap **302**, `/dash/adminlte/` **200**, `/web/` **200**.
4. Bunuh app (`kill` MainPID :3100): unit menyala lagi sendiri
   (`Restart=on-failure`) dan URL publik pulih 200 dalam ≤ **15 detik**
   — catat waktu aktualnya; ulangi untuk Caddy :8443.
5. Dua konteks browser dari URL publik tetap terisolasi (dua
   `POST …/api/demo/start` → tripId/kode/token berbeda) — jalur publik
   tidak regresi oleh perpindahan ke unit.
6. Journal bersih: `journalctl --user -u trippack-app -u trippack-funnel
   --since "-10min"` tanpa loop restart (tidak ada ≥3 kegagalan
   beruntun) dan tanpa secret/token tercetak.

## Rollback

- `systemctl --user disable --now trippack-app trippack-funnel` →
  kedua port bebas; hidupkan lagi proses manual seperti sebelum prompt
  ini (perintah persisnya dicatat di laporan sebelum migrasi).
- Unit yang gagal tidak boleh dibiarkan `Restart=` loop selamanya:
  bila AC 4 gagal setelah 3 percobaan terduokumentasi, disable unit,
  kembalikan proses manual, dan laporkan gagal — jangan pura-pura lulus.

## Bukti serah

Laporan wajib: isi kedua unit final, output `is-enabled`/`is-active`/
`MainPID` vs `ss -ltnp`, tabel AC 1–6 per baris (lulus/gagal + nilai),
durasi pemulihan terukur pada AC 4, dan status uji reboot: dilakukan
(oleh siapa, kapan) atau belum. Tanpa nilai eksak, anggap belum selesai.

## Larangan

- Jangan sentuh unit sistem (`tailscaled`, `/etc/caddy/`) dan jangan
  pakai sudo — semua `--user`.
- Jangan ubah konfigurasi Funnel (tetap → `127.0.0.1:8443`).
- Jangan rebuild app atau mengubah bake basePath dalam prompt ini.
- Jangan hidupkan mock `:4001` sebagai bagian rantai publik.
