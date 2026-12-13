# SPEC-04 — Core Trip Focus Card, Arrival Offloading & Micro-States (`/trip`)

Covers Penpot **Artboard**s `07` (Core **Focus Card** Pre-Checkout), `08` (Arrival Offloading), `13` (Tactile Press & Card Swipe), `14` (Voice Walkie-Talkie Pulse), `15` (Offline Mode & Cold-Start), and `16` (**Phase** Complete / **Transition Card**).

## Problem Statement

`/trip` is the core one-card-at-a-time execution **Screen**, and currently several critical pieces of layout and operational information from **Artboard**s `07`, `08`, `13`, `14`, `15`, and `16` are either hidden behind flip/aria attributes or missing altogether:

1. **Pre-Checkout Focus Card (Artboard 07):** The HUD hides the `"Live sync"` confirmation when SSE is healthy, `Settings` / `HOLD TO TALK` / `SCAN` lack visible text labels, the active **Focus Card** hides the storage **Zone** on its flipped back face and omits the origin badge (`"Added via voice"`), confirmation prompt (`"Already packed in the bag?"`), and visible next-card stack hint.
2. **Arrival Offloading (Artboard 08):** When arriving at the destination, the **Screen** omits the arrival context banner (`"Arrived at {destination} (<=300m) • Low-Energy Mode"`), omits the `"• Car"` HUD cue, silently drops `STAY_IN_VEHICLE` items instead of reassuring the driver (`"3 items stay safely in car (...)"`), hides `CABIN • FIRST` on the back face, and keeps the camera button unlabeled instead of showing `"TRUNK"`.
3. **Swipe & Sync Micro-State (Artboard 13):** Swiping or tapping `DONE` immediately swaps a single mounted card with no visible exiting-card `"PACKED!"` stamp, no emerging next card underneath, no HUD `(+1)` progress delta, and no SSE sync confirmation toast (e.g., `"Packed! Synced to family (180ms)"`).
4. **Voice Walkie-Talkie Overlay (Artboard 14):** While listening, there is no elapsed timer (`"LISTENING • 2.4s"`), no `"Gemini Native"` indicator, and no live multi-tool summary card above the waveform showing `"Handling N updates"` and a 2×2 tool status grid (`Location saved`, `Item added`, `Stop logged`, `TTS Reply Ready`).
5. **Offline Mode & Cold-Start (Artboard 15):** Going offline neither displays a Cold-Start notice for a first-time destination nor annotates the **Focus Card** (`"Saved on device"`, `"Tap DONE works offline"`, `"Voice & Vision paused until online"`), nor disables/relabels the online-only Row 2 actions (`VOICE OFFLINE` | `OFFLINE`), nor surfaces the queued count directly in the HUD Row 1 right pill.
6. **Phase Complete Transition Card (Artboard 16):** The **Transition Card** shows static generic copy (`"All essentials checked!"`) without the `"Phase complete"` pill, dynamic completed count (`"All {N} Items Offloaded!"`), phase-specific car-trunk prompt, or `"Cabin Clean Check"` callout, and places the phase-advance CTA above the camera check CTA while leaving the disabled **Thumb Deck** visible below.

## Solution

Deliver full layout and information parity across `/trip`'s active **Phase**s and micro-states while preserving 3D card flip inspection, role switcher **Overlay**, voice fallback panel, TTS replay, and offline local action queueing:

