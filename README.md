# Packing Bareng — Family Travel Co-Pilot

**Never argue about who forgot what. Pack together, travel light.**

A voice-first family travel PWA for Indonesian families (and any family on the
road): say what you're packing out loud, AI turns it into a shared checklist,
MET weather + route stops are live, a camera sweep verifies the trunk and the
hotel room, and a 3-level escalation ladder makes sure nothing critical is
left behind — on screen, by Telegram, and on your wrist.

## The problem

Family trips fail on small things: the charger left in the middle seat, the
medicine forgotten at home, the snacks nobody packed. Generic checklist apps
don't know your family, don't listen, and don't warn you *before* the car
door closes. Packing Bareng is built around one moment — the 15 minutes
before checkout and departure — and refuses to let that moment go wrong.

## Six core pillars

1. **Voice-first packing** — hold-to-talk in Indonesian or English
   ("taruh tas obat di jok tengah dan tandai koper keluarga sudah dikemas"):
   speech-to-text → structured tool calls → checklist updates in real time.
   Works offline with on-device parsing as fallback.
2. **Live MET weather + stops** — Norwegian Meteorological Institute (MET.no)
   forecasts with TTL caching, route rest-area stops, and smart snack/cooler
   guidance (milk stays in the cooler, not the hot cabin).
3. **Vision HITL** — trunk & room sweeps with on-device YOLO-nano detection
   plus a multimodal model. Human-in-the-loop thresholds (accept ≥ 0.80,
   review 0.50–0.80) keep a human confirming every "is it really there?".
4. **Two-tier LightRAG memory + 0.72 cold-start honesty** — cross-trip
   episodic recall: "last time in Lembang you forgot X" surfaces at setup
   only when similarity ≥ 0.72, otherwise the UI honestly says
   *"No trip history available"* instead of inventing a memory.
5. **3-level ADHD escalation → Telegram / Mi Band** — T-45m prep banner,
   T-15m banner, T-5m full-screen wake-up alarm with Web Audio takeover,
   fanned out to Telegram and Web Push (Mi Band via companion notifications).
   Deduplicated at the database (unique lock), so the whole family gets
   pinged exactly once.
6. **Offline PWA + Garmin-style debrief** — installable, precache < 10 MB,
   works with no signal at the rest area, and ends with a post-trip debrief
   ("you packed the cooler at 06:12, forgot the charger twice") that feeds
   the next trip's flashback.

## Architecture

```mermaid
flowchart LR
  subgraph Phone["Phone (PWA)"]
    UI["React 19 UI — 16 screens"]
    SW["Serwist SW + YOLO-nano"]
  end
  subgraph Server["Single Node process"]
    API["Next.js API routes"]
    AG["Agent: voice/planner/vision/debrief"]
    MON["Escalation monitor"]
    SSE["SSE hub ring 200"]
  end
  DB[("PostgreSQL + Drizzle")]
  LR["LightRAG"]
  PX["Arize Phoenix"]
  AI1["OpenRouter / Gemini"]
  TG["Telegram + Web Push"]
  MET["MET.no weather"]
  Phone --> API
  SW --> API
  API --> AG
  API --> SSE
  AG --> DB
  AG --> LR
  AG --> AI1
  API --> DB
  MON --> DB
  MON --> TG
  SSE -. "item.updated / alerts" .-> UI
  AG -. "OTel traces" .-> PX
  API --> MET
```

One Node process on purpose: the SSE ring and the escalation monitor are
process-local, so the app scales vertically and stays simple. Caddy in front
provides automatic HTTPS (required for mic/camera/geolocation/push on phones)
with `flush_interval -1` on SSE routes — no buffering, no double compression.

## Tech stack & observability

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind, Serwist PWA |
| Backend | Next.js standalone (single process), Drizzle ORM, PostgreSQL |
| AI | Vercel AI SDK — voice/planner/vision/debrief tools; OpenRouter (dev) or Gemini (submission) |
| Memory | LightRAG (two-tier episodic + semantic, circuit breaker, never-throw) |
| Vision | On-device YOLO11n-nano (ONNX/WASM) + multimodal HITL |
| Alerts | grammy Telegram bot, Web Push (VAPID), Mi Band companion |
| Weather | MET.no with `Expires − Date` TTL caching |
| Observability | **Arize Phoenix** (OpenTelemetry/OpenInference) — every agent run is a trace; budgets per function in `run-agent.ts` |
| Deploy | Docker standalone + Caddy HTTPS |

