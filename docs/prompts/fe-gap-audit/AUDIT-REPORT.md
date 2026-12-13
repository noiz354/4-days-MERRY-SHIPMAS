# Penpot vs. Implemented Frontend — Layout & Information Gap Audit

**Baseline source:** Penpot file `Packing Bareng — UI/UX & Micro-Interactions` (**Artboard**s `01`–`18`) inspected via Penpot MCP against the Next.js codebase on 2026-12-13.
**Audit lens:** Strictly **displayed layout structure** and **displayed information** (sections, ordering, labels, metrics, statuses, actions, overlays). Visual styling (color tokens, typography, exact shapes/charts) is excluded except where omitting visible text hides information.

---

## Executive Summary — Highest-Impact Gaps

1. **Artboard 05 (`/setup/4`) is an unbuilt placeholder stub:** `app/setup/4/page.tsx` renders only `"Snacks & weather"` + `"Step 4 is built by brief 06."`. Completing `/setup/3` dead-ends here. Live Weather preview, **Flashback** (`91% Match` + auto-improvements), Cabin Snacks & Perishables, Family Sync Code, and **Trip** creation CTA are missing from `/setup/4` (and Weather + **Flashback** cards do not exist on any frontend **Screen**).
2. **Artboard 04 (`/setup/3`) lacks the 2×2 Pre-Departure Car Checks:** *Fuel Tank Full*, *e-Toll Balance*, *Tire Pressure*, and *STNK & SIM* are completely absent.
3. **Artboard 06 (`/join`) lacks Optional Hardware Escalation:** *Xiaomi Mi Band Buzz*, *Telegram Family Bot* (`/start <code>`), and the fallback ADHD Alarm callout are absent on `/join` (living only on host `/connect` and `/settings`).
4. **Artboard 08 (`/trip` Arrival Offloading) lacks arrival & stay-in-car context:** Missing `"Arrived at Hotel (<=300m) • Low-Energy Mode"` banner, `"• Car"` HUD context, stay-in-car summary (`"3 items stay safely in car (...)"`), front-face **Zone** pill (`CABIN • FIRST`), and `"TRUNK"` camera label.
5. **Artboard 10 (`/family`) lacks pending-item detail & Debrief CTA:** Missing per-member pending item names/locations, Kids `"All Stars Complete!"` + packed-items summary, top-right `%` pill, and the bottom **"Complete Trip → Garmin Debrief"** CTA.
6. **Artboard 12 (`/debrief`) lacks Weather tile, stop details, catch reasons, & map route pill:** 4th metric tile shows *Readiness* instead of *Weather (`22°C / Rainy Peak`)*; *Stops* tile omits stop name/duration; *Saved by Co-Pilot* omits count pill and how each item was caught; route label (`"Jakarta → Bandung"`) on map is `sr-only`.
7. **Artboard 15 (Offline Mode & Cold-Start) lacks Cold-Start card & offline **Thumb Deck** states:** No `"First time here"` Cold-Start card, no offline badges inside the **Focus Card**, and Voice/Camera buttons stay enabled without `OFFLINE` labels.

---

## Row 1 — Entry, Onboarding Wizard & Join (Artboards 01–06)

### Artboard 01 — Entry Screen (`/`)
- **Implemented in:** `app/page.tsx`, `components/entry/EntryScreen.tsx`, `EntryHeroCard.tsx`, `EntryStatusStrip.tsx`, `ResumeOverlay.tsx`, `LanguageToggle.tsx`, `lib/i18n.ts`.
- **Matches:** Top bar with brand text + `EN | ID` toggle; three entry paths in order (Jury Demo → Start New Trip → Join with Code); Jury Demo `"Jury demo"` pill + CTA.
- **Missing:**
  - Standalone Hero block above Card 1 (`"Family Travel Co-Pilot"` + `"Autonomous voice & vision agent for ADHD-friendly roadtrips & check-outs."`).
  - Card framing, headings, and descriptions for Option 2 (`"Plan a Real Family Trip"` / `"4-step setup or 1 voice sentence. Live weather + cabin/trunk split."`) and Option 3 (`"Have a 6-Digit Family Code?"` / `"Join Mom, Dad, or Kids in 1 tap. Zero password required."`).
  - Jury Demo specifics (`"Loads a realistic family trip + past mountain memory + 6 instant simulators & Arize Phoenix traces."` and `(EN)` hint) and Join example (`"(e.g. 482-910)"`).