- **HUD parity:** Group Row 1 cleanly (`PhaseTimer` | `RoleBento` | `Demo` in standard **Phase**s; `Offloading • N left` | `Dad X/Y • Car` in `ARRIVAL_OFFLOADING`; `Phase` | `{N} Actions Queued` when offline with queued actions) and Row 2 (`Live sync` pill left | visible `"Settings"` button right, or the Arrival Context Banner during `ARRIVAL_OFFLOADING`). Scope member progress accurately and flash `(+1)` briefly on pack completion.
- **Focus Card parity:** Show a peek of the next card behind the active card, expose visible front-face metadata (origin badge when added via voice, `PERISHABLE` + `CABIN • FIRST` / storage **Zone** + `Priority CRITICAL`, prompt `"Already packed in the bag?"` in check-out/packing, `"Saved spot: ..."` / `"Last seen: ..."` memory hint, and stay-in-car count + item names box in `ARRIVAL_OFFLOADING`). Keep tap-to-flip back face intact for full owner/policy details.
- **Thumb Deck parity:** Keep Row 1 (`LATER` | `DONE`) tactile and active offline; make Row 2 display clear visible labels (`HOLD TO TALK` wide left | `SCAN` right, dynamically relabeled `TRUNK` in `ARRIVAL_OFFLOADING`, and `VOICE OFFLINE` | `OFFLINE` with disabled state when offline and no local voice/vision fallback is active).
- **Swipe & SSE sync feedback:** Animate the exiting card with a `"PACKED!"` badge while the stacked next card scales up (`0.98 → 1.0`), and display a brief SSE sync confirmation toast below the HUD with round-trip latency when an action syncs across devices.
- **Voice Walkie-Talkie Overlay:** Display `"LISTENING • {sec}s"` + `"Gemini Native"` top bar, position the multi-tool live/result card above the waveform and pulsing mic (with `"Handling {N} updates"` pill, quoted transcript, and 2×2 action status grid including `"TTS Reply Ready"`), and include reduced-motion-safe release copy while keeping level meter, dB readout, Whisper status, TTS replay, and text fallback accessible.
- **Offline & Cold-Start state:** Surface an honest Cold-Start card (`"First time here — No past match yet — AI will learn from today's trip."`) when a **Trip** has no matched **Flashback**, annotate the **Focus Card** when offline (`"Saved on device"`, `"Tap DONE works offline"`, `"Voice & Vision paused until online"`), and reflect queued actions in the HUD.
- **Transition Card parity:** Hide the disabled **Thumb Deck** when **Phase** is complete, show completed fraction (`6/6`) and role (`Dad • Adult`) in the HUD, render `"Phase complete"` pill, dynamic phase-specific headline (`"All {N} Items Offloaded!"`), phase-specific subtitle, `"Cabin Clean Check"` callout during `ARRIVAL_OFFLOADING`, and order `"Check Car Trunk with Camera"` above `"Enter Hotel Stay Mode →"`.

## User Stories

1. As an adult **Member** in `PRE_CHECKOUT` on `/trip`, I want HUD Row 1 to display phase countdown (`Check-Out • {time}`), my progress (`Dad 3/5`), and `Demo`, and Row 2 to show `"Live sync"` on the left and a visibly labeled `"Settings"` button on the right, so that I always know sync health and where settings live.
2. As an adult **Member** viewing a **Focus Card** in `PRE_CHECKOUT`, I want to see the origin pill (`"Added via voice"` when created by voice), item graphic, item title, storage **Zone** and priority (`"Room Desk • Priority CRITICAL"`), confirmation prompt (`"Already packed in the bag?"`), and `"Last seen: ..."` memory hint all on the front face without needing to flip the card, so that I can decide in one glance.
3. As a **Member** working through a stack of items, I want to see a subtle stacked preview of the next card behind the active **Focus Card**, so that the one-card-at-a-time deck feels tangible and shows progress.
4. As a **Member** using one hand at the bottom **Thumb Deck**, I want Row 2 buttons to have clear visible labels (`"HOLD TO TALK"` on the wider left button and `"SCAN"` on the right button), so that first-time users never have to guess what icons do.
5. As a driver entering `ARRIVAL_OFFLOADING`, I want HUD Row 1 to show `"Offloading • {N} left"` and `"{Name} {done}/{total} • Car"` and Row 2 to display the arrival context banner (`"Arrived at {destination} (<=300m) • Low-Energy Mode"`), so that the **Screen** reflects my arrival state.
6. As a driver offloading perishable items, I want the **Focus Card** to show `"PERISHABLE"` and `"CABIN • FIRST"` pills at the top, a boxed `"Saved spot: ..."` memory cue, and a summary box listing how many items stay safely in the car with example item names (`"3 items stay safely in car (jack, spare umbrella)"`), so that I never waste energy carrying trunk tools into the hotel.
7. As a driver in `ARRIVAL_OFFLOADING`, I want the camera button in the **Thumb Deck** to be labeled `"TRUNK"`, so that I know tapping it launches a car trunk & back-seat **Vision Sweep**.
8. As a **Member** tapping `DONE` or swiping a **Focus Card** right, I want to see the card exit with a `"PACKED!"` stamp while the next card scales up underneath, a brief `(+1)` delta in my HUD progress pill, and a confirmation toast below the HUD (`"Packed! Synced to family ({ms}ms)"`) when synced, so that cross-device sync feels instantaneous.
9. As a **Member** holding `"HOLD TO TALK"`, I want the Voice **Overlay** to show `"LISTENING • {sec}s"` and `"Gemini Native"` at the top, followed by the transcript & multi-tool status card (`"Handling {N} updates"`, 2×2 status pills for Location saved / Item added / Stop logged / TTS Reply Ready), then the animated waveform, pulsing mic button, and `"Release to send • Linear pulse (reduced-motion safe)"` instruction, so that multi-tool voice execution is transparent from start to finish.
10. As a **Member** whose voice request fails or who prefers typing, I want the text fallback panel, quick prompt chips, and TTS replay/stop controls to remain reachable inside the Voice **Overlay**.
11. As a **Member** whose phone loses internet signal mid-**Trip**, I want the HUD to show `"{N} Actions Queued"`, an Offline banner (`"Offline Mode — Saved locally, auto-syncs online"`), a Cold-Start note when no past **Flashback** exists (`"First time here — No past match yet — AI will learn from today's trip."`), and offline cues inside the **Focus Card** (`"Saved on device"`, `"Tap DONE works offline"`, `"Voice & Vision paused until online"`), so that I know `LATER` and `DONE` keep working safely.
12. As a **Member** offline without local voice/vision fallbacks enabled, I want the bottom Row 2 buttons disabled and visibly labeled `"VOICE OFFLINE"` and `"OFFLINE"`, while `LATER` and `DONE` remain fully active.
13. As a **Member** who finishes the last item of a **Phase**, I want the HUD to show completed count (`Offloading • 6/6`) and role (`Dad • Adult`), the **Thumb Deck** to step aside, and the centered **Transition Card** to show `"Phase complete"`, `"All {N} Items Offloaded!"`, the 5-second camera check offer, a `"Cabin Clean Check: Snack wrappers & bottles out?"` callout box (in `ARRIVAL_OFFLOADING`), `"Check Car Trunk with Camera"` first, and `"Enter Hotel Stay Mode →"` second, so that transitioning **Phase**s takes one clear tap.
14. As a **Member** with `prefers-reduced-motion: reduce` enabled, I want swipe transitions, pulse rings, and waveforms to respect reduced motion while keeping all status text and sync feedback intact.

