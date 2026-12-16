# Lane 0A — Docker Image Build & Local Verification Verdict — 2026-12-13 08:34 UTC

- **Git SHA:** `1aba6aa` — `feat(ai): implement multimodal vision/STT, AI brain-dump, LightRAG ingestion, neural TTS, two-way Telegram, and live AI telemetry` (tree tracked bersih; hanya artefak QA untracked)
- **Target (informational, NOT deployed from this machine):** https://v73169.tail3689cd.ts.net/trippack
- **Tested locally at:** prod server worktree terisolasi `:3921/trippack` (kode `1aba6aa`, `NEXT_PUBLIC_BASE_PATH=/trippack`, live mode) + Chrome DevTools MCP page 140 (`isolatedContext=prodtest-3921-20261213`)
- **Overall Lane 0A verdict:** **HOLD** — image build & publish PASS; verifikasi container-Docker lokal dibatalkan atas instruksi user ("drop docker dan test locally menggunakan mcp chrome-devtools"), digantikan verifikasi server lokal. Lane 0B–4 di VPS belum dieksekusi dari mesin ini.

## Image introspection (L0A-0) — PREV_IMAGE

`PREV_IMAGE = ghcr.io/noiz354/agent-48-2-days:trippack` = `family-travel-copilot:prod` = `548844c2e995` (548MB, dibuat 2026-12-13 07:12Z, commit `1d034cd`)

| Fact | Value (primary evidence) |
|---|---|
| RepoTags / RepoDigests | `["family-travel-copilot:prod","ghcr.io/noiz354/agent-48-2-days:trippack"]` / `sha256:548844c2e995…` (keduanya) |
| Os/Architecture | `linux/amd64` |
| Config.Env | `APP_BASE_PATH=/trippack`, `NODE_ENV=production`, `PORT=3000`, `HOSTNAME=0.0.0.0`, `NODE_OPTIONS=--max-old-space-size=384` |
| Config.User / Labels | `nextjs` / `null` |
| Entrypoint / Cmd / Exposed | `["docker-entrypoint.sh"]` / `["node","server.js"]` / `3000/tcp` |
| basePath (routes-manifest) | `"basePath": "/trippack"`, `assetPrefix=/trippack` |
| Baked NEXT_PUBLIC di bundle | `/trippack` terbukti (23 kemunculan di static; SW/Serwist, `_next/image`, chunks). `localhost:4001` **tidak** ada (0); `travel.example.com` **tidak** ada (0); `tail3689cd` tidak ter-inline sebagai literal (APP_URL hanya dipakai server-side bila ada). `NEXT_PUBLIC_PHOENIX_URL` hanya muncul sebagai teks hint i18n ("set NEXT_PUBLIC_PHOENIX_URL") — nilai URL Phoenix **tidak** terbake yang terlihat. |
| Prior build cmd (session `ses_d92929a33…`) | `docker build -t family-travel-copilot:prod --build-arg NEXT_PUBLIC_BASE_PATH=/trippack --build-arg NEXT_PUBLIC_APP_URL=https://v73169.tail3689cd.ts.net/trippack .` lalu `docker tag … ghcr.io/noiz354/agent-48-2-days:trippack; docker push …` |
| Dockerfile ARG defaults | `NEXT_PUBLIC_API_MODE=live`, `NEXT_PUBLIC_API_BASE=""`, `NEXT_PUBLIC_APP_URL=https://travel.example.com`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY=""`, `NEXT_PUBLIC_PHOENIX_URL=""`, `NEXT_PUBLIC_BASE_PATH=""` (+ dummy builder `DATABASE_URL`, build-only) |

Inferensi build baru (zero asumsi baru): `--platform linux/amd64`, arg hanya `NEXT_PUBLIC_BASE_PATH=/trippack` + `NEXT_PUBLIC_APP_URL=https://v73169.tail3689cd.ts.net/trippack`; sisanya default Dockerfile (= terbukti dipakai di PREV_IMAGE). Arg `NEXT_PUBLIC_PHOENIX_URL`/`VAPID` sengaja **tidak** di-guess karena tidak terbukti nilainya dari PREV_IMAGE.

## Preflight (sebelum build)

- `npm run typecheck && lint && deps:check && hygiene:check && barrels:check` → exit 0 (hanya 2 warning lint lama: `weather.ts` unused `now`, `mock/server.mjs` unused `memoriesOf`)
- `node --test tests/ai-agent-seams.test.mjs tests/backend-b2.test.mjs` → 15/15 PASS
- Tag backup: `family-travel-copilot:prev-548844c`, `ghcr.io/noiz354/agent-48-2-days:prev-548844c`

