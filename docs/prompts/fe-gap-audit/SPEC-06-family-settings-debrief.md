# SPEC-06 — Family Mission, Settings & Hardware, and Trip Debrief (`/family`, `/settings`, `/debrief`)

Covers Penpot **Artboard**s `10` (`/family`), `11` (`/settings`), and `12` (`/debrief`).

## Problem Statement

Across the three overview, configuration, and post-**Trip** **Screen**s, key operational information and layout structures from **Artboard**s `10`–`12` are missing or reorganized in ways that hide crucial context:

1. **Family Mission (`/family`, Artboard 10):** The header omits the overall `%` pill; the readiness summary omits `"Overall family readiness"` and `"X of Y Items Packed"`; member cards never show which specific items are still pending (or their saved location, e.g., `"Pending: Emergency Lamp, Phone Charger (Near TV)"`) nor the Kids `"All Stars Complete!"` packed-items summary; all members stack uniformly in 1 column instead of the Hero Driver + 2-column Bento grid; and the bottom **"Complete Trip → Garmin Debrief"** CTA is completely missing.
2. **Settings & Hardware (`/settings`, Artboard 11):** There is no Back button in the header; the 5th core toggle (**"Online Weather & Stop Monitor"** — `Open-Meteo + Rest Area T-5m`) does not exist; Telegram omits the connected family group name (`"Connected: Budi Family Group"`); TTS omits the auto-match EN/ID detail; escalation timers omit `(Lv1) / (Lv2) / (Lv3)` level mapping; and there is no bottom 2-button action row (`Test Alarm` | `Test Mi Band`, with no dedicated Mi Band test control).
3. **Garmin-Style Trip Debrief (`/debrief`, Artboard 12):** The top bar replaces the `"Trip completed"` and `"Score 94/100"` pills; the route map hides `"Jakarta → Bandung"` as `sr-only` text; the 4th metric tile duplicates *Readiness* instead of displaying **Weather** (`22°C / Rainy Peak`); the *Stops* tile omits stop name & duration (`KM 57 (25 min)`); *Saved by Co-Pilot* omits the count pill (`"2 items saved by Co-Pilot"`) and catch reasons (Vision Sweep / Rest Area alert); *Saved learnings* omits the `"Saved for next trip"` memory pill and `1. 2. 3.` numbering; and the two bottom CTAs appear in reverse order (*Share* above *Apply Learnings*).

## Solution

Restore complete layout hierarchy and displayed information across `/family`, `/settings`, and `/debrief` while preserving all added capabilities (role-filter tabs, `"Open {name}'s Focus →"`, **Power Feature**s & PWA diagnostics panels in `/settings`, and `Summary | Full Analytics` tabs in `/debrief`):

- **Family Mission (`/family`):**
  - Header: Back button | `"Family Mission"` | overall readiness percentage pill (`72%`) (retaining compact family avatars alongside or inside the readiness card).
  - Card 1 (Full-width Overall Readiness): `"Overall family readiness"`, `"{packed} of {total} Items Packed"`, and progress bar.
  - Member Bento layout: Full-width Hero card for the primary Driver/Host (`DAD • DRIVER`, `{packed} / {total} Ready`, responsibility subtitle, `"Pending: ..."` item + location list, progress bar) followed by a 2-column Bento grid for remaining **Member**s (e.g., `MOM • CO-PILOT` with big fraction, subtitle, `"Pending: ..."`; `KIDS • MISSION` with big fraction, `"All Stars Complete!"` when 100%, packed-items summary, full bar). Keep role-filter tabs and adult `"Open {name}'s Focus →"` navigation intact.
  - Combined Zones & Active Rest Stops card (`"ZONES & ACTIVE REST STOPS"`): prominent `CABIN: X/Y Ready` | `TRUNK: X/Y Ready` summary pills (with `Room/Bag` surfaced cleanly when non-empty) + `"Last Stop: {name} ({min}m • {status})"` (expandable or showing full stop list below when multiple **Stop**s exist).
  - Bottom CTA: full-width **"Complete Trip → Garmin Debrief"** button that transitions/navigates to `/debrief` (with safe confirmation if items remain unpacked or direct link if already completed).
