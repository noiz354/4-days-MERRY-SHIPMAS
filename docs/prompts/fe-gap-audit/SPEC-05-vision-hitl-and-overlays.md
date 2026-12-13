# SPEC-05 — AI Vision Sweep (+ HITL) & Critical Overlays (`/trip/vision`, L3 Alarm, Demo Drawer)

Covers Penpot **Artboard**s `09` (**Vision Sweep** + HITL Guardrail), `17` (**Alert Level** 3 ADHD Wake-Up Alarm **Overlay**), and `18` (Demo Controls Jury Drawer **Overlay**).

## Problem Statement

Three high-visibility jury-demo surfaces have layout and information gaps compared to **Artboard**s `09`, `17`, and `18`:

1. **AI Vision Sweep (Artboard 09):** The header expands into three stacked rows of technical switches (pushing the camera viewfinder down), hides the `"SAMPLE"` indicator even when displaying a sample photo, omits owner name and `!`/`?` urgency markers on bounding-box tags, omits the `"Desk & Floor: Clear"` clear-zone badge inside the viewfinder, and forces low-confidence HITL confirmation into a separate modal with generic `"Is this item yours?"` text instead of an immediate inline HITL card (`"Needs check (68%)"`, `"Looks like Mom's glasses near TV"`, side-by-side `"Add to List"` | `"Safe / Ignore"`).
2. **Level 3 ADHD Wake-Up Alarm Overlay (Artboard 17):** The fullscreen alarm renders the mute button icon-only (without `"Pause / Mute"`), elevates the item name as the main heading while burying the `"5 MINUTES TO CHECK-OUT!"` countdown in a tiny top badge, omits the boxed `"Critical unpacked"` item card and `"Urgent alert active • Telegram & Mi Band notified"` status line, omits the persistent footer micro-copy (`"Keeps vibrating until you tap below."`), and leaks Indonesian text (`"Charger HP milik Ayah..."`) into the English (`en`) dictionary.
3. **Demo Controls Jury Drawer Overlay (Artboard 18):** The drawer collapses its top header into a bare `"Demo Controls"` title with an icon-only `X`, dropping the `"Demo controls"` pill, `"Jump to Any Golden Moment"` heading, `"Live AI agent, family memory & Phoenix traces."` subtitle, and visible `"Close"` label.

## Solution

Tighten layout hierarchy and complete every missing information element across `/trip/vision`, the **Alert Level** 3 **Overlay**, and the Demo Controls **Overlay** while keeping all existing **Power Feature**s (YOLO Live, WebAR 3D, WebGL alarm backdrop, keyboard shortcuts `1`–`6`, Reset Demo) functional:

- **Vision Sweep (`/trip/vision`):** Compact the top header into a single clean primary row (`Back` | status dot + context pill `"Room checkout sweep"` / `"Car trunk sweep"` | `"SAMPLE"` pill when in sample mode, with technical mode/power-feature controls folded into a secondary compact strip or collapsible control). Enrich bounding-box labels (`! Phone Charger • Dad • 94%`, `? Glasses near TV • 68%`), add the bottom-left clear-zone summary pill inside the viewfinder (`"Desk & Floor: Clear"`), and surface the active HITL guardrail card inline in the lower sheet (`"Needs check ({pct}%)"`, owner-aware headline `"Looks like {owner}'s {item} near {area}"`, subtitle, side-by-side `"Add to List"` | `"Safe / Ignore"`, and full-width `"Take another check photo"` CTA).
- **Level 3 Alarm Overlay:** Place visibly labeled `"Pause / Mute"` at top-right; center the concentric alert rings above the `"Level 3 • Wake-up alarm"` pill and large display countdown headline (`"5 MINUTES TO CHECK-OUT!"`); wrap the unpacked item in a dedicated card with `"Critical unpacked"` pill, item title, `"Last seen: ..."` memory line, and `"Urgent alert active • Telegram & Mi Band notified"` status line; place a check icon inside the giant dismiss CTA (`"Got it — check item"` / `"I'M AWAKE — CHECK NOW"`) and keep `"Keeps vibrating until you tap below."` persistently visible beneath it; fix all English i18n strings.
- **Demo Controls Jury Drawer:** Restore the complete header structure (Row 1: `"Demo controls"` pill left + visibly labeled `"Close"` button right; Row 2: `"Jump to Any Golden Moment"` heading + `"Live AI agent, family memory & Phoenix traces."` subtitle), keep all 6 Golden Moment jump buttons in order with `1.`–`6.` numbering, preserve the `"Open Arize Phoenix Traces →"` CTA, keyboard shortcuts, and `"Reset demo"` action.

