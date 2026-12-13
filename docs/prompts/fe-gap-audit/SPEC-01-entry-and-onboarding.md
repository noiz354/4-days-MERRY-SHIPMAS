# SPEC-01 — Entry & Onboarding Steps 1–3 Layout & Information Parity

Covers Penpot **Artboard**s `01` (`/`), `02` (`/setup/1`), `03` (`/setup/2`), and `04` (`/setup/3`).

## Problem Statement

A family host opening the application for the first time encounters four gaps across the entry and setup **Screen**s compared to the design:

1. On the Entry **Screen** (`/`), the product identity and value proposition are collapsed into the Jury Demo card while the "Start New Trip" and "Join with Code" paths appear as bare buttons without explanatory context, making first-time choice less clear for both families and hackathon judges.
2. Across Onboarding Steps 1–3 (`/setup/1`–`/setup/3`), the top bar omits the `"NEW TRIP"` context label and the `EN | ID` language toggle, forcing **Member**s to navigate back to `/` just to change language mid-setup.
3. On Step 1 and Step 2, key guidance is hidden or misplaced: the voice auto-fill CTA sits below the form instead of inviting voice-first entry at the top, role choices lack `(Driver)` / `(Co-Pilot)` / `/ Guardian` context, and roster cards omit member age, mission-mode badge, and responsibility summary.
4. On Step 3, the 2×2 **Pre-Departure Car Checks** (*Fuel Tank Full*, *e-Toll Balance*, *Tire Pressure*, *STNK & SIM*) are completely missing, Departure and Check-out stack vertically instead of side-by-side, and two transport options (`Kereta`, `Pesawat`) appear untranslated in English.

## Solution

Restore complete layout hierarchy and displayed information across **Artboard**s `01`–`04` while keeping existing interactive enhancements (resume **Overlay**, inline add-member form, interactive map picker, debrief prefill banner, and push-to-talk voice fill) intact:

- Give `/` a dedicated Hero block above three distinct option cards (Jury Demo Spotlight, Plan a Real Family Trip, Have a 6-Digit Family Code?) with complete descriptions and code example.
- Upgrade the shared 4-step wizard header to show the step context label (`"NEW TRIP"` on Steps 1–3), step fraction pill (`1 / 4`, `2 / 4`, `3 / 4`), and `EN | ID` toggle above the progress bar.
- Reposition the voice auto-fill action above the Step 1 form card, expose visible field/role labels with family-memory and driver/co-pilot hints, and surface member responsibility/age/mission-mode information in Step 2.
- Group Step 3 into Route & Schedule (2-column Departure | Check-out) and Transport & Pre-Departure Car Checks (localized transport options + 2×2 toggleable car check grid persisted in the setup draft), with descriptive step-specific Next button labels (`Next: Roster`, `Next: Route & Car`, `Build Plan`).

## User Stories