- **Layout / Info Differences:** Penpot = Hero + 3 stacked cards; code = 1 combined hero/demo card + 2 bare buttons + offline footnote. Top-left brand reads `"Family Travel Co-Pilot"` instead of `"PACKING BARENG"`.
- **Extra in Code:** `EntryStatusStrip` (loading/error/stale), `ResumeOverlay` bottom sheet, offline footnote, global `OfflineBanner`, `InstallBanner`, shader background.

### Artboard 02 — Onboarding Step 1: Identity & Family (`/setup/1`)
- **Implemented in:** `app/setup/1/page.tsx`, `components/setup/SetupStep1.tsx`, `StepShell.tsx`, `VoiceSetupButton.tsx`, `RoleSegments.tsx`, `SetupTextField.tsx`.
- **Matches:** `1 / 4` progress header (25%); Family Name input, Your Name input, 3-option role picker, full-width voice auto-fill button, Prev/Next footer.
- **Missing:** Top bar `"NEW TRIP"` label + `EN | ID` toggle; subtitle (`"Saved locally & synced to your family profile for future trips."`); visible `"YOUR STATUS IN FAMILY"` label; role descriptors (`(Driver)`, `(Co-Pilot)`, `/ Guardian`); `(FOR MEMORY)` hint on Family Name; `"All 4 Steps"` scope in voice CTA.
- **Layout / Info Differences:** Voice button sits **below** inputs (Penpot: **above** form card); role picker is 1 row × 3 columns (Penpot: 2 side-by-side + 1 full-width below); footer uses generic `"Prev" / "Next"` equal widths (Penpot: `"Back"` + `"Next: Roster"`).
- **Extra in Code:** Live waveform + elapsed recording timer inside `VoiceSetupButton`, inline per-field validation, toast feedback.

### Artboard 03 — Onboarding Step 2: Family Roster & Needs (`/setup/2`)
- **Implemented in:** `app/setup/2/page.tsx`, `components/setup/SetupStep2.tsx`, `Step2Form.tsx`, `MemberCard.tsx`, `AddMemberForm.tsx`, `SpecialNeedsChips.tsx`.
- **Matches:** `2 / 4` progress (50%); `"Who's coming along?"` heading + subtitle; stacked **Member** cards; full-width add button; Prev/Next footer.
- **Missing:** Top bar `"NEW TRIP"` + `EN | ID` toggle; numeric age (`7y`, `3y`); responsibility/description line per **Member** (`"Logistics & Car Check"`, `"Kids, Meds & Docs"`, `"Own backpack & bottle"`, `"Needs cabin meds + snack q2h"`); `"Mission Mode"` indicator on child cards.
- **Layout / Info Differences:** Special needs render as 4 interactive toggle chips directly inside each non-host card; roster starts with host only; footer uses `"Next"` instead of `"Next: Route & Car"`.
- **Extra in Code:** Inline expandable `AddMemberForm`, per-card remove button, 8-member cap message, `VoiceSetupButton`.

### Artboard 04 — Onboarding Step 3: Route, Schedule & Car (`/setup/3`)
- **Implemented in:** `app/setup/3/page.tsx`, `components/setup/SetupStep3.tsx`, `Step3Form.tsx`, `RouteInputs.tsx`, `SchedulePicker.tsx`, `VehicleSelector.tsx`, `DebriefPrefillBanner.tsx`.
- **Matches:** `3 / 4` progress (75%); Origin & Destination inputs; Departure & Check-out pickers; transport selector; Prev/Next footer.
- **Missing:** Top bar `"NEW TRIP"` + `EN | ID` toggle; subtitle (`"Used for live Open-Meteo weather & arrival offloading."`); **entire 2×2 Pre-Departure Car Checks toggle grid** (*Fuel Tank Full*, *e-Toll Balance*, *Tire Pressure*, *STNK & SIM*).
- **Layout / Info Differences:** Departure & Check-out stack vertically (Penpot: 2 columns side-by-side); transport has 5 options (`MPV`, `SUV`, `Sedan`, `Kereta`, `Pesawat` — last two untranslated in EN) vs Penpot's 3 (`Private Car`, `Train`, `Flight`); footer reads `"Next"` instead of `"Build Plan"`.
- **Extra in Code:** `"Pick route & stops on map"` (`/map`) button + returned **Stop** chips & `distanceKm`, live duration pill, clear buttons, `DebriefPrefillBanner`, `VoiceSetupButton`.