- **Settings & Hardware (`/settings`):**
  - Header: Add Back button (`router.back()` with fallback to `/trip` or `/`) beside `"Settings & Hardware"`.
  - Core 5 Hardware & Co-Pilot toggles clearly grouped at the top (so all 5 Penpot toggles are immediately scannable):
    1. `"ADHD Wake-Up Alarm (Lv 3)"` — `"Full-screen + urgent Web Audio pulse"`
    2. `"Xiaomi Mi Band Haptic"` — `"Wrist vibration via Telegram bridge"`
    3. `"Telegram Family Bot"` — `"Connected: {familyName} Group"` (when linked/enabled, or setup hint when off)
    4. `"AI Voice Reply (TTS)"` — `"Auto-matches spoken EN / ID"`
    5. `"Online Weather & Stop Monitor"` — `"Open-Meteo + Rest Area T-5m"` (persisted locally and gating background weather/stop polling)
  - Language & Escalation Timers card: `"LANGUAGE & ESCALATION TIMERS"`, side-by-side full-name language pills (`"English (Active)"` | `"Bahasa Indonesia"`), explicit escalation summary `"Escalation: T-45m (Lv1) • T-15m (Lv2) • T-5m (Lv3)"` alongside the per-level interactive switches.
  - Bottom 2-button quick test row: `"Test Alarm"` (triggers Level 3 alarm, keeping Lv1/Lv2 test triggers available in the alarm section) | `"Test Mi Band"` (triggers wrist-buzz test pattern / Telegram bridge test + haptic vibration feedback).
  - Preserve **Power Feature**s panel (**ADR-0002**), Platform/PWA/Diagnostics panel, Web Bluetooth pairing, and `"Leave current trip"` cleanly below the core toggles.
- **Trip Debrief (`/debrief`):**
  - Header: Back navigation + `"Trip completed"` status pill + `"Score {score}/100"` pill (preserving letter grade badge cleanly).
  - Route Map Card: Visible bottom-left route overlay pill (`"{origin} → {destination}"`) and clear `"© OpenStreetMap"` attribution pill, keeping interactive Leaflet/OSM + offline SVG fallback.
  - 2×2 Metric Grid:
    1. `"{distanceKm} km"` / `"Distance / Jarak"` (localized subtitle)
    2. `"{duration}"` / `"Duration / Durasi"`
    3. `"{stopsCount} Stop(s)"` / primary stop detail (`"KM 57 (25 min)"` or fallback `"No stops"`)
    4. `"{tempC}°C"` / weather condition (`"Rainy Peak"` / live or debrief-stored weather, with graceful `"—"` fallback when unavailable)
  - Items Saved by Co-Pilot card: Pill `"{N} items saved by Co-Pilot"` + bullet list showing each caught item along with its catch reason/location (e.g., `"caught by Vision Sweep"`, `"caught by T-5m Rest Area alert"`, or stored location/phase context).
  - Saved Memory / Next-Trip Auto-Improvements card: Pill `"Saved for next trip"`, heading `"Next-Trip Auto-Improvements"`, and numbered list (`1.`, `2.`, `3.`), keeping the manual learning input intact.
  - Bottom stacked full-width actions outside/below the learnings card in exact priority order: Primary **"Apply Learnings to Next Trip"** first, Secondary **"Share Summary to Telegram Group"** second.
  - Preserve the `Summary | Full Analytics` tabs, `ReadinessScoreCard` breakdown, and all 4 Full Analytics cards without regression.

## User Stories