1. As a hackathon judge landing on `/`, I want to see the product brand `"PACKING BARENG"`, a clear hero title `"Family Travel Co-Pilot"` with its voice-and-vision value proposition, and a Jury Demo card explaining that it loads a realistic family **Trip**, past mountain memory, 6 instant simulators, and Arize Phoenix traces, so that I immediately understand what clicking demo triggers.
2. As a family host landing on `/`, I want the "Plan a Real Family Trip" option presented in its own card explaining the 4-step setup or 1-voice-sentence flow with live weather and cabin/trunk split, so that I know what to expect before starting.
3. As a joining **Member** landing on `/`, I want the "Have a 6-Digit Family Code?" option presented in its own card explaining 1-tap join without passwords and showing an example code (`e.g. 482-910`), so that I immediately recognize where to enter my code.
4. As a bilingual **Member** inside any onboarding step (`/setup/1`–`/setup/3`), I want an `EN | ID` language switcher and `"NEW TRIP"` header label in the top bar alongside the step counter (`1 / 4`, `2 / 4`, `3 / 4`), so that I can switch languages without losing my place.
5. As a host on Step 1 (`/setup/1`), I want to read the heading `"Who are you?"` and subtitle explaining local save and family-profile sync, so that I trust my data is retained for future **Trip**s.
6. As a busy parent on Step 1, I want the `"Speak to Auto-Fill All 4 Steps"` voice action placed prominently above the identity form, so that I can fill all four steps hands-free before typing anything.
7. As a host on Step 1, I want the Family Name field labeled `"FAMILY NAME (FOR MEMORY)"`, the role section labeled `"YOUR STATUS IN FAMILY"`, and the three role options clarified as `"Dad (Driver)"`, `"Mom (Co-Pilot)"` side-by-side above full-width `"Other Adult / Guardian"`, so that I understand how my role drives packing assignments.
8. As a host on Step 1, I want the footer buttons labeled `"Back"` and `"Next: Roster"`, so that I know the exact next step before tapping.
9. As a host on Step 2 (`/setup/2`), I want each **Member** card to display their name with optional age (e.g., `7y`, `3y`), combined role/mode metadata (e.g., `Adult • Driver`, `Kid • Mission Mode`, `Toddler • Motion Sickness`), and a responsibility/needs summary (e.g., `Logistics & Car Check`, `Kids, Meds & Docs`, `Own backpack & bottle`, `Needs cabin meds + snack q2h`), so that I can verify how the AI tailors items to each person.
10. As a host on Step 2, I want to optionally enter a numeric age when adding a child or toddler and still toggle special-needs chips inline, so that age-specific mission mode and care notes stay accurate.
11. As a host on Step 2, I want the add button labeled `"+ Add Member or Special Need"` and the next button labeled `"Next: Route & Car"`, so that navigation and affordances match the onboarding flow.
12. As a host on Step 3 (`/setup/3`), I want to see the heading `"Route & Vehicle"` with subtitle `"Used for live Open-Meteo weather & arrival offloading."`, so that I know why route and schedule matter.
13. As a host on Step 3, I want Origin → Destination grouped in one Route & Schedule card with Departure and Check-out placed side-by-side in a 2-column row, so that I can scan my trip dates at a glance on mobile.
14. As a host on Step 3, I want a dedicated `"TRANSPORT & PRE-DEPARTURE CAR CHECKS"` card showing localized transport choices (`Private Car` / car sub-types, `Train`, `Flight`) in both EN and ID, so that Indonesian terms never leak into English mode.
15. As a host driving a private car on Step 3, I want a 2×2 grid of toggleable Pre-Departure Car Checks (`Fuel Tank Full`, `e-Toll Balance`, `Tire Pressure`, `STNK & SIM`) saved to my setup draft, so that vehicle readiness items are tracked and carried into my **Trip** plan.
16. As a host selecting Train or Flight on Step 3, I want the car-specific checks to reflect non-car travel cleanly (either hidden or clearly optional/unselected), so that irrelevant vehicle checks do not clutter train or flight trips.
17. As a host on Step 3, I want the primary footer CTA labeled `"Build Plan"` while retaining the `"Pick route & stops on map"` launcher and any returned **Stop** summary, so that I can either pick stops on the map or proceed directly to Step 4.

## Implementation Decisions