### Artboard 05 — Onboarding Step 4: Plan Ready & Flashback (`/setup/4`)
- **Implemented in:** `app/setup/4/page.tsx` (placeholder stub); related post-setup screens in `components/connect/*` and `components/plan/*`.
- **Matches (partial, relocated):** `4 / 4` progress bar on `/setup/4`; Family Sync Code `482 • 910` + Share/Copy on `/connect`; Start Packing CTA on `/plan`.
- **Missing:** Complete `/setup/4` implementation — Live Weather Banner (*Rain expected + items added to CABIN*), **Flashback** Card (*91% Match + past trip title + 3 auto-improvements*), Cabin Snacks & Perishables 2×2 pills (*UHT Milk • Perishable*, *Cut Fruit • Perishable*, *Kids Biscuits*, *Motion Sickness Meds*), Family Sync Code card on Step 4, and `Prev` / `Start packing (N)` footer.
- **Layout / Info Differences:** Penpot consolidates Step 4 on one **Screen**; code splits post-Step-3 across `/setup/4` (stub), `/connect`, and `/plan`. Backend endpoints (`/api/trips`, `/api/flashback`, `/api/weather`) exist, but client API wiring for `createTrip` and `getFlashback` is missing.

### Artboard 06 — Join Family (1-Step) & Hardware Sync (`/join`)
- **Implemented in:** `app/join/page.tsx`, `components/join/JoinScreen.tsx`, `IdentityPicker.tsx`, `TripFoundStrip.tsx`, `components/ui/input-otp.tsx`.
- **Matches:** Heading + subtitle; 6-digit numeric OTP input; `"Who are you in this family?"` picker; bottom join CTA.
- **Missing:** Top bar `"FAMILY SYNC"` + `EN | ID` toggle; visible `"Family code"` label & `3 • 3` dot separator; role subtitle on identity buttons (`Co-Pilot`, `Kid` — code shows `ageGroup` instead); **entire Optional Hardware Escalation card** (Xiaomi Mi Band toggle, Telegram Family Bot toggle + `/start <code>` instruction, fallback ADHD Alarm + Phone Vibrate callout).
- **Layout / Info Differences:** Identity picker is a 1-column list revealed only after valid 6-digit lookup (Penpot: 2-column grid); CTA reads `"Join Trip"` vs `"Skip Hardware & Enter Trip"`.
- **Extra in Code:** Back arrow to `/`, `TripFoundStrip` (route, **Phase** progress, avatar list), loading/error/offline states, `?join=` autofill.

---

## Row 2 — Core Loop, Vision, Family Bento, Settings & Debrief (Artboards 07–12)

### Artboard 07 — Core Focus Card: Pre-Checkout (`/trip`)
- **Implemented in:** `app/trip/page.tsx`, `components/trip/TripScreen.tsx`, `TripHud.tsx`, `FocusCardDeck.tsx`, `FocusCardFace.tsx`, `ThumbDeck.tsx`, `useTripController.ts`.
- **Matches:** 3-zone vertical stack (HUD → **Focus Card** → 2-row **Thumb Deck**); countdown, member progress, `Demo`, `Settings`; item graphic, title, `Critical` badge, `At: {note}` memory hint; `LATER | DONE` + mic + camera.
- **Missing:** `"Live sync"` status pill when SSE is connected; stacked `NextCardHint` behind active card; top origin pill (`"Added via voice"`); storage **Zone** (`Room Desk`) on front face (hidden on flipped back face); prompt pill (`"Already packed in the bag?"`); visible text labels for `"Settings"`, `"HOLD TO TALK"`, and `"SCAN"` (all icon-only).
- **Layout / Info Differences:** HUD puts 2 pills in Row 1 (`Phase | Role`) and `Demo + Settings` in Row 2 (Penpot: 3 pills in Row 1 + `Live sync | Settings` in Row 2); progress counts all **Trip** items rather than member/phase scope; Row 2 **Thumb Deck** uses centered circular mic + right circular camera instead of 2 labeled buttons.
- **Extra in Code:** 3D flip-card back face (Owner, **Zone**, **Offload Policy**, note), `×{qty}` & policy badges, `RoleSwitcherOverlay`.