1. As a parent on `/family`, I want the top bar to show a Back button, `"Family Mission"`, and an overall percentage pill (`72%`), followed by a full-width `"Overall family readiness"` card reading `"13 of 18 Items Packed"` with a progress bar, so that family status is clear in one glance.
2. As a parent on `/family`, I want the Driver's card displayed full-width above a 2-column Bento grid for Co-Pilot and Kids, with each card showing combined role pill (`DAD • DRIVER`, `MOM • CO-PILOT`, `KIDS • MISSION`), fraction, responsibility subtitle, and the names/locations of pending items (`"Pending: Emergency Lamp, Phone Charger (Near TV)"`), so that I know exactly what is holding up departure without opening each person's list.
3. As a parent on `/family`, I want the Kids card to show `"All Stars Complete!"` and a summary of packed items (`"Backpack, Bottle & Plushie packed"`) when all child missions are done, so that kids' progress feels celebrated.
4. As a parent on `/family`, I want a `"ZONES & ACTIVE REST STOPS"` card displaying `"CABIN: X/Y Ready"` and `"TRUNK: X/Y Ready"` side-by-side plus `"Last Stop: {name} ({min}m • {status})"`, so that vehicle zones and rest stops are summarized together.
5. As a host finishing a **Trip** on `/family`, I want a full-width bottom button **"Complete Trip → Garmin Debrief"** so that I can finish the **Trip** and review the debrief in one tap.
6. As a **Member** opening `/settings`, I want a Back button in the top bar so that I can return directly to `/trip` without browser back gestures.
7. As an adult **Member** on `/settings`, I want all 5 core Co-Pilot toggles clearly listed: ADHD Wake-Up Alarm (Lv 3), Xiaomi Mi Band Haptic, Telegram Family Bot (showing `"Connected: {familyName} Group"` when linked), AI Voice Reply (TTS, noting `"Auto-matches spoken EN / ID"`), and **"Online Weather & Stop Monitor"** (`"Open-Meteo + Rest Area T-5m"`), so that every hardware and monitoring bridge is controllable in one place.
8. As a bilingual **Member** on `/settings`, I want a `"LANGUAGE & ESCALATION TIMERS"` card with full-name language pills (`"English (Active)"` | `"Bahasa Indonesia"`) and the explicit escalation schedule `"Escalation: T-45m (Lv1) • T-15m (Lv2) • T-5m (Lv3)"`, plus a 2-button bottom test row (`"Test Alarm"` | `"Test Mi Band"`), while keeping **Power Feature**s, PWA diagnostics, and `"Leave current trip"` accessible.
9. As a parent viewing `/debrief`, I want top-bar pills for `"Trip completed"` and `"Score {score}/100"`, and a visible `"{origin} → {destination}"` overlay pill on the route map, so that the debrief immediately reads like a completed Garmin activity summary.
10. As a parent viewing the 2×2 metric grid on `/debrief`, I want to see Distance, Duration, Stops with the primary stop name and duration (`"KM 57 (25 min)"`), and **Weather** (`"22°C"` / `"Rainy Peak"`), rather than seeing Readiness duplicated as the 4th tile.
11. As a parent reviewing `"2 items saved by Co-Pilot"` on `/debrief`, I want to see the count pill and how/where each item was caught (e.g., Vision Sweep or Rest Area T-5m alert), so that the Co-Pilot's concrete value is unmistakable.
12. As a parent reviewing `"Next-Trip Auto-Improvements"` on `/debrief`, I want a `"Saved for next trip"` pill, a numbered list (`1. 2. 3.`), and stacked bottom CTAs with **"Apply Learnings to Next Trip"** first (primary) and **"Share Summary to Telegram Group"** second (secondary).

## Implementation Decisions

- **Family metrics pure module:** Extend the pure family-metrics helper module to compute per-member `pendingItems` (name + optional location note, capped concisely for card readability), `packedItemNames` (for Kids completion summary), primary Driver/Host selection for the full-width Bento hero vs remaining **Member**s for the 2-column grid, and `lastStopSummary` (`name`, `durationMin`, `status`). Keep all calculations pure and UI-free.
- **Family Mission Screen & Debrief CTA:** Update the header to show the overall `{pct}%` pill (moving or tucking `AvatarList` cleanly so it does not crowd mobile `360px`), render full-width Overall Readiness card → Hero Driver card → 2-column Bento grid for remaining **Member**s → combined `"ZONES & ACTIVE REST STOPS"` card (Cabin + Trunk pills, optional Room/Bag count when non-zero, Last Stop line + expandable/full stop list), and append the full-width **"Complete Trip → Garmin Debrief"** CTA wired to transition/open `/debrief`.
- **Settings Screen & Weather/Stop Monitor preference:**
  - Add a Back button in the `/settings` header navigating back to `/trip` (or `/` if no active **Trip**).
  - Add an `onlineWeatherStopMonitor` boolean preference (default `true`) to the client settings/preferences persistence module, exposed as the 5th core toggle (`"Online Weather & Stop Monitor"` / `"Open-Meteo + Rest Area T-5m"`) and respected by weather/stop polling hooks.
  - Display the active **Trip**'s `familyName` in the Telegram toggle subtitle (`"Connected: {familyName} Group"`) when enabled/connected, update the TTS subtitle to mention `"Auto-matches spoken EN / ID"`, add explicit `(Lv1) / (Lv2) / (Lv3)` labels on the escalation schedule, upgrade the Language switcher to full-name pills (`English (Active)` | `Bahasa Indonesia`), and add the 2-button `"Test Alarm"` | `"Test Mi Band"` action row (where `"Test Mi Band"` triggers a distinct haptic pulse + Mi Band/Telegram test notification feedback without breaking existing Lv1/Lv2 test buttons).
  - Keep **Power Feature**s (**ADR-0002**), PWA/Push/Diagnostics, Web Bluetooth, and `"Leave current trip"` intact below the core toggles.