- **Entry Screen module:** Split the Entry **Screen** composition into a compact Hero section (brand header `"PACKING BARENG"` + `EN | ID` toggle, logo emblem, `"Family Travel Co-Pilot"` display title, and subtitle) followed by three distinct option cards: Jury Demo Spotlight (retaining the `"Jury demo"` badge, richer copy, and CTA with `(EN)` language cue when in English), Start New Trip card (heading, 4-step/voice/weather/cabin-trunk summary, CTA), and Join Family card (heading, 1-tap zero-password summary, CTA with example code). Keep the conditional status strip, offline footnote, and resume **Overlay** working cleanly without obstructing the three cards.
- **Shared Onboarding Shell module:** Extend the 4-step wizard shell so its header renders two rows: Row 1 with context label (`"NEW TRIP"` for Steps 1–3, `"PLAN READY"` for Step 4), step fraction pill (`N / 4`), and the existing `EN | ID` language toggle; Row 2 with the 4-segment progress bar. Allow each step to pass custom `prevLabel` and `nextLabel` strings (`Back` / `Next: Roster`, `Prev` / `Next: Route & Car`, `Prev` / `Build Plan`) with asymmetric proportions (compact Back/Prev on left, wider primary Next CTA on right) while preserving `≥ 44px` touch targets.
- **Step 1 Identity module:** Move the voice auto-fill control above the form card with copy stating it auto-fills all 4 steps, while keeping its live waveform, timer, and push-to-talk / tap behavior. Wrap Family Name, Your Name, and Role selection inside a single form card; expose visible labels (`FAMILY NAME (FOR MEMORY)`, `YOUR NAME`, `YOUR STATUS IN FAMILY`); lay out the role choices as a 2-column top row (`Dad (Driver)`, `Mom (Co-Pilot)`) plus a full-width bottom button (`Other Adult / Guardian`).
- **Step 2 Roster module:** Extend the setup draft **Member** shape with an optional numeric `ageYears` field and derive deterministic display metadata (role/mode line and responsibility/care summary) via a pure helper in the setup draft module so both the host card and added **Member** cards display consistent three-line summaries (name + age, role • mode/need, responsibility/care hint) alongside existing inline special-needs toggles and remove actions. Keep the inline add-member form, 8-member cap, and Step 2 voice fill button.
- **Step 3 Route, Schedule & Car module:** Extend the setup draft model with a `carChecks` array (canonical keys: `fuel`, `etoll`, `tire`, `stnk_sim`, persisted to local storage and serialized safely when creating a **Trip**). Group Step 3 into two cards:
  1. Route & Schedule card: Origin → Destination inputs (preserving clear buttons and the `/map` picker link + returned **Stop** chips/distance), a 2-column side-by-side Departure | Check-out row (responsive fallback if needed, staying 2 columns at `360px`), and live duration pill.
  2. Transport & Pre-Departure Car Checks card: localized transport options (translating train/flight cleanly in EN and ID while remaining backward-compatible with stored draft values) and the 2×2 toggleable car check buttons when a car transport mode is active.
- **Bilingual i18n dictionary:** Add/update both `en` and `id` copy for all Entry and Step 1–3 headings, subtitles, card descriptions, role clarifications, car check labels, transport options, and step-specific footer CTAs.

## Testing Decisions

- **Highest seam — Setup draft & member-metadata pure domain module:** Unit-test the pure setup draft state helpers (serialization/deserialization of `carChecks`, optional `ageYears`, canonical transport normalization across EN/ID, and derived member responsibility/mode summary strings for Adult Driver, Adult Co-Pilot, Kid Mission Mode, and Toddler with special needs). Follow the existing Node built-in test runner prior art used for setup draft validation tests.
- **Highest seam — Live mobile browser verification (`360×740`):** Verify external rendered behavior across `/`, `/setup/1`, `/setup/2`, and `/setup/3` in both `EN` and `ID`:
  - `/` displays the standalone Hero + all 3 distinct option cards with required descriptions and actions; switching `EN | ID` updates all copy cleanly.
  - `/setup/1` shows `"NEW TRIP"`, `1 / 4`, `EN | ID`, voice button above form card, 2+1 role buttons with Driver/Co-Pilot/Guardian labels, and `"Back"` / `"Next: Roster"`.
  - `/setup/2` displays enriched host and added-member cards (age, role/mode, responsibility summary), special-needs chips, `"+ Add Member or Special Need"`, and `"Next: Route & Car"`.
  - `/setup/3` displays 2-column Departure | Check-out, localized transport options (zero Indonesian strings in EN mode), interactive 2×2 car checks persisted across reload, and `"Build Plan"`.
  - Confirm `scrollWidth <= 360`, touch targets `≥ 44px`, and `npm run check` + `npm run build:clean` pass.

## Out of Scope

- Visual color palette, font family, or icon stroke/shape changes.
- Replacing or implementing `/setup/4` (covered in `SPEC-02-setup-step4-plan-ready.md`).
- Changing the `/map` picker **Screen** or `/join` **Screen** (covered in `SPEC-03-join-and-hardware-sync.md`).
- Modifying backend voice transcription or AI extraction prompts.

## Further Notes

- Respect **ADR-0003** (implementing agent chooses clean primitive composition) and **ADR-0004** (no cross-layer imports from `lib/` into `components/` or `app/`, keep route files thin).
- Preserve backward compatibility with existing `pb.setup` drafts stored in `localStorage` that lack `carChecks` or `ageYears` (default gracefully to empty/undefined).