## User Stories

1. As a **Member** opening `/trip/vision` during checkout or via the Demo Drawer sample flow, I want a compact top header showing `Back`, a status pill (`"Room checkout sweep"` or `"Car trunk sweep"`), and a `"SAMPLE"` pill whenever a sample photo is active, so that the camera viewfinder gets maximum vertical space.
2. As a **Member** inspecting detected items on the camera viewfinder, I want each bounding-box floating tag to show urgency prefix (`!` for high-confidence, `?` for HITL), item label, owner/location context, and confidence percentage (e.g., `"! Phone Charger • Dad • 94%"`, `"? Glasses near TV • 68%"`), so that I immediately know whose item was spotted.
3. As a **Member** reviewing a room or car scan, I want a clear-zone status pill at the bottom-left of the viewfinder (e.g., `"Desk & Floor: Clear"` with a check icon), so that I know which surfaces are already confirmed empty.
4. As a **Member** when Vision returns a low-confidence detection (50–79% HITL guardrail), I want an inline HITL card in the bottom half displaying `"Needs check ({pct}%)"`, an owner-aware heading (`"Looks like Mom's glasses near TV"`), a clear question (`"Not 100% sure. Add to Mom's checklist or mark safe?"`), side-by-side `"Add to List"` and `"Safe / Ignore"` buttons, and a full-width `"Take another check photo"` CTA below, so that confirming takes a single tap without opening an extra modal.
5. As a **Member** launching `/trip/vision?sample=1` from the Demo Drawer, I want the sample photo and its detections/HITL card to be immediately ready (or one unmistakable tap away with the `"SAMPLE"` pill visible), while still allowing live camera capture, photo upload, `Car | Room` switching, and `Canvas 2D | WebAR 3D | YOLO Live` modes.
6. As a **Member** with ADHD receiving an **Alert Level** 3 Wake-Up Alarm **Overlay**, I want a visibly labeled `"Pause / Mute"` button at top-right, concentric alert rings, `"Level 3 • Wake-up alarm"` pill, and an unmistakable large countdown heading (`"5 MINUTES TO CHECK-OUT!"`), so that the urgency is obvious within half a second.
7. As a **Member** on the **Alert Level** 3 **Overlay**, I want a boxed item card showing `"Critical unpacked"`, the exact item (`"Dad's Phone Charger"`), its memory location (`"Last seen: Near hotel TV"`), and hardware status (`"Urgent alert active • Telegram & Mi Band notified"`), so that I know exactly what to grab and that backup channels fired.
8. As a **Member** dismissing the **Alert Level** 3 **Overlay**, I want the bottom CTA to include a check icon and clear action text (`"Got it — check item"`), with persistent micro-copy underneath (`"Keeps vibrating until you tap below."`), and I want zero Indonesian text leaking when the app language is set to English.
9. As a hackathon judge opening the Demo Controls Drawer **Overlay**, I want to see the `"Demo controls"` pill, a visibly labeled `"Close"` button, heading `"Jump to Any Golden Moment"`, subtitle `"Live AI agent, family memory & Phoenix traces."`, all 6 numbered Golden Moment buttons (`1.`–`6.`), and `"Open Arize Phoenix Traces →"`, while keeping keyboard shortcuts (`1`–`6`, `Escape`) and `"Reset demo"` working.

## Implementation Decisions

- **Vision Sweep header & mode-control separation:** Keep Row 1 strictly to `Back`, status dot + sweep title pill (`Room checkout sweep` / `Car trunk sweep`), and the conditional `"SAMPLE"` pill (exposing the `demoSample` boolean from the vision state hook). Move `Car | Room` context switching and **Power Feature** mode controls (`Canvas 2D | WebAR 3D | YOLO Live` + YOLO/WebAR status) into a compact secondary toolbar or collapsible `"View & AI modes"` disclosure below/beside the viewfinder so the primary **Artboard** `09` layout stays clean without dropping any **ADR-0002** capability.
- **Vision viewfinder overlays & inline HITL sheet:**
  - Enrich the pure bbox tag formatter in the vision geometry/formatting module to produce `"! {label} • {owner} • {pct}%"` for high-confidence detections and `"? {label} near {area} • {pct}%"` (or `"? {label} • {pct}%"`) for HITL detections.
  - Derive clear-zone text from scan results (listing checked clear areas such as `"Desk & Floor: Clear"` or `"Seats & Floor: Clear"` when no detections occur there) and render it as a bottom-left overlay pill inside the viewfinder.
  - When an unresolved HITL detection exists, render the inline HITL card directly in the lower result sheet (pill `"Needs check ({pct}%)"`, owner-possessive headline, explanatory subtitle, 2-column side-by-side `"Add to List"` | `"Safe / Ignore"` buttons) above the remaining detection list and the full-width `"Take another check photo"` CTA (retaining `"Finish"` when all items are resolved). Keep the standalone modal only as a fallback if explicitly invoked from a secondary list item.