## Implementation Decisions

- **Pure trip queue & progress derivation module:** Extend the pure queue/state helper module (keeping it UI-free) with deterministic selectors for:
  - Per-member / active-phase progress (`done`, `total`, `left`) distinct from whole-trip totals.
  - `stayInCarSummary(items)`: count and sample display names of `STAY_IN_VEHICLE` items for `ARRIVAL_OFFLOADING`.
  - Phase-specific **Transition Card** copy keys (dynamic count, headline, subtitle, optional cabin-clean callout, camera CTA label, next-phase CTA label).
  - Queue preview (`activeItem`, `nextItem`) so the deck always knows both `queue[0]` and `queue[1]`.
- **Item source metadata:** Support an optional `source` / `addedVia` attribute on **Trip** items (e.g., `"voice"`, `"vision"`, `"flashback"`, populated when items are created via voice or vision actions and safely optional for older/seeded items) so the **Focus Card** renders `"Added via voice"` only when truthful.
- **Trip HUD module:** Reorganize the two-row HUD layout:
  - Row 1 adapts by state: standard 3-pill row (`PhaseTimer` | `RoleBento` with brief `(+1)` delta | `Demo`); `ARRIVAL_OFFLOADING` 2-pill row (`Offloading • {n} left` | `{name} {done}/{total} • Car`); `Phase Complete` (`{Phase} • {total}/{total}` | `{name} • {role}`); Offline with queue (`{Phase}` | `{n} Actions Queued`).
  - Row 2 displays `"Live sync"` pill (or disconnected warning) + visibly labeled `"Settings"` button in standard states, and swaps to the Arrival Context Banner (`"Arrived at {destination} (<=300m) • Low-Energy Mode"`) in `ARRIVAL_OFFLOADING` (keeping `Demo` and `Settings` reachable via compact triggers or header actions so jury navigation is never blocked).