### Artboard 08 — Core Focus Card: Arrival Offloading (`/trip`)
- **Implemented in:** `components/trip/TripScreen.tsx`, `TripHud.tsx`, `FocusCardFace.tsx`, `ThumbDeck.tsx`, `lib/trip-queue.ts`.
- **Matches:** Unloading count in HUD (`Unloading • {n} items`); perishable items prioritized first with badge; item graphic, title, and saved spot note; `LATER | DONE`.
- **Missing:** Row 2 Arrival Context Banner (`"Arrived at Hotel (<=300m) • Low-Energy Mode"`); `"• Car"` suffix on member pill; top side-by-side pills (`PERISHABLE | CABIN • FIRST`); **stay-in-car summary box** (`"3 items stay safely in car (jack, spare umbrella)"`); phase-aware `"TRUNK"` label on camera button.
- **Extra in Code:** Local `"Cabin clean check"` **Focus Card** appended at end of unloading queue (in Penpot this sits in Artboard 16).

### Artboard 09 — AI Vision Sweep (+ HITL Guardrail) (`/trip/vision`)
- **Implemented in:** `app/trip/vision/page.tsx`, `components/vision/VisionSweepScreen.tsx`, `VisionHeader.tsx`, `CameraViewport.tsx`, `DetectionBoxes.tsx`, `DetectionList.tsx`, `HitlGuardrailOverlay.tsx`, `VisionResultBar.tsx`, `CaptureControls.tsx`.
- **Matches:** Back button + sweep context title; camera viewfinder with percentage bounding boxes separating high-confidence vs HITL; HITL `Add to Trip List` and `All Clear / Ignore` actions; retake CTA.
- **Missing:** Top-right `"SAMPLE"` pill when inspecting a sample photo; owner name, area, and `!`/`?` prefix inside bbox floating tags; bottom-left clear-zone pill (`"Desk & Floor: Clear"`) inside viewfinder; `"Needs check ({pct}%)"` pill & owner-specific HITL title (`"Looks like Mom's glasses near TV"`).
- **Layout / Info Differences:** Header stacks 3 rows (context toggle, YOLO/WebAR pills, 3-mode switcher) vs Penpot's 1 compact row; lower half renders full detection list + separate modal for HITL + 2-button footer (`Retake Photo | Finish`) vs Penpot's inline HITL card + single retake CTA.
- **Extra in Code:** `Car | Room` toggle, YOLO/WebAR status strip, `Canvas 2D | WebAR 3D | YOLO Live` switcher, pre-capture upload/sample controls, handled progress bar, `"I've Checked"` per detection, gated `"Finish"` CTA.

### Artboard 10 — Family Mission: Bento Overview (`/family`)
- **Implemented in:** `app/family/page.tsx`, `components/family/FamilyOverviewScreen.tsx`, `FamilyHeader.tsx`, `FamilyBentoGrid.tsx`, `FamilyMembersSection.tsx`, `MemberBentoCard.tsx`, `TripStopsCard.tsx`, `lib/family-metrics.ts`.
- **Matches:** Back button + `"Family Mission"` title; overall percentage & packed/total counts; per-member role badge, subtitle, progress bar, fraction; Cabin/Trunk counts and **Stop** entries with duration/status.
- **Missing:** Top-right `%` pill (replaced by `AvatarList`); `"Overall family readiness"` + `"13 of 18 Items Packed"` heading; **per-member pending item names & location notes**; Kids `"All Stars Complete!"` status + packed-items summary; **bottom `"Complete Trip → Garmin Debrief"` CTA**.
- **Layout / Info Differences:** Overall Readiness + 3 Zones (`Cabin`, `Trunk`, `Room/Bag`) sit side-by-side in top 2-column grid, all members stack in 1 column, and **Stop**s render separately at bottom (Penpot: full-width Readiness → full-width Hero Dad → 2-column Mom & Kids → combined Zones & Last Stop card → Debrief CTA).
- **Extra in Code:** `AvatarList`, role-filter `NavTabs`, per-member `"Open {name}'s Focus →"` link, `FamilyEmptyCallout`.

