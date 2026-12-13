# Frontend Gap Audit & Specs — Penpot Artboards 01–18

This directory holds the layout-and-information parity audit between the Penpot design (`Packing Bareng — UI/UX & Micro-Interactions`, **Artboard**s 01–18) and the implemented Next.js frontend, plus six executable specifications written in the `to-spec` format so any coding agent can close the gaps independently.

**Scope rule:** Color tokens, typography, and exact visual shapes are out of scope unless missing text hides required information. Every spec targets **displayed layout structure** and **displayed information parity** while preserving existing **Power Feature**s and backend contracts.

## Reading order for coding agents

1. Check [`GLOSSARY.md`](../../../GLOSSARY.md) and [`docs/adr/0001`–`0004`](../../adr/) before editing any **Screen** or **Overlay**.
2. Read [`AUDIT-REPORT.md`](./AUDIT-REPORT.md) when you need the complete baseline comparison across all 18 **Artboard**s and the 5 extra **Screen**s (`/kid`, `/map`, `/plan`, `/connect`, `/offline`).
3. Pick one spec below and implement it end-to-end. Each spec is self-contained with Problem Statement, Solution, User Stories, Implementation Decisions, Testing Decisions, and Out of Scope.

## Specification map

| Spec | Artboards | Target Screen / Overlay | Priority | Depends on |
|---|---|---|---|---|
| [`SPEC-01-entry-and-onboarding.md`](./SPEC-01-entry-and-onboarding.md) | 01, 02, 03, 04 | `/`, `/setup/1`, `/setup/2`, `/setup/3` | P1 | — |
| [`SPEC-02-setup-step4-plan-ready.md`](./SPEC-02-setup-step4-plan-ready.md) | 05 | `/setup/4` (bridges to `/connect` & `/plan`) | P0 | — |
| [`SPEC-03-join-and-hardware-sync.md`](./SPEC-03-join-and-hardware-sync.md) | 06 | `/join` (aligns hardware escalation with `/connect`) | P1 | — |
| [`SPEC-04-trip-focus-and-microstates.md`](./SPEC-04-trip-focus-and-microstates.md) | 07, 08, 13, 14, 15, 16 | `/trip` (**Focus Card**, **Thumb Deck**, Voice, Offline, **Transition Card**) | P0 | — |
| [`SPEC-05-vision-hitl-and-overlays.md`](./SPEC-05-vision-hitl-and-overlays.md) | 09, 17, 18 | `/trip/vision`, **Alert Level** 3 **Overlay**, Demo Controls **Overlay** | P1 | — |
| [`SPEC-06-family-settings-debrief.md`](./SPEC-06-family-settings-debrief.md) | 10, 11, 12 | `/family`, `/settings`, `/debrief` | P0 | — |

## Shared execution guardrails

Every spec in this folder obeys the repository gates:

- **Single client API boundary:** all HTTP requests go through the client API module; no raw `fetch` inside UI components.
- **No barrel files & strict boundaries:** `lib/` must not import `components/` or `app/`; keep **Screen** route files thin (`≤ 30` lines) and UI components modular (`≤ 180` lines).
- **Bilingual parity:** every new visible string ships in both `en` and `id` dictionaries (no Indonesian text leaking into the `en` locale).
- **Preserve existing capabilities:** keep **Power Feature**s (ADR-0002), offline resilience, and existing extra **Screen**s (`/kid`, `/map`, `/plan`, `/connect`, `/offline`) working without regressions.
- **Verification before completion:**
  1. `npm run check` (`typecheck`, `lint`, `deps:check`, `hygiene:check`, `barrels:check`, `test`) exits `0`.
  2. `npm run build:clean` exits `0` when adding or changing Tailwind classes or components.
  3. Visually verify every touched **Screen** / **Overlay** at mobile viewport `360×740` (per [`docs/DEV-ENV.md`](../../DEV-ENV.md)) confirming zero horizontal overflow (`scrollWidth <= 360`) and all target layout/information items visible.