## 1-click jury demo

```bash
cp .env.example .env   # fill DATABASE_URL + one AI key (see below)
docker compose up --build
# open https://<your-domain> (Caddy) or http://localhost:3000
```

Demo trip code: **482910**, adult token pre-seeded. On `/` tap
**Use demo trip** → `/trip`. Press **Demo** (or keys `1`–`6`) for the six
jury shortcuts: cross-trip flashback, rain + rest area, offloading vision,
T-5m ADHD alarm, room HITL sweep, Garmin debrief.

Lightweight path (no Docker): `npm ci && npm run build && npm run start`
with `NEXT_PUBLIC_API_MODE=live NEXT_PUBLIC_API_BASE=""` baked at build time.

## Docker deployment (production)

```bash
docker build -t packing-bareng .
# or
POSTGRES_PASSWORD=... docker compose up --build
```

The image bakes `NEXT_PUBLIC_API_MODE=live` + `NEXT_PUBLIC_API_BASE=""`,
strips all `.env*`, copies `public/` + `.next/static/` into the standalone
output, and the entrypoint waits for Postgres, runs migrations + the
idempotent jury seed, then `exec`s the single `node server.js`. Put Caddy
(`deploy/Caddyfile`) on the same Docker network (`web`) for automatic HTTPS:

```bash
docker network create web
docker run -d --network web -v $PWD/deploy/Caddyfile:/etc/caddy/Caddyfile \
  -v caddy_data:/data -p 80:80 -p 443:443 caddy:2-alpine
```

Set `APP_DOMAIN` and `CADDY_EMAIL` in the Caddyfile environment.

## Screenshots (live backend, mock server dead)

| Screen | Shot |
|---|---|
| Entry | ![entry](docs/qa-screenshots/16-live-backend/01-entry.png) |
| Setup 4 (weather + flashback) | ![setup4](docs/qa-screenshots/16-live-backend/05-setup-4.png) |
| Trip checklist | ![trip](docs/qa-screenshots/16-live-backend/08-trip.png) |
| Vision HITL | ![vision](docs/qa-screenshots/16-live-backend/09-vision.png) |
| Kid mode | ![kid](docs/qa-screenshots/16-live-backend/14-kid.png) |
| Debrief | ![debrief](docs/qa-screenshots/16-live-backend/15-debrief.png) |
| Demo controls | ![demo](docs/qa-screenshots/16-live-backend/17-b6-demo-controls.png) |
| L3 alarm | ![alarm](docs/qa-screenshots/16-live-backend/18-b6-l3-alarm.png) |

All 16 canonical screens: `docs/qa-screenshots/16-live-backend/`.

## Measured performance (B5/B6, this machine)

- API p95 ≤ 14 ms steady-state (health 6 ms, trip bundle ~8 ms).
- SSE A→B latency p95 17 ms across 80 simultaneous connections (60 s soak),
  heartbeat `: ping` ≤ 21 s, RSS 251 MB peak — see
  `docs/research/2026-12-13-backend-benchmark-and-optimization.md`.
- PWA precache 6.92 MB (< 10 MB budget); heavy ONNX model runtime-cached.

## Demo script

Shot-by-shot 2m30s recording script + 5-minute physical-device checklist:
[`docs/DEMO-SCRIPT-2M30S.md`](docs/DEMO-SCRIPT-2M30S.md).

## Honesty note

Physical mic/TTS quality, Mi Band vibration, real-device Web Push delivery,
and non-sample vision photos require a real phone on HTTPS —
`MANUAL-TEST-REQUIRED`, checklist in the demo script. Gemini live cutover
needs a `GOOGLE_GENERATIVE_AI_API_KEY`; OpenRouter is the verified dev
provider (`AI_PROVIDER` switch is one env var).