- **Debrief payload & Screen module:**
  - Extend the debrief data type and backend/mock debrief builder cleanly with optional `weatherSummary` (`{ tempC: number; condition: string }`), `primaryStopSummary` (`{ name: string; durationMin: number }`), and structured `savedItems` (backward-compatible union or optional `reason`/`source` metadata alongside item name so existing string-only mocks still render cleanly while enriched payloads show catch reasons).
  - Update `/debrief` top bar to include `"Trip completed"` and `"Score {score}/100"` pills alongside Back navigation.
  - Render the visible bottom-left `"{origin} → {destination}"` overlay pill on the route map card (both online Leaflet and offline SVG).
  - Replace the 4th tile in the 2×2 grid with Weather (`{tempC}°C` + condition subtitle) and add the primary stop subtitle under Stops, keeping the detailed `ReadinessScoreCard` breakdown right below in the `Summary` tab so zero analytics are lost.
  - Add the `"{N} items saved by Co-Pilot"` pill + catch-reason bullets, `"Saved for next trip"` pill + `"Next-Trip Auto-Improvements"` numbered `<ol>` list, and lift the two full-width CTAs to the bottom in the designed order (**Apply Learnings to Next Trip** primary above **Share Summary to Telegram Group** secondary).

## Testing Decisions

- **Highest seam — Family metrics & debrief formatter unit tests:**
  - Extend the existing family metrics test suite to verify per-member `pendingItems` (with location notes), Kids `"All Stars Complete!"` packed summary, Driver hero vs 2-column Bento split, and `lastStopSummary`.
  - Add unit tests for debrief metric formatting (weather fallback, stop subtitle formatting, backward-compatible `savedItems` string vs structured catch-reason rendering) and `onlineWeatherStopMonitor` settings persistence.
- **Highest seam — Live mobile browser verification (`360×740`):**
  - **`/family`:** Confirm header `%` pill, `"Overall family readiness"` + `"X of Y Items Packed"`, full-width Dad card + 2-column Mom/Kids Bento with visible pending item names & Kids completion summary, `"ZONES & ACTIVE REST STOPS"` with Cabin/Trunk pills + Last Stop, and working **"Complete Trip → Garmin Debrief"** CTA.
  - **`/settings`:** Confirm Back button, all 5 core toggles including `"Online Weather & Stop Monitor"` persisted across reload, Telegram connected group subtitle, TTS EN/ID subtitle, full-name language pills, `(Lv1)/(Lv2)/(Lv3)` escalation text, working `"Test Alarm"` and `"Test Mi Band"` buttons, and **Power Feature**s + PWA diagnostics intact.
  - **`/debrief`:** Confirm `"Trip completed"` + `"Score X/100"` top pills, visible `"Origin → Destination"` pill on map, 2×2 grid with Weather tile #4 and stop detail subtitle on tile #3, `"{N} items saved by Co-Pilot"` with catch descriptions, `"Saved for next trip"` + numbered learnings list, **"Apply Learnings to Next Trip"** positioned above **"Share Summary to Telegram Group"**, and `Full Analytics` tab unaffected.
  - Confirm `scrollWidth <= 360`, touch targets `≥ 44px`, and `npm run check` + `npm run build:clean` exit `0`.

## Out of Scope

- Removing `/family` role-filter tabs, `/settings` **Power Feature**s / PWA panels, or `/debrief` `Full Analytics` tab.
- Redesigning chart types, color tokens, or typography.
- Physical Mi Band Bluetooth/Telegram hardware verification (remains `MANUAL-TEST-REQUIRED` after automated trigger & haptic verification).

## Further Notes

- Respect **ADR-0002** (all 6 **Power Feature** toggles remain default-ON and accessible in `/settings`) and **ADR-0004** (keep Leaflet/chart modules isolated from the main synchronous bundle).
- Maintain parity between live backend debrief responses and `mock/server.mjs` when adding optional `weatherSummary` / `savedItems` catch reasons so both live and mock modes display rich debrief data.