- **Alert Level 3 Overlay module:** Restructure the fullscreen **Overlay** vertical hierarchy to match **Artboard** `17`:
  1. Top bar: right-aligned visibly labeled `"Pause / Mute"` button (`≥ 44px` touch target).
  2. Center hero: concentric alert rings (`IconRipple`) → `"Level 3 • Wake-up alarm"` pill → large countdown display `h1` (e.g., `"5 MINUTES TO CHECK-OUT!"`, dynamically reflecting alert countdown/title).
  3. Critical item card: `"Critical unpacked"` pill, item title, `"Last seen: {location}"`, and hardware escalation status line (`"Urgent alert active • Telegram & Mi Band notified"` reflecting enabled/notified channels).
  4. Bottom action: large CTA with check icon + persistent footer line `"Keeps vibrating until you tap below."` (updating clearly if muted).
  - Fix the `en` locale dictionary so default **Alert Level** 3 strings (`alertL3Body`, `alertL3Item`, `alertL3Owner`) are 100% English while `id` remains 100% Indonesian.
- **Demo Controls Jury Drawer module:** Add the top row (`"Demo controls"` pill left | visibly labeled `"Close"` button right), `"Jump to Any Golden Moment"` heading, and `"Live AI agent, family memory & Phoenix traces."` subtitle above the 6 numbered Golden Moment buttons (`1.`–`6.`). Retain the Phoenix traces link, `"Reset demo"` button, drag handle, and `1`–`6` / `Escape` keyboard listeners.

## Testing Decisions

- **Highest seam — Vision tag formatter & i18n locale parity unit tests:**
  - Extend the existing vision geometry test suite to test bbox tag formatting (`!` high-confidence with owner, `?` HITL with area), clear-zone pill derivation, and owner-aware HITL headline formatting.
  - Add a lightweight dictionary parity assertion verifying no Indonesian words (`milik`, `Ayah`, `jok tengah`) appear in the `en` **Alert Level** 3 strings.
- **Highest seam — Live mobile browser verification (`360×740`):**
  - **Vision Sweep (`/trip/vision?sample=1`):** Confirm compact top header with `"Room checkout sweep"` + `"SAMPLE"` pill, enriched `!`/`?` bbox tags, bottom-left `"Desk & Floor: Clear"` pill, inline HITL card (`"Needs check (68%)"`, owner-aware title, side-by-side `"Add to List"` | `"Safe / Ignore"`), `"Take another check photo"` CTA, and `"Add to List"` adding the item to the **Trip**.
  - **Alert Level 3 Overlay:** Trigger via Demo Drawer `#4` or `/settings` Test Level 3; confirm top-right visible `"Pause / Mute"`, `"Level 3 • Wake-up alarm"` pill, big `"5 MINUTES TO CHECK-OUT!"` headline, boxed `"Critical unpacked"` card with last-seen + Telegram/Mi Band line, persistent footer micro-copy, Escape blocked, and zero Indonesian text in EN mode.
  - **Demo Controls Drawer:** Open from `/trip` `Demo`; confirm `"Demo controls"` pill, visible `"Close"`, `"Jump to Any Golden Moment"`, subtitle, numbered items `1.`–`6.`, Phoenix link, and `"Reset demo"`.
  - Confirm `scrollWidth <= 360`, touch targets `≥ 44px`, and `npm run check` + `npm run build:clean` exit `0`.

## Out of Scope

- Changing backend `/api/trips/:id/vision` inference prompts or bounding-box coordinate schemas.
- Removing WebAR 3D, YOLO Live, or WebGL alarm shader **Power Feature**s (must remain preserved per **ADR-0002**).
- Color, font, or visual illustration styling.

## Further Notes

- Remember `prefers-reduced-motion: reduce` on **Alert Level** 3 **Overlay** (static border + accessible `"Pause / Mute"` control without flashing animation).
- Keep all **Vision Sweep** heavy modules (`three`, `onnxruntime-web`) lazily loaded per **ADR-0004**.
