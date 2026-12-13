# Production-Ready AI Verification Plan (`/trippack`)

Structured pass/fail verification specification for the newly merged AI stack (P0 #1–#4 and P1-A–D) deployed at `https://v73169.tail3689cd.ts.net/trippack`.

- **Feature inventory:** [docs/audits/2026-12-13-ai-features-audit.md](audits/2026-12-13-ai-features-audit.md)
- **Private service boundaries:** [deploy/TAILSCALE-VPS-RUNBOOK.md](../deploy/TAILSCALE-VPS-RUNBOOK.md)
- **Demo flow:** [docs/DEMO-SCRIPT-2M30S.md](DEMO-SCRIPT-2M30S.md)

---

## Verification Protocol (Mandatory Rules)

1. **Evidence standard:** Every criterion requires **primary evidence** (exact command, HTTP status, JSON fields, container inspection, or screenshot). Never promote secondary logs or assumptions to `PASS`.
2. **Source fidelity (anti-fallback rule):** A live AI criterion **FAILS** if the response silently fell back to deterministic/sample mode (`mode: "fallback"`, `source: "sample"`, `totalTokens: 0`, or hardcoded demo strings).
3. **Verdict states:**
   - `PASS` — direct primary evidence satisfies the exact pass condition.
   - `FAIL` — primary evidence contradicts the pass condition (including silent fallback where live AI is required).
   - `HOLD` — required external access or physical device check could not be executed; record exact missing prerequisite.
4. **Gate rule:** Final verdict is `PASS` only when Lanes 0–3 all pass and Lane 4 is either `PASS` or explicitly scoped as `HOLD (physical device)` with zero failures.

---

## Pre-Test Setup

Export target origin and obtain a live demo session token (seeds `trip_demo_active_lembang`, code `482910`):

```bash
export BASE="https://v73169.tail3689cd.ts.net/trippack"
export DEMO_JSON=$(curl -sf "$BASE/api/demo/trip")
export TRIP_ID=$(printf '%s' "$DEMO_JSON" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.tripId)")
export TOKEN=$(printf '%s' "$DEMO_JSON" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token)")
echo "TRIP_ID=$TRIP_ID"
```

**Completion criterion:** `TRIP_ID` equals `trip_demo_active_lembang` and `TOKEN` is non-empty.

---

## Lane 0A — Build-Machine Local Image Gate (No VPS Access Required)

Run on the image-build machine before pushing/exporting the image artifact to catch standalone bundling, subpath (`NEXT_PUBLIC_BASE_PATH`), and hardening regressions early.

| ID | Criterion | Command / Check | Pass Condition |
|---|---|---|---|
| L0A-0 | Baseline inferred from previous local image | `docker images` + `docker inspect <prev-image>` + `docker history --no-trunc <prev-image>` | Exact `RepoTags`, `Os/Architecture`, `APP_BASE_PATH`, and non-secret `NEXT_PUBLIC_*` build args recorded from the existing image before building (no guessed flags) |
| L0A-1 | Parity with baseline + live build args baked | `docker inspect <new-image> --format '{{.Os}}/{{.Architecture}} {{.Config.Env}}'` | Matches baseline `Os/Architecture`, `APP_BASE_PATH` (e.g. `/trippack`), and `NODE_ENV=production` |
| L0A-2 | Ephemeral hardened container boots healthy | Run container with `--read-only --tmpfs /tmp:noexec,nosuid,size=64m --tmpfs /app/.next/cache:noexec,nosuid,size=64m --memory=512m --cap-drop=ALL -p 127.0.0.1:3918:3000` (runtime env via minimal safe dummy env) | Health status reaches `healthy`, `USER` is `nextjs` (1001), zero `MODULE_NOT_FOUND` (`@lobehub/tts`, `grammy`, `ai`, `drizzle-orm`) in `docker logs` |
| L0A-3 | Subpath routes & new AI routes respond locally | Probe `http://127.0.0.1:3918${APP_BASE_PATH}/api/health`, `/api/agent/telemetry`, `/sw.js`, `/` (plus `/api/tts` & `/api/telegram/webhook` smoke) | `/api/health` & `/api/agent/telemetry` return `200`, `/sw.js` returns `200`, HTML references `${APP_BASE_PATH}/_next/static/`, and when `APP_BASE_PATH` is non-empty, root `/` returns `404` |
| L0A-4 | Zero leaked secrets in image layers | `docker history --no-trunc <new-image>` + `docker run --rm --entrypoint sh <new-image> -c 'ls -la /app/.env* 2>/dev/null \|\| true'` | Zero `.env` files inside image, zero API keys or `DATABASE_URL` secrets in history |

Clean up the ephemeral local container (`docker rm -f`) after recording evidence.

---

## Lane 0B — VPS Container & Runtime Health (Post-Deploy)

Verify on the VPS host immediately after loading/pulling the image and recreating the container.

| ID | Criterion | Command / Check | Pass Condition |
|---|---|---|---|
| L0-1 | Image built with subpath + live mode args | `docker inspect <container> --format '{{.Config.Env}}'` | Contains `APP_BASE_PATH=/trippack`, `NODE_ENV=production` |
| L0-2 | Container healthcheck & non-root hardening | `docker inspect <container> --format '{{.State.Health.Status}} {{.HostConfig.ReadonlyRootfs}} {{.Config.User}}'` | `healthy true nextjs` |
| L0-3 | Clean startup & DB migrations | `docker logs --tail 80 <container>` | Migrations succeed, zero `MODULE_NOT_FOUND` (`@lobehub/tts`, `grammy`, `ai`, `drizzle-orm`), zero crash restarts |
| L0-4 | Memory & restart stability | `docker stats --no-stream --format '{{.MemUsage}} {{.MemPerc}}' <container>` | Under `512MiB` limit (`mem_limit: 512m`), `RestartCount == 0` |
| L0-5 | Subpath assets & SW served | `curl -sI "$BASE/sw.js"` and `curl -sf "$BASE/" \| grep -q "/trippack/_next/static"` | HTTP `200`, `Cache-Control: no-cache` on `/sw.js`, hashed static paths prefixed with `/trippack` |

**Completion criterion:** All 5 checks pass with direct `docker` and `curl` output recorded.

---

## Lane 1 — Ingress, Deep Health, SSE & Security Boundaries

| ID | Criterion | Command / Check | Pass Condition |
|---|---|---|---|
| L1-1 | Deep health check | `curl -sf "$BASE/api/health?deep=1"` | `ok: true`, `services.db: true`, `services.aiConfigured: true`, `services.aiProvider` is `openrouter` or `gemini` |
| L1-2 | Live telemetry endpoint | `curl -sf "$BASE/api/agent/telemetry"` | HTTP `200`; returns `services`, `stats`, `recent`; `services.neuralTts` is `edge`/`openai`/`elevenlabs` |
| L1-3 | Live AI self-eval endpoint | `curl -sf -X POST "$BASE/api/agent/eval" -H 'Content-Type: application/json' -d '{}'` | `llm-structured`, `vision-hitl`, and `icons-tts-tg` all `ok: true`; `lightrag` `ok: true` (or explicit `HOLD` if private LightRAG service is off) |
| L1-4 | Security & sensor headers | `curl -sI "$BASE/"` | `Permissions-Policy` permits `camera=(self), microphone=(self)`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` |
| L1-5 | SSE non-buffered stream | `timeout 25 curl -sN "$BASE/api/trips/$TRIP_ID/events?token=$TOKEN" \| head -n 5` | Receives initial event or `: ping` heartbeat within 21 s without proxy buffering |
| L1-6 | Private services boundary | On VPS: `ss -ltnp \| grep -E ':(9621\|6006)\b'` | LightRAG (`9621`) and Phoenix (`6006`) bind only to Tailnet IP (`100.x.y.z`), loopback, or Docker-internal network — never `0.0.0.0` |

**Completion criterion:** Every row has recorded HTTP status/body or socket output.

---

## Lane 2 — P0 Live AI Feature Verification (Zero-Fallback Gate)

Every test below MUST be cross-checked against `GET $BASE/api/agent/telemetry` immediately afterward to prove `mode === "live"`, `ok === true`, and `totalTokens > 0`.

### P0-1: Real Multimodal Vision Sweep
1. Encode a real non-trivial JPEG photo (e.g. desk/car seat containing a charger/bottle/glasses, ≤500 KB) to `IMG_B64`.
2. Call **without** `sample: true`:
   ```bash
   curl -sf -X POST "$BASE/api/trips/$TRIP_ID/vision" \
     -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
     -d "{\"context\":\"VEHICLE_OFFLOAD\",\"imageBase64\":\"data:image/jpeg;base64,$IMG_B64\"}"
   ```
3. **Pass conditions:**
   - HTTP `200`, `source === "vlm"` (never `"sample"`).
   - Every returned detection has `confidence >= 0.5`, `box_2d` values clamped in `[0, 1000]`, and `action` matching `>=0.80 -> WARNING_FOUND`, `0.50..0.79 -> NEEDS_CONFIRMATION`.
   - `GET $BASE/api/agent/telemetry` shows a `vision` trace with `mode: "live"`, `hasMedia: true`, `ok: true`, `totalTokens > 0`.
4. **Negative check:** Re-call with `"sample": true` → confirms `source === "sample"` still works for Demo Shortcut #3.

### P0-2: Real Server Audio STT + Trip Tool-Calling
1. **Text tool-calling with real `itemId` context:**
   ```bash
   curl -sf -X POST "$BASE/api/trips/$TRIP_ID/voice" \
     -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
     -d '{"text":"taruh powerbank cadangan di laci dashboard dan tandai koper keluarga sudah dikemas","lang":"id"}'
   ```
   - **Pass conditions:** HTTP `200`; `actions` contains BOTH `memory.created` and `item.updated` (`itemId: "item_demo_koper"`, `status: "PACKED"`); telemetry shows `voice-trip` with `mode: "live"` and non-empty `toolNames`.
2. **Real audio multimodal STT (`audioBase64` without `text`):**
   - Record or synthesize a short spoken clip (2–4 s, e.g. via `POST $BASE/api/tts` saying `"tambah payung lipat untuk ibu"` or real WebM/MP3 recording) and base64-encode it into `AUDIO_B64`.
   - Send to `POST $BASE/api/trips/$TRIP_ID/voice` with `{"audioBase64":"<AUDIO_B64>","audioMimeType":"audio/mpeg","lang":"id"}` (or `audio/webm`).
   - Send a setup audio clip to `POST $BASE/api/voice` with `{"audioBase64":"<SETUP_AUDIO_B64>","audioMimeType":"audio/mpeg","lang":"id"}`.
   - **Pass conditions:** Returned `transcript` matches the spoken words (never `"taruh tas obat di jok tengah"` or hardcoded Pratama copy), `hasMedia: true`, `mode: "live"`, `ok: true`.

### P0-3: Real AI Brain-Dump Multi-Item Extraction
```bash
curl -sf -X POST "$BASE/api/trips/$TRIP_ID/plan/brain-dump" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"text":"bawa 2 jaket tebal, powerbank 20000mah, obat antimo buat anak di kabin, sama payung lipat"}'
```
- **Pass conditions:**
  - HTTP `201`; returns ≥3 distinct structured items (not 1 truncated 40-char string).
  - Extracted items carry accurate `quantity` (`2` on jacket), `category` (`HEALTH_MEDICINE` on medicine), and non-generic `iconKey` (`jacket`, `powerbank`, `pill`, `umbrella`).
  - Telemetry shows `brain-dump` with `mode: "live"`, `totalTokens > 0`.

### P0-4: LightRAG Ingestion & Cross-Trip Semantic Recall
1. Save a unique trip memory:
   ```bash
   curl -sf -X POST "$BASE/api/trips/$TRIP_ID/memories" \
     -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
     -d '{"content":"Kunci bagasi atap warna biru disimpan di saku depan ransel Ayah.","scope":"TRIP_ACTIVE","tags":["kunci","ransel"]}'
   ```
2. Trigger LightRAG sync via `POST $BASE/api/agent/eval` (check `lightrag` check reports `online · synced N/M memories`).
3. Query pre-trip flashback:
   ```bash
   curl -sf "$BASE/api/flashback?familyName=Keluarga%20Pratama&destination=Lembang"
   ```
   and ask memory via voice:
   ```bash
   curl -sf -X POST "$BASE/api/trips/$TRIP_ID/voice" \
     -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
     -d '{"text":"di mana kunci bagasi atap disimpan?","lang":"id"}'
   ```
- **Pass conditions:**
  - `flashback` returns `matched: true` (`similarity >= 0.72`).
  - Voice reply accurately references `"saku depan ransel Ayah"`.
  - If LightRAG service is running, `lightrag.reachable === true` and `flashback.source === "lightrag"` (or record `HOLD` with exact LightRAG health output if LightRAG container is stopped).

---

## Lane 3 — P1 Demo Boosters Verification

| ID | Feature | Test Command / Procedure | Pass Condition |
|---|---|---|---|
| L3-1 | **P1-A 3D Icons** | Inspect `items[]` from P0-3 brain-dump & `GET $BASE/api/trips/$TRIP_ID` | Known items use specific keys (`powerbank`, `jacket`, `pill`, `umbrella`, `luggage`, `charger`), never forced `"box"` |
| L3-2 | **P1-B Telemetry & Eval Panel** | Open `$BASE/trip` (with demo session) → open Demo Controls Drawer → tap **Uji AI Live** | Live badges render (`LLM`, `LightRAG`, `Phoenix`, `TTS`, `TG 2-Way`), recent trace rows list actual latencies & tools, eval score card renders without console errors |
| L3-3 | **P1-C Telegram 2-Way Webhook** | 1. Register webhook: `curl -sf -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" -d "url=$BASE/api/telegram/webhook"` (add `-d "secret_token=$TELEGRAM_WEBHOOK_SECRET"` if set).<br>2. Probe callback while listening to SSE:<br>`curl -sf -X POST "$BASE/api/telegram/webhook" -H 'Content-Type: application/json' -d '{"callback_query":{"id":"prod_probe_1","data":"i:D:item_demo_charger","from":{"first_name":"Ayah"}}}'` | Returns `{"ok":true,"handled":true,"action":"DONE","itemId":"item_demo_charger"}`; `item_demo_charger` updates to `PACKED` in DB and emits SSE `item.updated` live |
| L3-4 | **P1-D Neural TTS (ID + EN)** | `curl -sD - -o /tmp/tts-id.mp3 -X POST "$BASE/api/tts" -H 'Content-Type: application/json' -d '{"text":"Tas obat sudah tercatat di jok tengah.","lang":"id"}'`<br>Repeat with `lang: "en"` → `/tmp/tts-en.mp3` | HTTP `200`, `content-type: audio/mpeg`, `x-tts-provider` present (`edge`/`openai`/`elevenlabs`), both MP3 files `> 2000` bytes and valid MPEG frames (`file /tmp/tts-id.mp3`) |
| L3-5 | **Phoenix Tracing** | Open `NEXT_PUBLIC_PHOENIX_URL` after Lanes 2–3 | Trace spans appear for `vision`, `voice-trip`, `brain-dump`, `eval` under `PHOENIX_PROJECT_NAME` (`recordInputs: false` for media calls) |