### Artboard 11 — Settings & Hardware Sync (`/settings`)
- **Implemented in:** `app/settings/page.tsx`, `components/settings/SettingsScreen.tsx`, `AlarmHardwarePanel.tsx`, `BluetoothSyncPanel.tsx`, `PowerFeaturesPanel.tsx`, `PlatformPwaPanel.tsx`, `LanguageLeavePanel.tsx`.
- **Matches:** `"Settings & Hardware"` title; 4 of 5 core toggles (Level 3 Alarm, Mi Band, Telegram, TTS); `T-45m / T-15m / T-5m` escalation milestones; EN/ID switcher; test alarm & vibrate controls.
- **Missing:** Top-bar Back button; **Toggle 5 `"Online Weather & Stop Monitor"`** (`"Open-Meteo + Rest Area T-5m"`); connected Telegram group name (`"Connected: Budi Family Group"`); TTS auto-match EN/ID subtitle; `(Lv1) / (Lv2) / (Lv3)` level mapping labels; 2-button bottom row (`Test Alarm | Test Mi Band` — no Mi Band test action).
- **Layout / Info Differences:** 5 grouped panels (escalation milestones are 3 interactive switches + 3 stacked test buttons in Panel 1; compact `EN/ID` radios in Panel 5) vs Penpot's 5 flat toggle cards + combined Language/Escalation card + 2-button footer.
- **Extra in Code:** Mute alarm toggle, Web Bluetooth pairing, Panel 3 **Power Features** (6 toggles + disable-all), Panel 4 **PWA / Push / WakeLock / Network / Offline Queue**, `"Leave current trip"`.

### Artboard 12 — Garmin-Style Trip Debrief (`/debrief`)
- **Implemented in:** `app/debrief/page.tsx`, `components/debrief/DebriefScreen.tsx`, `DebriefRouteMap.tsx`, `DebriefMetricsAndSaved.tsx`, `ReadinessScoreCard.tsx`, `LearningsCard.tsx`, `FullAnalyticsTab.tsx`.
- **Matches:** Leaflet/OSM route map with origin/stop/destination pins + offline SVG fallback; 2×2 metric grid with Distance, Duration, Stops; Saved by Co-Pilot card; Saved learnings card; stacked Share & Apply CTAs.
- **Missing:** Top-bar `"Trip completed"` & `"Score 94/100"` pills (replaced by Back + title + letter Grade); visible `"Jakarta → Bandung"` map overlay pill (`sr-only` only); **4th Metric Tile Weather (`22°C / Rainy Peak`)** (replaced by Readiness); stop subtitle (`"KM 57 (25 min)"`); Saved-by-Co-Pilot count pill + catch-reason descriptions; `"Saved for next trip"` pill & numbered `1. 2. 3.` list on learnings.
- **Layout / Info Differences:** Bottom CTAs are nested inside `LearningsCard` in reverse order (Share above Apply).
- **Extra in Code:** `Summary | Full Analytics` tabs, `ReadinessScoreCard` (sub-scores + phase timeline), manual learning input, and 4 analytics cards (Phase Gantt, Member Metrics Table, 30-day Heatmap, Trip Calendar).

---

## Row 3 — Micro-States & Overlays (Artboards 13–18)

### Artboard 13 — Micro-State: Tactile Press & Card Swipe
- **Implemented in:** `components/trip/FocusCardDeck.tsx`, `ThumbDeck.tsx`, `TripHud.tsx`, `useTripActions.ts`, `useTripSync.ts`.
- **Matches:** Horizontal swipe gesture (right = DONE, left = LATER), optimistic counter increment, tactile button press, incoming card scale-up.
- **Missing:** HUD delta indicator (`(+1)`); **SSE sync confirmation toast** (`"Packed! Synced to Mom's phone (180ms)"`); exiting card swipe-out animation with `"PACKED!"` stamp; simultaneous visible next card scaling up behind the exiting card.

### Artboard 14 — Micro-State: Voice Walkie-Talkie Pulse
- **Implemented in:** `components/trip/VoicePttOverlay.tsx`, `VoicePttButton.tsx`, `VoiceReplyCard.tsx`, `VoiceFallbackPanel.tsx`, `TtsReplyPlayer.tsx`.
- **Matches:** Dimmed backdrop, animated multi-bar waveform, circular mic with dual concentric pulse rings, release instruction, reply card with quoted transcript + action pills + TTS player.
- **Missing:** Recording timer (`"LISTENING • 2.4s"`); `"Gemini Native"` badge; live multi-tool card *while listening* with `"Handling N updates"` pill, tool-name pills + `"TTS Reply Ready"` in 2×2 grid; explicit reduced-motion note in bottom instruction.
- **Layout / Info Differences:** Bottom sheet ordered Header → Waveform/LevelMeter/dB → Mic → Reply Card below mic (Penpot: full overlay ordered HUD → Multi-Tool Card → Waveform → Mic → bottom text).
- **Extra in Code:** `LevelMeter` + `DbReadout`, Whisper status banner, idle example prompts, `TtsReplyPlayer`, `VoiceFallbackPanel` (text + quick chips).