## Build baru

```bash
docker build --platform linux/amd64 -t family-travel-copilot:prod \
  --build-arg NEXT_PUBLIC_BASE_PATH=/trippack \
  --build-arg NEXT_PUBLIC_APP_URL=https://v73169.tail3689cd.ts.net/trippack .
# BUILD_EXIT:0
```

### L0A-1 Paritas config lama vs baru — **PASS**

| Field | Lama (`prev-548844c`) | Baru (`7da2b691db58`) | Samakah |
|---|---|---|---|
| Os/Arch | linux/amd64 | linux/amd64 | ya |
| Config.Env | `APP_BASE_PATH=/trippack` dst | identik byte-for-byte | ya |
| User | nextjs | nextjs | ya |
| NODE_ENV | production | production | ya |
| basePath | `/trippack` | `/trippack` | ya |
| Size | 548MB | 548MB | ya |

### Modul runtime baru di standalone — **PASS (bundled, bukan external)**

`@lobehub/tts`, `grammy`, `ai`, `@ai-sdk/google`, `@openrouter/ai-sdk-provider` **tidak** ada sebagai folder di `/app/node_modules` standalone (sama seperti `drizzle-orm` lama yang memang di-COPY eksplisit) — tetapi ter-bundle ke webpack server chunks: `EdgeSpeechTTS.createRequest` ada di `.next/server/app/api/tts/route.js`, string `grammy` di chunks `5576/3741.js`. Route `.nft.json` menandai hanya externals lama (`postgres`, `web-push`, `@opentelemetry/api`, `next`). Import langsung `import("@lobehub/tts")` dari `/app` gagal `ERR_MODULE_NOT_FOUND` — **bukan** bukti cacat, karena standalone memang tidak menyalin `node_modules` mentah. Bukti hidupnya ada di probe HTTP lokal di bawah (TTS route menjawab, vision live jalan). **Tidak ada perubahan Dockerfile/next.config yang diperlukan.**

### L0A-2 Container hardened boot — **HOLD (dijeda atas instruksi user)**

Tiga percobaan container sementara (port `3921`, bukan `3918` — `3918` sudah dipakai `next start` sesi lain):
1. `--read-only … -p 127.0.0.1:3921:3000` + `DATABASE_URL` loopback → gagal migrasi: `postgres unreachable … ECONNREFUSED 127.0.0.1:5432` (entrypoint benar berperilaku fail-fast).
2. `--add-host host.docker.internal:host-gateway` → `CONNECT_TIMEOUT`.
3. `--network host` → tetap `ECONNREFUSED` (Postgres host adalah cluster native; kredensial di `.env` lokal terbukti stale — `password authentication failed for user "postgres"`).

Percobaan ke-4 (network khusus + Postgres ephemeral) disela instruksi user untuk drop Docker. Container uji + network sudah dibersihkan (`docker rm -f lane0a-test lane0a-db`, `network rm lane0a-net`). **Status healthy/read_only/user untuk image baru di VPS harus dibuktikan ulang di Lane 0B.**

### L0A-3 Probe route lokal (`:3921/trippack`, server prod worktree `1aba6aa`) — **PASS dengan catatan FAIL fitur di bawahnya**

| Probe | Hasil | Bukti |
|---|---|---|
| `GET /trippack/api/health` | PASS 200 | `{"ok":true,"ts":…}` ; tanpa prefix → 404 (benar utk basePath) |
| `GET /trippack/api/health?deep=1` | PASS 200 | `services.db=true, aiConfigured=true, aiProvider=openrouter, lightrag.reachable=true, phoenix=true, telegram=false` |
| `GET /trippack/api/agent/telemetry` | PASS 200 | `services.neuralTts=edge`, stats/recent terisi |
| `GET /trippack/sw.js` | PASS 200 | `application/javascript`, Cache-Control no-cache family (private,no-cache…) |
| `GET /trippack/` | PASS (308 → `/trippack`) | HTML memuat `/trippack/_next/static/…` |
| `POST /trippack/api/telegram/webhook {}` | PASS | `{"ok":true,"handled":false}` |
| `POST /trippack/api/tts {Halo,id}` | **204** (bukan 500) | kosong — Edge Neural tak terjangkau dari mesin ini; tanpa key ElevenLabs/OpenAI di `.env` lokal |

