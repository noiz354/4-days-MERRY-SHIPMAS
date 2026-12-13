# SPEC-02 — Onboarding Step 4: Plan Ready, Live Weather & Flashback (`/setup/4`)

Covers Penpot **Artboard** `05` (`/setup/4`) and its client API & navigation bridge to `/connect` and `/plan`.

## Problem Statement

After completing Onboarding Step 3 (`/setup/3`) and clicking Next, the host lands on `/setup/4`, which is currently an unbuilt placeholder stub displaying `"Step 4 is built by brief 06."` with no controls, no navigation, and no **Trip** creation. As a result:

1. The 4-step host onboarding **Golden Path** dead-ends before creating a **Trip**.
2. Even though backend endpoints for weather, **Flashback**, and **Trip** creation already exist, the frontend client API module does not expose `getFlashback` or `createTrip`, and no **Screen** in the app renders the **Flashback** (`91% Match`) card, the Live Weather impact card, or the Cabin Snacks & Perishables selector.

## Solution

Replace the `/setup/4` placeholder stub with the full Plan Ready & **Flashback** **Screen** matching **Artboard** `05` and the repository's Step 4 behavioral contract:

- Render the `4 / 4` `"PLAN READY"` header (with `EN | ID` toggle and 100% progress bar) and `"Your Trip Plan is Ready!"` headline.
- Fetch live weather and **Flashback** in parallel (non-blocking) when the 9-key setup draft is complete, rendering:
  1. **Live Weather Card** showing destination forecast and weather-driven cabin packing note (e.g., umbrellas & kids jackets added to Cabin **Zone**).
  2. **Memory Flashback Card** showing similarity score badge (`>= 0.72` match), past **Trip** name, up to 3 concrete auto-improvement bullets, and optional audio playback; or an honest Cold-Start card (`New destination`, zero fake score/story) when `< 0.72` or unmatched.
  3. **Cabin Snacks & Perishables Card** (`OFFLOAD FIRST`) with interactive 2×2 toggle pills (`UHT Milk • Perishable`, `Cut Fruit • Perishable`, `Kids Biscuits`, `Motion Sickness Meds`) persisted to the setup draft in canonical order.
  4. **Family Sync Code Card** showing the generated 6-digit code (`482 • 910`) with a `"Share / Sync"` button (showing pre-creation preview/readiness before `POST /api/trips`, or live code + share/open-connect once created).
- Wire the footer (`Prev` → `/setup/3`, primary CTA `"Start packing (N)"` / `"Create Trip Plan"`) to `POST /api/trips` via the single client API boundary, persist the 3-key session (`tripId`, `code`, `token`), clear the setup draft on success, and transition smoothly into the active flow (`/connect` or `/plan`).

## User Stories

1. As a host finishing Step 3, I want `/setup/4` to display a complete `"Your Trip Plan is Ready!"` **Screen** with `"PLAN READY"`, `4 / 4`, `EN | ID`, and a 100% progress bar, so that onboarding never dead-ends on a stub.
2. As a host arriving at `/setup/4` with an incomplete setup draft (missing required Step 1 or Step 3 fields), I want the **Screen** to send zero network requests, hide the primary creation CTA, and show a clear recovery card linking back to `/setup/1`, so that I cannot submit invalid **Trip** data.
3. As a host with a complete setup draft, I want live weather and **Flashback** requests to run once in parallel on mount without blocking me from toggling cabin snacks, so that the **Screen** feels fast even on slow connections.
4. As a host traveling to a rainy destination, I want the Live Weather Card to display the forecast temperature/condition and note weather-triggered Cabin **Zone** additions (such as umbrellas and kids jackets), so that I see how live weather shapes my packing list.
5. As a returning family traveling to a similar destination (`similarity >= 0.72`), I want the **Flashback** Card to display `"MEMORY FLASHBACK • {pct}% MATCH"`, the matched past **Trip** title, and the specific auto-improvements applied (priority upgrades, auto-added items, suggested **Stop** timing), plus a voice-story listen button when a story is available, so that cross-trip memory feels tangible.
6. As a first-time family or family visiting a brand-new destination (`matched: false` or `similarity < 0.72`), I want an honest Cold-Start card (`"New destination"`) with zero fabricated percentages or stories explaining that the AI will learn from today's **Trip**, so that the system never hallucinates past memories.
7. As a parent packing for kids, I want a `"CABIN SNACKS & PERISHABLES (OFFLOAD FIRST)"` card with 2×2 interactive pills (`UHT Milk • Perishable`, `Cut Fruit • Perishable`, `Kids Biscuits`, `Motion Sickness Meds`) whose selections save immediately to my setup draft, so that perishables are flagged for first-offload on arrival.
8. As a host ready to invite family **Member**s, I want a `"Family sync code"` card on Step 4 showing the 6-digit code (`XXX • XXX`) and a `"Share / Sync"` button (copy/share link or jump to `/connect` once created), so that my partner and kids can join right away.
9. As a host tapping the primary CTA (`"Start packing (N)"` / `"Create Trip Plan"`), I want the button guarded against double-clicks so exactly one `POST /api/trips` request is sent with my full roster, route, schedule, vehicle, car checks, and canonical cabin snacks, so that duplicate **Trip**s are never created.
10. As a host whose **Trip** creation succeeds, I want my 3-key session (`tripId`, `code`, `token`) saved locally, the temporary setup draft cleared, and navigation to proceed cleanly to `/connect` (with `"Share / Sync"`) or `/plan` (`"Start packing"`), so that I move straight into packing.
11. As a host reloading `/setup/4` while already holding an active session, I want the **Screen** to fetch the existing **Trip** (`GET /api/trips/:tripId`) rather than firing another `POST`, and if the server returns `404`/`401`, clear the stale session and return cleanly to the creation state.
12. As a host whose weather or **Flashback** fetch fails, I want graceful fallback cards with a `"Try again"` option that never block **Trip** creation, so that a flaky third-party weather API cannot stop my family trip.
13. As a host who goes offline on `/setup/4`, I want an explicit offline notice disabling the creation CTA while preserving my snack choices and allowing `"Prev"` back to `/setup/3` without losing any draft data.

