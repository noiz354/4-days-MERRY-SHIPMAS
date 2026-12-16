# QA FITUR1 — Entry Screen `/` (01-entry)

- Target: https://v73169.tail3689cd.ts.net/trippack (bukan :3917/:3918 — server lokal tidak dipakai)
- Tanggal: 2026-12-13, viewport 360x740 @2x, isolated context bersih
- Bukti: screenshot `docs/qa-screenshots/prod-trippack-entry-fit1.png` (720x1480, 168K); video recording `docs/qa-screenshots/fitur1-entry-2026-12-13.mp4` (16.3 dtk, 712K, screencast MCP)
- Brief: `docs/prompts/pages/01-entry.md` (AC1–AC11)

## Hasil per AC

| AC | Ekspektasi | Hasil terukur | Verdict |
|---|---|---|---|
| 1 | 3 CTA tampil, kontrol ≥44px, hero ≥58px, console bersih | Demo 64px, Mulai/Gabung 56px, toggle 44x44; console 0 error di prod | PASS |
| 2 | Default EN, `<html lang=en>` | lang=en, copy EN, segmen EN pressed | PASS |
| 3 | Klik ID ≤200ms, lang=id, persist pb.lang | lang=id, h1 ID, `pb.lang=id`, tetap ID setelah reload | PASS |
| 4 | Urutan Tab EN→ID→Demo→Mulai→Gabung + ring fokus | Urutan DOM/focusable sesuai; kontras demo putih/#C2410C = 5.18:1. Ring fokus 2px tidak diukur pixel (check visual screenshot) | PASS (ring: lihat catatan) |
| 5 | Demo: disabled+aria-busy "Opening demo…", 1x GET /api/demo/trip → /trip ≤3dtk | busy=true label "Opening demo…" teramati; network `GET /api/demo/trip [200]` → `/trip` | PASS |
| 6 | Mulai→/setup/1 tanpa network; Gabung→/join | Mulai→`/setup/1` ("Nama kamu dan keluarga"); Gabung→`/join` ("Join a family trip") | PASS |
| 7 | Overlay resume ≤1dtk, fokus ke Continue, Tab trap, Escape/Not now tutup, Continue→phase route | Overlay tampil `Continue your trip? / Arrival offloading…` tombol Continue/Not now; Not now menutup tanpa hapus sesi. Fokus awal + Tab trap **belum** diuji keyboard nyata (klik via script) | PARTIAL |
| 8 | Shader render; reduced-motion/OFF → canvas berhenti | Normal: 1 canvas. `prefers-reduced-motion: reduce`: canvas=0, copy tetap tampil | PASS |
| 9 | Mock mati → strip error + Try again, CTA tetap klik | Tidak diuji di prod (tidak mematikan prod). Diuji parsial di :3918 lokal = bundle stale, tidak valid | OPEN-QUESTION D1 |
| 10 | Offline: banner "Offline — saved on this phone" ≤1dtk, resume dilewati, toggle jalan | **GAGAL di konteks ini**: SW tidak mengontrol (`sw=false`), reload offline = Chrome error page (ERR_INTERNET_DISCONNECTED), bukan banner app. Sesuai DEV-ENV: butuh prod build + reload online dulu agar SW kontrol, konteks baru belum. | FAIL (metode) / perlu retest |
| 11 | 360px: scrollWidth ≤360, margin 24px, teks ≥12px, nol `transition-property: all` | scrollWidth=360, smallText=0, margin ok; **transAllCount=30 elemen body `transition-property:all`** | FAIL (parsial) |

## Temuan

1. **AC11 dilanggar**: 30 elemen terlihat di body (wrapper, canvas, main, header, …) computed `transition-property: all`. Perlu dibatasi ke properti spesifik di CSS komponen entry.
2. **AC10 belum terbukti**: di isolated context segar SW belum controller saat offline — ikuti prosedur DEV-ENV §Offline (load online → reload → pastikan `navigator.serviceWorker.controller` → jangan pakai konteks bekas).
3. **AC7 fokus**: verifikasi keyboard Tab/Escape di overlay belum dilakukan (klik script saja).
4. **AC9**: butuh lingkungan mock-stoppable (dev lokal sehat), bukan prod.

## Catatan lingkungan (bukan bug fitur 1)

- Dev :3000 lama balas 500 `Can't resolve 'crypto'` (web-push) dan :3918 bundle stale (CSS/chunk 404) — keduanya server lama, bukan target uji. Mock :4001 sempat mati, sudah dihidupkan ulang via `npm run mock` untuk sesi lokal; tidak dipakai untuk verdict prod di atas.
- Console prod bersih (0 error) selain injeksi antivirus Kaspersky (abaikan per DEV-ENV).

## Arus uji

```mermaid
flowchart TD
  A["Prod /trippack<br/>konteks bersih 360x740"] --> B["AC1-4: CTA, EN default,<br/>toggle ID + persist, urutan Tab"]
  B --> C["AC6: Mulai→/setup/1<br/>Gabung→/join"]
  C --> D["AC5: Demo aria-busy<br/>GET /api/demo/trip → /trip"]
  D --> E["AC7: overlay resume<br/>Not now menutup"]
  E --> F["AC8: reduced-motion<br/>canvas hilang"]
  F --> G["AC9/10/11: error-strip ?, offline ?, transition:all"]
  G --> H["Verdict: 6 PASS, 1 PARTIAL,<br/>2 FAIL, 1 OPEN"]
```

## Commands (timeout eksplisit)

| Command | Durasi | Exit | Status |
|---|---|---|---|
| `timeout 60 npm run qa:preflight` | ~5s | 0 | finished (mock FAIL saat itu, CDP PASS) |
| `curl :3918/` + `:3000/` | <10s | 0 | finished (3000=500 stale, 3918=200 stale bundle) |
| `setsid nohup npm run mock` | 3s | 0 | finished, :4001 `GET /api/session → 204` |
| `ffprobe` mp4 bukti | <1s | 0 | finished, 16.306s / 728293 bytes |

OPEN-QUESTION: D1 = AC9 (mock mati → strip error) belum ada bukti di target prod; jangan tandai lulus.

Skipped: AC9 & retest AC10 yang benar, keyboard Trap/Escape AC7, pengukuran ring fokus pixel — semua butuh sesi lanjutan, bukan bagian verdict hari ini.
Risk: `transition-property: all` di AC11 bisa jadi jank/perf di HP low-end; offline AC10 belum terbukti jadi klaim "tetap jalan tanpa sinyal" di kaki layar belum terverifikasi penuh.