Catatan metodologi penting: `next start` membaca `next.config.ts` ulang saat runtime. Tanpa `NEXT_PUBLIC_BASE_PATH=/trippack` di env server, routing jadi root sementara aset tetap `/trippack` (semua probe 404/HTML). Setelah env disamakan, semua probe di atas lolos. Ini juga alasan server uji saya restart sekali.

### L0A-4 Zero-secret — **PASS**

- `ls /app/.env*` → tidak ada; `find /app -maxdepth 2 -name ".env*"` → kosong.
- `Config.Env` image baru tidak memuat API key/DATABASE_URL apa pun (hanya publik/runtime di atas).
- `docker history` grep secret patterns: tidak ada temuan (dummy `DATABASE_URL` builder di Dockerfile adalah build-stage-only, tidak masuk runner).

## Publish ke GitHub Registry (GHCR)

Atas instruksi user (login sebagai `noiz354`, token `gh auth token` — scopes terbukti `write:packages, delete:packages, repo`):

```bash
printf "%s" "$(gh auth token)" | docker login ghcr.io -u noiz354 --password-stdin  # Login Succeeded
docker push ghcr.io/noiz354/agent-48-2-days:1aba6aa     # PUSH_EXIT:0
docker push ghcr.io/noiz354/agent-48-2-days:trippack   # PUSH_EXIT:0
```

Verifikasi registry (`docker buildx imagetools inspect`, kedua tag):

```
Name:   ghcr.io/noiz354/agent-48-2-days:trippack
Digest: sha256:7da2b691db58f3bbf5c01526380f851ecbdac25cb523e2c6dccbfdf521a5fd6d
Name:   ghcr.io/noiz354/agent-48-2-days:1aba6aa
Digest: sha256:7da2b691db58f3bbf5c01526380f851ecbdac25cb523e2c6dccbfdf521a5fd6d
```

Image ID penuh: `sha256:7da2b691db58f3bbf5c01526380f851ecbdac25cb523e2c6dccbfdf521a5fd6d`, `linux/amd64`, 548MB. Rollback: `:prev-548844c` masih lokal (belum di-push) dan digest lama `548844c2e995…` masih di GHCR.

## Lane 1–3 lokal (server `:3921`, bukan VPS) — ringkasan jujur

