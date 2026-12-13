# SPEC-03 — Join Family (1-Step) & Optional Hardware Sync (`/join`)

Covers Penpot **Artboard** `06` (`/join`) and harmonizes Optional Hardware Escalation copy/controls with `/connect`.

## Problem Statement

A family **Member** joining an existing **Trip** via `/join` sees several layout and information gaps compared to **Artboard** `06`:

1. The top bar omits `"FAMILY SYNC"` and the `EN | ID` toggle, and the 6-digit code input lacks a visible `"Family code"` card label and the `3 • 3` dot separator that matches how the host reads the code aloud (`482 • 910`).
2. Once the **Trip** is found, the identity picker renders a single-column list displaying age group (`Adult`, `Kid`) instead of a scannable 2-column grid displaying the **Member**'s family role (`Mom (Co-Pilot)`, `Kakak (Kid)`).
3. The entire **Optional Hardware Escalation** card (*Xiaomi Mi Band Buzz* on T-15m & Rest Stop, *Telegram Family Bot* with live `/start <code>` command, and the reassuring fallback callout `"Skipped? In-App ADHD Alarm + Phone Vibrate active."`) is missing from `/join`, forcing joining **Member**s to hunt through `/settings` later or never discover hardware escalation.

## Solution

Align `/join` with **Artboard** `06` while keeping progressive code lookup, `?join=` URL autofill, `TripFoundStrip`, and error/offline/loading safeguards intact:

- Add `"FAMILY SYNC"` context label and `EN | ID` toggle to the `/join` header (retaining Back navigation to `/`).
- Frame the 6-digit OTP input inside a `"Family code"` card with a centered `3 • 3` separator.
- Display the `"WHO ARE YOU IN THIS FAMILY?"` picker as a 2-column grid showing each **Member**'s display name and role descriptor (e.g., `Mom (Co-Pilot)`, `Kakak (Kid)`).
- Add the **Optional: Hardware Escalation** card directly on `/join` with:
  - Row 1: `"Xiaomi Mi Band Buzz"` (`"Vibrates wrist on T-15m & Rest Stop"`) + toggle switch.
  - Row 2: `"Telegram Family Bot"` (`"Link via /start {6-digit-code} in group"`) + toggle switch.
  - Fallback callout: `"Skipped? In-App ADHD Alarm + Phone Vibrate active."`
- Label the bottom CTA contextually (`"Skip Hardware & Enter Trip"` when both hardware toggles are off, or `"Connect & Enter Trip"` / `"Enter Trip"` when enabled), persisting any chosen hardware preferences seamlessly when joining.
- Align the host's `/connect` hardware card row order and copy (Mi Band first, Telegram second with `/start <code>` hint, ADHD Alarm + Phone Vibrate fallback note) so host and joining **Member**s see consistent information.

## User Stories

1. As a family **Member** opening `/join`, I want to see `"FAMILY SYNC"` and an `EN | ID` toggle in the top bar (alongside a way back to `/`), so that I can switch languages immediately without leaving the join flow.
2. As a joining **Member**, I want the heading `"Join Family Room"` and subtitle `"Enter 6-digit code & tap who you are. No login needed."`, so that I know joining takes one step with zero password.
3. As a **Member** typing the host's code (`482 • 910`), I want a `"Family code"` card containing six digit slots split `3 • 3` by a separator dot, so that the visual grouping matches what the host reads out loud.
4. As a **Member** whose 6-digit code matches an active **Trip**, I want to see the **Trip** summary strip (route, **Phase**, roster avatars) followed by `"WHO ARE YOU IN THIS FAMILY?"` with a 2-column grid of tappable cards showing each person's name and role (e.g., `Mom (Co-Pilot)`, `Kakak (Kid)`), so that I can pick my identity in one tap.
5. As a **Member** on `/join`, I want to see an `"OPTIONAL: HARDWARE ESCALATION"` card with toggles for `"Xiaomi Mi Band Buzz"` (`"Vibrates wrist on T-15m & Rest Stop"`) and `"Telegram Family Bot"` (`"Link via /start {code} in group"`), so that I can opt into wrist or group alerts during onboarding.
6. As a **Member** who prefers not to set up extra hardware, I want a reassuring callout inside the hardware card stating `"Skipped? In-App ADHD Alarm + Phone Vibrate active."`, so that I know critical alerts still work automatically.
7. As a **Member** who selected my identity without enabling hardware, I want the bottom CTA to read `"Skip Hardware & Enter Trip"` (and adjust to `"Enter Trip"` when a hardware toggle is enabled), so that skipping hardware feels intentional and zero-friction.
8. As a **Member** who toggled Mi Band or Telegram on `/join`, I want those preferences saved (synced to the **Trip** hardware preferences and local alert settings) upon joining and routing to `/trip`, `/kid`, or `/plan` according to my role and **Trip** **Phase**.
9. As a host viewing `/connect`, I want the quick hardware section to present the same row order (Mi Band first, Telegram second), `/start {code}` instruction, and fallback note as `/join`, so that both devices speak the same language.
10. As a **Member** entering an invalid code or joining offline, I want existing clear inline error, retry, and offline alerts preserved without losing my typed digits.