---

## Lane 4 — Browser & Physical HTTPS Device Gate (Demo Rehearsal)

Run on a real smartphone over HTTPS (`$BASE`) or Playwright mobile viewport (`720×1480`) before demo recording:

1. **Voice PTT + Neural TTS:** Hold-to-talk on `/trip`, speak an Indonesian command, confirm real transcript, live checklist update across a second device/tab via SSE, and audible Neural TTS playback.
2. **Real Camera Vision Sweep:** Open `/trip/vision`, snap a real physical item (e.g. charger/bottle on a seat), confirm HITL bounding box + accept/reject flow.
3. **Telegram Live Button:** Trigger Demo Shortcut **4** (L3 alarm), tap **[✅ Sudah]** on Telegram, confirm the phone checklist updates live over SSE.
4. **Demo Hygiene Reset:** After testing, trigger **Reset Demo** in Demo Controls Drawer so trip `482910` returns to its pristine seeded state for judges.

---

## Verdict Report Template

Write the completed test report to `_docs/tasks-<YYYY-MM-DD>/prod-ai-readiness/VERDICT.md`:

```markdown
# Production AI Readiness Verdict — <YYYY-MM-DD HH:MM UTC>

- **Target:** https://v73169.tail3689cd.ts.net/trippack
- **Git SHA:** `<git rev-parse --short HEAD>`
- **Image ID:** `<docker image inspect --format '{{.Id}}'>`
- **Overall Verdict:** PASS | HOLD | FAIL

## Lane Summary

| Lane | Scope | Verdict | Primary Evidence | Notes / Blockers |
|---|---|---|---|---|
| Lane 0 | Image, Standalone & Container | PASS/FAIL/HOLD | ... | ... |
| Lane 1 | Ingress, Health, SSE & Security | PASS/FAIL/HOLD | ... | ... |
| Lane 2 | P0 Live AI (Vision, STT, Brain-Dump, LightRAG) | PASS/FAIL/HOLD | ... | ... |
| Lane 3 | P1 Boosters (Icons, Telemetry UI, TG 2-Way, Neural TTS, Phoenix) | PASS/FAIL/HOLD | ... | ... |
| Lane 4 | HTTPS Phone / Browser E2E + Demo Reset | PASS/FAIL/HOLD | ... | ... |

## Follow-up Actions
- List exact remediation for any `FAIL` or prerequisite for any `HOLD`.
```