| ID | Verdict lokal | Bukti primer |
|---|---|---|
| L1-1 deep health | PASS | di atas |
| L1-2 telemetry | PASS | `neuralTts=edge` |
| L1-3 eval | PASS | `passed 4/4` (llm-structured 87 tok, vision-hitl, lightrag `online · synced 0/14`, icons-tts-tg) |
| L1-4 security headers | **FAIL (lokal)** | `Permissions-Policy`/`Strict-Transport-Security`/`X-Content-Type-Options` = `None` di `next start` langsung (tanpa Caddy). Di VPS header ini milik Caddy — wajib re-test di Lane 1 VPS, bukan vonis prod. |
| L1-5 SSE | PASS | event `item.updated` + `memory.created` diterima <21s |
| L1-6 private ports 9621/6006 | HOLD | tidak bisa dibuktikan dari mesin build ini; kebijakan tetap: hanya Tailnet/loopback/internal |
| P0-1 vision live | PASS* | HTTP 200 `source:"vlm"`, telemetry `vision mode=live hasMedia=true totalTokens=656`. *Catatan: gambar uji sintetis (JPEG PIL 3039 byte, bukan foto benda nyata) → `detections:[]`. Klaim deteksi ikonik **belum** terbukti; verifikasi kamera nyata = Lane 4. `sample:true` → `source:"sample"` benar. |
| P0-2 voice teks | **FAIL (fallback)** | HTTP 200 + actions (`memory.created` + `item.updated` koper PACKED) **tetapi** telemetry `voice-trip mode=fallback totalTokens=0 note=text-fallback-on-error`; log: `Model … failed, trying next. The operation was aborted due to timeout`. Item yang ter-update adalah item duplikat `box`, bukan `item_demo_koper` kanonis. |
| P0-2 audio STT | HOLD | tidak ada klip suara nyata yang dikirim pada run ini (hanya teks). |
| P0-3 brain-dump | **FAIL (fallback)** | HTTP 201 + 4 item terstruktur benar (`jacket`/qty 2, `powerbank`, `pill`/`HEALTH_MEDICINE`, `umbrella`) **tetapi** telemetry live `error timeout 16233ms totalTokens=0` lalu `mode=fallback`. Hasil benar datang dari jalur deterministik, bukan LLM. |
| P0-4 LightRAG | PARTIAL | memory POST 201 tersimpan (similarity 0.9); flashback `matched:true similarity=0.81` **tetapi `source:"postgres"`** (bukan `lightrag`); voice recall atas memori baru → `"Maaf, belum aku pahami."` (fallback). `lightrag.reachable=true keyAccepted=false`. |
| L3-1 icons | PASS | `jacket, powerbank, pill, umbrella, luggage, charger, flashlight, bottle, raincoat, toiletries, document, milk` spesifik — bukan semua `box` |
| L3-2 telemetry UI (Chrome MCP) | PASS | drawer terbuka; badges `LLM: openrouter, LightRAG, Phoenix, TTS: edge, TG 2-Way`; tombol **Run AI Eval** → `AI Live Eval 4/4 PASS` di UI; trace rows latensi/token tampil; screenshot `/tmp/opencode/prodtest-trip-telemetry.png` (viewport 360×740). Console: hanya 1 issue lama "Lazy-loaded images…" bukan error app. |
| L3-3 Telegram callback | PASS | `{"ok":true,"handled":true,"action":"DONE","itemId":"item_demo_charger"}` dan `item_demo_charger` → `PACKED` terverifikasi di GET trip. Registrasi webhook `setWebhook/getWebhookInfo` **belum** dijalankan. |
| L3-4 Neural TTS | **FAIL lokal** | id+en → `204` kosong, bukan `audio/mpeg`/`x-tts-provider`. Penyebab terbukti: tidak ada `ELEVENLABS_API_KEY`/`OPENAI_API_KEY` di env lokal dan Edge Neural tidak terjangkau dari sini. Wajib re-test di VPS. |
| L3-5 Phoenix | HOLD | `phoenix:true` di health; buka UI Phoenix setelah Lane 2–3 VPS belum dilakukan. |
| Lane 4 browser | PARTIAL | Headless Chrome MCP (bukan HP fisik): entry → Start Jury Demo → `/trip` (4/14) → Demo drawer → Eval PASS → Reset demo toast `Demo trip reset.` Mic/kamera/TTS audible/telepon fisik = HOLD (physical device). |
| Demo reset | PARTIAL | Klik Reset demo berhasil (toast). Perilaku kode: reset = `api.startDemo()` → `ensureDemoSeed()` idempotent — **tidak menghapus** item hasil test (14 item tetap, termasuk brain-dump test). Data demo lokal saya tidak benar-benar kembali pristine; di VPS gunakan seed/reset sesuai runbook demo bila perlu bersih total. |

## Temuan & tindak lanjut konkret

1. **Timeout provider LLM untuk voice-trip & brain-dump (P0-2/P0-3 FAIL).** Vision & eval (structured pendek) live sukses, tetapi panggilan tool-calling yang lebih panjang timeout 16,2s lalu fallback diam-diam. Perbaiki: naikkan timeout / perpendek prompt tool-schema / pakai model lebih cepat untuk jalur ini, lalu re-test wajib `mode:live, totalTokens>0`. Ini blocker PASS Lane 2.
2. **TTS lokal 204.** Sediakan key provider di VPS atau pastikan egress Edge Neural; re-test L3-4 di VPS.
3. **Headers keamanan menempel di Caddy, bukan app.** Re-test L1-4 di balik Caddy VPS.
4. **Service worker** terverifikasi ada (200); precache/offline penuh tetap Lane 4.
5. Peringatan AI SDK (`"image"` content part deprecated → pakai `file` part) muncul di log; tidak memblokir, sebaiknya dimigrasikan.

## Handoff ke operator VPS (Lane 0B–4)

```bash
docker pull ghcr.io/noiz354/agent-48-2-days:trippack   # digest 7da2b691db58…
# atau pin eksplisit:
# docker pull ghcr.io/noiz354/agent-48-2-days@sha256:7da2b691db58f3bbf5c01526380f851ecbdac25cb523e2c6dccbfdf521a5fd6d
docker compose -f compose.yaml -f compose.vps.yaml up -d --force-recreate app
# lalu jalankan Lane 0B (inspect healthy/read_only/nextjs + logs tanpa MODULE_NOT_FOUND)
# dan Lane 1–4 sesuai docs/PROD-AI-TEST-PLAN.md — dengan gate anti-fallback yang sama.
```

Rollback bila perlu: pull digest lama `sha256:548844c2e99598d0c323978c028b8a472365787926c53f435d2efac8a3a4b12d` lalu recreate.