## Implementation Decisions

- **Client API boundary extension:** Add typed `getFlashback` (`GET /api/flashback?familyName=&destination=`) and `createTrip` (`POST /api/trips`) methods to the single client API module, respecting the shared error envelope `{ error: { code, message } }`. Ensure zero raw `fetch` calls exist in Step 4 UI components.
- **Step 4 Screen & modular subcomponents:** Keep the `/setup/4` route component thin (delegating to a dedicated client workspace) and split the UI into focused components (`≤ 180` lines each):
  - **Weather preview card:** Displays origin/destination forecast, condition, temperature, weather-driven Cabin **Zone** packing hint, loading skeleton, and non-blocking error fallback with retry.
  - **Flashback / Cold-Start card:** Enforces the strict `matched === true && similarity >= 0.72` threshold; displays match percentage pill, matched **Trip** title, structured auto-improvement bullets, and optional browser/TTS audio playback when matched; displays clean Cold-Start state with zero `%` and zero fake story when unmatched.
  - **Cabin snacks & perishables card:** Renders the 2×2 pill toggles (`UHT Milk • Perishable`, `Cut Fruit • Perishable`, `Kids Biscuits`, `Motion Sickness Meds`), maps selections deterministically to the canonical API snack keys (preserving backward compatibility with existing canonical snack constants and saving immediately to the setup draft).
  - **Family sync code card:** Displays the 6-digit formatted code (`XXX • XXX`) and `"Share / Sync"` action (before **Trip** creation: clearly indicates code is issued upon creating the plan or triggers creation + opens `/connect`; after **Trip** creation / on reload with active session: copies/shares the live code and links directly to `/connect`).
- **Setup completeness gate & draft-to-API mapper:** Implement pure helper functions in the setup draft module to validate the required 9 keys (`isSetupComplete`), compute estimated initial item count for `"Start packing (N)"`, and build the canonical `POST /api/trips` request body (including Step 3 `carChecks`, `snacks`, `origin`/`destination` `Place` objects, and roster members).
- **Double-submit & reload safety:** Guard submission with an in-flight ref plus `disabled` + `aria-busy="true"` state. On mount with an existing active session `tripId`, call `GET /api/trips/:tripId` (zero `POST`); on `404`/`401`, clear the session and fall back to draft mode.
- **Navigation alignment with `/connect` & `/plan`:** Clicking `"Share / Sync"` creates the **Trip** (if not yet created) and routes to `/connect`; clicking `"Start packing (N)"` creates the **Trip** (if not yet created) and routes to `/plan` (where the host can inspect/edit items or tap Start Packing) or directly starts packing when the plan is already live.
- **Bilingual i18n dictionary:** Provide complete `en` and `id` strings for every Step 4 heading, badge, Cold-Start copy, snack label, fallback, and CTA while displaying server-returned weather conditions and **Flashback** stories verbatim without client-side translation.

## Testing Decisions

- **Highest seam — Setup completeness & payload mapper unit tests:** Unit-test `isSetupComplete`, canonical snack ordering, **Flashback** threshold gating (`0.72` matched vs `0.49` cold-start), and `pb.setup` → `POST /api/trips` payload construction in the existing Node test suite.
- **Highest seam — End-to-end Step 4 browser verification (`360×740`):** Verify external behavior against the running mock/live API:
  - Incomplete draft → 0 network requests, CTA hidden, recovery link routes to `/setup/1`.
  - Complete draft with matched destination (`Lembang`) → exactly 2 parallel requests (`GET /api/weather`, `GET /api/flashback`), 0 `POST`, Weather card + **Flashback** card (`>= 72%` + improvements) + 2×2 snacks + Family sync code card all visible.
  - Complete draft with unmatched destination (`Surabaya`) → honest Cold-Start badge with zero percentage and zero past-trip story.
  - Rapid double-click on primary CTA → exactly 1 `POST /api/trips`, 3-key session saved, setup draft cleared, navigation succeeds.
  - Reload with stale `404` session → session cleared cleanly without crash.
  - Weather/Flashback failure → fallback card with retry; **Trip** creation still succeeds.
  - Offline emulation → CTA disabled with offline notice; snack toggles persist locally; `"Prev"` returns to `/setup/3` with draft intact.

## Out of Scope

- Changing backend `/api/flashback`, `/api/weather`, or `/api/trips` response schemas.
- Redesigning `/connect` or `/plan` internals beyond clean entry navigation from `/setup/4`.
- Color palette, typography, or custom illustration rewrites.

## Further Notes

- Respects `docs/prompts/pages/06-setup-4.md` behavioral contracts, `GLOSSARY.md` canonical terms, **ADR-0001** (reuse `adopt/*` emoji/skeleton/audio/toast primitives as needed), and **ADR-0004** (single client API boundary, thin route file).
- Physical speaker TTS quality on real iOS/Android hardware for the **Flashback** story playback remains a manual verification item (`MANUAL-TEST-REQUIRED`) after automated playback trigger verification passes.