## Implementation Decisions

- **Join Screen header & code card:** Retain the Back link to `/` while adding the `"FAMILY SYNC"` label and `EN | ID` toggle in the header row. Wrap the 6-digit OTP input inside a card with a visible `"Family code"` label and split the 6 slots into two 3-digit groups separated by a dot indicator (`3 • 3`), preserving paste, backspace, keyboard navigation, and `?join=` URL autofill.
- **2-column Identity Picker:** Switch the identity picker layout to a 2-column grid (`grid-cols-2`, gracefully accommodating odd counts) where each card displays the **Member**'s name and clear family role label (e.g., `Driver`, `Co-Pilot`, `Kid`, `Toddler`) derived from a pure formatting helper rather than raw `ageGroup` alone. Keep `radiogroup` / `radio` ARIA semantics and `≥ 56px` touch targets.
- **Shared Optional Hardware Escalation module:** Extract or refine a reusable hardware escalation card used by `/join` (and harmonized on `/connect`) containing:
  - Header `"OPTIONAL: HARDWARE ESCALATION"`.
  - Row 1: Xiaomi Mi Band Buzz (`Vibrates wrist on T-15m & Rest Stop`) + Switch.
  - Row 2: Telegram Family Bot (`Link via /start {raw6DigitCode} in group`, falling back to `482910` placeholder before a code is entered) + Switch.
  - Callout box: `"Skipped? In-App ADHD Alarm + Phone Vibrate active."`.
  - On `/join`, hardware toggles are optional local state until submit; upon successful join, persist enabled flags via the existing trip/hardware update API (best-effort, non-blocking so a hardware PATCH failure never blocks entering the **Trip**) and local alert preferences.
  - Keep `/connect`'s extra Web Bluetooth and Browser Push controls intact beneath the two core switches.
- **CTA copy & routing:** Keep the existing role/phase post-join routing (`DRAFT` → `/plan`, `KID`/`TODDLER` → `/kid`, `COMPLETED` → `/debrief`, otherwise → `/trip`) and update the CTA label dynamically based on whether any hardware toggle is enabled.
- **Bilingual i18n dictionary:** Add `en` and `id` entries for `"FAMILY SYNC"`, `"Join Family Room"`, `"Family code"`, `"OPTIONAL: HARDWARE ESCALATION"`, Mi Band / Telegram copy with `{code}` interpolation, fallback callout, and `"Skip Hardware & Enter Trip"`.

## Testing Decisions

- **Highest seam — Join formatting & identity label unit tests:** Extend the existing join utility test suite to verify 6-digit `3 • 3` formatting, `/start {code}` command generation, and role label formatting for Driver, Co-Pilot, Kid, and Toddler **Member**s.
- **Highest seam — Live E2E join matrix & mobile browser verification (`360×740`):** Run the existing join E2E suite (`npm run qa:join`) plus verify on `360×740`:
  - `/join` displays `"FAMILY SYNC"`, `EN | ID`, `"Family code"` card with `3 • 3` separator, 2-column identity picker with role labels, Optional Hardware Escalation card with live `/start {code}` string and fallback callout, and `"Skip Hardware & Enter Trip"`.
  - Selecting Mom (Co-Pilot) with hardware skipped enters `/trip` (or `/plan` in `DRAFT`) without errors.
  - Selecting Kakak (Kid) routes to `/kid`.
  - Enabling Mi Band / Telegram on `/join` persists the preference on `/settings` after joining.
  - `scrollWidth <= 360`, all controls `≥ 44px`, and `npm run check` passes.

## Out of Scope

- Changing backend `/api/trips/join` authentication or session token storage mechanics.
- Real physical Xiaomi Mi Band pairing or Telegram Bot webhook setup (covered by backend tasks and manual hardware tests).
- Color, font, or icon aesthetic redesign.

## Further Notes

- Check `docs/DEV-ENV.md` before running `npm run qa:join` so `APP_URL` and `API_URL` point at the active server and mock/live backend.
- Respects `GLOSSARY.md` (**Trip**, **Member**, **Phase**, **Screen**) and **ADR-0002** (keep `/connect`'s optional Push and Web Bluetooth **Power Feature** controls intact).
