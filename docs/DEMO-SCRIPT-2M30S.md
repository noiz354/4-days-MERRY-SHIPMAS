# Demo Script — 2m30s Recording + 5-Minute Physical Checklist

Target: lab.lablab.build submission video. Record at 720×1480 portrait
(DevTools device emulation) or a real phone on the deployed HTTPS URL.
Clone seed: trip code **482910**. All weekday/trip data is the seeded
"Jakarta → Lembang" demo family (Keluarga Pratama).

## Shot list (2m30s)

| # | Time | Screen | Narration (EN) | Action / curl |
|---|---|---|---|---|
| 1 | 0:00–0:15 | `/` entry | "Family trips fail on small things — the charger in the middle seat, the medicine left at home. Meet Packing Bareng." | Tap **Use demo trip** |
| 2 | 0:15–0:35 | `/setup/1`→`/setup/4` | "Setup is voice-first. Say your family, route and times — or tap through. Step 4 goes live: real MET weather for Jakarta→Lembang, and a flashback from your last Lembang trip at 81% match." | Shortcut **1** (Demo drawer) → `/setup/4`; point at weather + flashback cards |
| 3 | 0:35–0:55 | `/plan` | "The planner builds your checklist from the destination, the weather, the vehicle — and what you forgot last time." | Generate plan if not generated |
| 4 | 0:55–1:20 | `/trip` voice | "On the road, hold to talk. Say the sentence in Indonesian — the agent packs the medicine bag into the middle seat and marks the family suitcase as packed. Everyone's phone updates instantly over SSE." | Hold-to-talk: *"taruh tas obat di jok tengah dan tandai koper keluarga sudah dikemas"* |
| 5 | 1:20–1:40 | `/trip` demo 2 | "Rain ahead, rest area in five minutes." | Shortcut **2** → L2 banner + Rest Area KM 57 stop |
| 6 | 1:40–2:00 | `/trip/vision` | "Vision sweep with a human in the loop. The model proposes, you confirm — nothing is marked packed on a guess." | Shortcut **3** (offloading sample) → HITL card; accept/reject a detection |
| 7 | 2:00–2:20 | `/trip` demo 4 | "Five minutes to checkout and dad's charger is still in the middle seat. Level 3: full-screen alarm, sound takeover, and a Telegram + wrist buzz for the whole family — sent exactly once." | Shortcut **4** → L3 dialog; tap **I'M AWAKE — CHECK NOW** |
| 8 | 2:20–2:30 | `/debrief` + Phoenix link | "Trip over. The debrief learns what you forgot — and Phoenix shows every agent trace that made it happen. Packing Bareng: never argue about who forgot what." | Shortcut **6** → `/debrief`; open Phoenix trace link |

Fallbacks if hardware is offline: every shortcut works on the sample data
path; voice falls back to on-device parsing; weather/flashback cards degrade
to honest empty states ("No trip history available") instead of fake data.

## Curl probes (run against the deployed origin)

```bash
BASE=https://travel.example.com
curl -s $BASE/api/health
curl -s "$BASE/api/health?deep=1"
curl -s $BASE/api/demo/trip
# SSE heartbeat (expect ": ping" within 21s):
curl -sN -H "Authorization: Bearer demo-ayah-token" \
  "$BASE/api/trips/trip_demo_active_lembang/events?token=demo-ayah-token"
# Soak (80 conns, 60s):
node scripts/bench-api.mjs $BASE soak --soak --soak-seconds=60 --soak-conns=80 --pid=<server-pid>
```

## Gemini cutover probe (MANUAL-TEST-REQUIRED until key present)

```bash
# 1) set GOOGLE_GENERATIVE_AI_API_KEY in .env, then:
AI_PROVIDER=gemini npm run build && npm run start   # or docker compose up --build
# 2) probe the four agent surfaces:
curl -s -X POST $BASE/api/agent/voice-setup -H "Authorization: Bearer demo-ayah-token" \
  -H 'Content-Type: application/json' -d '{"transcript":"kami keluarga Pratama mau ke Lembang"}'
curl -s -X POST $BASE/api/trips/trip_demo_active_lembang/agent/voice-trip \
  -H "Authorization: Bearer demo-ayah-token" -H 'Content-Type: application/json' \
  -d '{"transcript":"tandai susu sudah dimasukkan ke cooler"}'
curl -s -X POST $BASE/api/trips/trip_demo_active_lembang/agent/vision \
  -H "Authorization: Bearer demo-ayah-token" -H 'Content-Type: application/json' \
  -d '{"context":"ROOM_CHECKOUT","sample":false,"imageBase64":"<jpeg>"}'
curl -s $BASE/api/trips/trip_demo_active_lembang/debrief -H "Authorization: Bearer demo-ayah-token"
# 3) open Phoenix → confirm trace tree per run; retune stepMs in
#    lib/server/agent/run-agent.ts only if a trace exceeds its budget.
```

## 5-minute physical-device checklist (HTTPS phone)

1. **Mic/TTS** — open the deployed URL on the phone (HTTPS required),
   hold-to-talk in ID and EN, confirm transcript + checklist update.
2. **Real camera photo** — `/trip/vision`, shoot the actual trunk; confirm
   HITL accept ≥ 0.80 / review band behavior on a non-sample photo.
3. **OS Web Push** — enable notifications, trigger shortcut 4 from desktop,
   confirm the phone receives the push with the app backgrounded/killed.
4. **Mi Band vibration** — companion app connected; confirm L2/L3
   notifications vibrate (band shows the notification text).
5. **CI workflow push** — commit `6fb617f`
   (`.github/workflows/check.yml`) is isolated on branch `ci-workflow`;
   push `main` first (clean `origin/main`), then merge/push `ci-workflow`
   once the PAT has the `workflow` scope.

## Verdict

Automated: 16 screens live, 6 demo shortcuts, SSE soak 80 conns 60 s
(A→B p95 17 ms, RSS 251 MB peak, heartbeat ≤ 21 s), polling 8-tab p95
33 ms. MANUAL-TEST-REQUIRED: items 1–5 above on physical hardware.