### Artboard 15 — Micro-State: Offline Mode & Cold-Start
- **Implemented in:** `components/OfflineBanner.tsx`, `components/trip/TripScreen.tsx`, `TripHud.tsx`, `FocusCardFace.tsx`, `ThumbDeck.tsx`.
- **Matches:** Persistent top offline banner; queued actions count; `LATER`/`DONE` remain active offline.
- **Missing:** **Cold-Start card** (`"First time here — No past match yet"`); offline **Focus Card** badges (`"Saved on device"`, `"Tap DONE works offline"`, `"Voice & Vision paused until online"`); disabled/relabeled Row 2 buttons (`"VOICE OFFLINE"` | `"OFFLINE"`); queued-count pill directly in HUD Row 1.

### Artboard 16 — Micro-State: Phase Complete (1-Tap Transition)
- **Implemented in:** `components/trip/TransitionCard.tsx`, `components/trip/TripScreen.tsx`.
- **Matches:** Centered **Transition Card** with check icon, heading, subtitle, phase-advance CTA, and camera sweep shortcut.
- **Missing:** `"Phase complete"` pill; dynamic phase-specific count & copy (`"All 6 Items Offloaded!"`, `"Before locking the car, want a 5-second AI Camera check..."`); `"Cabin Clean Check"` callout box inside card; completed fraction (`6/6`) and role (`Dad • Adult`) in HUD.
- **Layout / Info Differences:** Primary phase CTA sits above camera CTA (Penpot: camera check first, then phase advance); disabled **Thumb Deck** remains visible below card.

### Artboard 17 — Overlay: Level 3 ADHD Wake-Up Alarm
- **Implemented in:** `components/trip/Level3AlarmOverlay.tsx`, `AlertEscalationManager.tsx`, `lib/i18n.ts`.
- **Matches:** Non-dismissible fullscreen takeover, mute toggle, Level 3 badge, concentric pulsing rings, item name/owner/last-seen location, giant dismiss CTA.
- **Missing:** Visible `"Pause / Mute"` label (icon-only); large countdown headline (`"5 MINUTES TO CHECK-OUT!"`); boxed item card with `"Critical unpacked"` pill & `"Urgent alert active • Telegram & Mi Band notified"` status line; persistent footer micro-copy below CTA (`"Keeps vibrating until you tap below."`).
- **Layout / Info Differences & Bug:** Mute + badge grouped top-left instead of Mute top-right & badge below rings; default `en` dictionary strings (`alertL3Body`, `alertL3Item`, `alertL3Owner`) contain untranslated Indonesian text.

### Artboard 18 — Overlay: Demo Controls Jury Drawer
- **Implemented in:** `components/trip/DemoControlsOverlay.tsx`, `useDemoShortcuts.ts`.
- **Matches:** Bottom drawer with backdrop, `"Demo Controls"` header, close button, all 6 numbered Golden Moment jump buttons in order, Phoenix traces link.
- **Missing:** `"Demo controls"` pill + separate `"Jump to Any Golden Moment"` heading + `"Live AI agent, family memory & Phoenix traces."` subtitle; visible `"Close"` label (icon-only `X`).
- **Extra in Code:** Drag handle, keyboard shortcuts (`1`–`6`, `Escape`), `"Reset demo"` button.

---

## Extra Screens in Codebase (No Dedicated Penpot Artboard)

1. **`/kid`** (`components/kid/*`): Child-friendly 1-card-at-a-time mission **Screen** backing Artboard 10's Kids card.
2. **`/map`** (`components/map/*`): Interactive Leaflet/OSM route, draggable **Stop** picker, and Open-Meteo weather strip launched from `/setup/3` and `/plan`.
3. **`/plan`** (`components/plan/*`): `DRAFT` **Phase** planner (Core 6 gate, voice/text brain dump, 5 category tabs, Start Packing CTA).
4. **`/connect`** (`components/connect/*`): Host-side family code, live joined roster, and quick hardware onboarding.
5. **`/offline`** (`app/offline/page.tsx`): Static PWA fallback **Screen** for uncached routes while offline.