- **Focus Card deck & animation module:** Pass both `activeItem` and `nextItem` into the deck. Render `nextItem` scaled slightly behind `activeItem`; when `DONE` or right-swipe commits, animate the exiting card out (`150ms`) with a `"PACKED!"` pill while promoting `nextItem` (`0.98 → 1.0`). Respect reduced motion. Place origin/perishable/**Zone** pills at the top of the front face, graphic + title + **Zone**/priority line in the middle, prompt pill + `"Last seen:"` / `"Saved spot:"` + stay-in-car box (in `ARRIVAL_OFFLOADING`) or offline note (when offline) at the bottom, while keeping flip-to-back details intact.
- **SSE sync toast feedback:** Track action dispatch timestamp and display a compact status toast below the HUD (`"Packed! Synced to family ({ms}ms)"`) when the action ACK / SSE broadcast settles, avoiding intrusive duplicates when offline (where the queued counter updates instead).
- **Thumb Deck module:** Pass `phase` and `online` (plus local Whisper/YOLO **Power Feature** availability) into the **Thumb Deck**. Render Row 1 (`LATER` | `DONE`) as equal tactile buttons and Row 2 as asymmetric labeled buttons (`HOLD TO TALK` wide left | `SCAN` / `TRUNK` right). When offline and local cloud-free fallback is off, disable Row 2 and relabel to `VOICE OFFLINE` | `OFFLINE`; when local Whisper/YOLO is active, indicate local-ready clearly rather than breaking **ADR-0002**.
- **Voice Walkie-Talkie Overlay module:** Reorder the **Overlay** vertical flow to match **Artboard** `14`:
  1. Top status bar: live elapsed timer (`LISTENING • 0.0s`) + `"Gemini Native"` badge + close button.
  2. Multi-tool live/result card: shows live listening state / transcript while recording, and once returned shows `"Handling {N} updates"` pill, quoted transcript, 2×2 grid of executed tool statuses (`Location saved`, `Item added`, `Stop logged`, `TTS Reply Ready`), and inline TTS replay controls.
  3. Animated multi-bar waveform (with optional compact audio meter/dB readout).
  4. Centered circular pulsing mic button + `"Release to send • Linear pulse (reduced-motion safe)"` instruction + toggleable text fallback panel.
- **Cold-Start & Offline card module:** Derive Cold-Start status cleanly from the **Trip** metadata (no matched **Flashback** on a newly created **Trip**) so the `"First time here"` card displays honestly when appropriate without fabricating data.
- **Transition Card module:** Render the full-height **Transition Card** (suppressing the disabled **Thumb Deck** beneath it) with `"Phase complete"` pill, dynamic count headline, phase-specific camera offer, `"Cabin Clean Check"` callout box in `ARRIVAL_OFFLOADING`, camera sweep CTA ordered first, and one-tap phase advance CTA ordered second.

## Testing Decisions

- **Highest seam — Trip queue, stay-in-car & progress pure unit tests:** Extend the existing trip queue test suite to verify `stayInCarSummary`, per-member/phase progress calculation, `nextItem` peeking, phase-specific **Transition Card** metadata, and offline **Thumb Deck** label derivation.
- **Highest seam — Live browser verification across all 6 Artboard states (`360×740`):**
  - **Pre-Checkout (07):** Verify HUD `Live sync`, visible `Settings`, `HOLD TO TALK`, `SCAN`, front-face **Zone** + priority + prompt + `Last seen:`, and visible next-card stack hint.
  - **Arrival Offloading (08):** Trigger Arrival Offloading via Demo Drawer; verify Arrival Context Banner, `• Car` pill, `PERISHABLE` + `CABIN • FIRST` pills, `"Saved spot:"`, stay-in-car count & item names, and `"TRUNK"` button label.
  - **Swipe & Sync (13):** Tap `DONE` and swipe right; verify `"PACKED!"` exit state, HUD `(+1)` delta, next card promotion, and SSE sync confirmation toast across two browser contexts.
  - **Voice PTT (14):** Open Voice **Overlay**; verify elapsed `LISTENING • {s}s` timer, `"Gemini Native"`, multi-tool card positioned above waveform & mic, 2×2 tool status pills + `"TTS Reply Ready"` on response, and text fallback still working.
  - **Offline & Cold-Start (15):** Emulate `Offline` after production build & SW activation; verify queued count in HUD, Offline banner, Cold-Start card (when unmatched), offline **Focus Card** badges, active `LATER`/`DONE`, and disabled `VOICE OFFLINE` / `OFFLINE` state when heavy local fallbacks are off.
  - **Phase Complete (16):** Finish all items in `ARRIVAL_OFFLOADING`; verify `"Phase complete"` pill, `"All {N} Items Offloaded!"`, `"Cabin Clean Check"` callout, camera CTA above Hotel Stay CTA, and hidden **Thumb Deck**.
  - Confirm `scrollWidth <= 360` and `npm run check` + `npm run build:clean` exit `0`.

## Out of Scope

- Changing backend SSE wire protocol or voice tool-calling schema.
- Removing the 3D flip-card back face, role switcher **Overlay**, or text voice fallback panel.
- Color palette, typography, or custom icon illustration changes.

## Further Notes

- Keep `TripScreen` orchestration modular (`≤ 180` lines per component) per repository hygiene rules; split HUD, Focus Card, Offline/Cold-Start card, and Voice **Overlay** helpers cleanly.
- Respect **ADR-0002** so on-device Whisper and YOLO **Power Feature**s remain usable when enabled in `/settings`.
