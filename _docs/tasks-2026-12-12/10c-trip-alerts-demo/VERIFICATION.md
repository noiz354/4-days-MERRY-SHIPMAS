# 10c — Verification Record

Date: 2026-12-12 · Build: `npm run build:clean` · Server: `next start -p 3917` · Mock: `:4001`

## Static gates

| Gate | Command | Exit | Time |
|---|---|---|---|
| Fast types | `npx tsgo --noEmit` | 0 | ~4 s |
| Official types | `npm run typecheck` (`tsc --noEmit`) | 0 | 4.34 s |
| Boundaries | `npm run deps:check` | 0 | 0.88 s (168 modules, 497 deps) |
| Lint | `npm run lint` | 0 | 1 error fixed → 0 errors, 1 pre-existing warning (`mock/server.mjs:164 memoriesOf` unused) |
| Build | `npm run build` | 0 | 17.27 s |
| Hygiene | `npm run hygiene:check` | 0 | clean |
| Barrels | `npm run barrels:check` | 0 | clean |
| Unit tests | `npm test` | 0 | 46/46 |

## Anti-AI-slop scan (created/modified files)

`\bany\b` 0 · `as unknown as` 0 · `@ts-ignore` 0 · `@ts-expect-error` 0 ·
`eslint-disable` 0 · `transition-all` 0 · `fetch(` outside `lib/api.ts` 0.

## Live E2E

`APP_URL=http://172.24.20.69:3917 python3 scripts/qa/alerts_e2e.py` → **51 checks, 0 failed**, exit 0.
Covers: AC1 (shortcut 4 → POST 201 level 3, overlay 360×740, z-index 50, oscillator started, Escape and
backdrop both blocked), AC2 (mute: 0 new oscillators over 2.5 s, 0 `.pb-alarm-pulse`/`.pb-ripple-ring`
nodes, overlay stays; CTA closes and audio stays stopped; acknowledged key does not re-fire after reload),
AC3 (toast `role="status"` visible past 5 s, chime oscillator started, Thumb Deck unobstructed),
AC4 (banner + Mi Band line, 1-tap dismiss), AC5 (Escape closes drawer, all six shortcuts, Phoenix
fallback badge), AC6 (offline: 0 `.mp3` requests, synth still starts, dismisses), AC7 (`scrollWidth` 360
for both overlays, CTA 68 px), EN/ID parity in a second browser context with 0 console/page errors.

## Reduced motion

Context with `reduced_motion="reduce"`: `.pb-alarm-pulse` 0 nodes, `.pb-ripple-ring` 0 nodes, background
stays `rgb(220,38,38)`; shader canvas still mounts but draws one still frame.

## Contrast (computed)

CTA `#991B1B` on `#FFFFFF` **8.31:1** · L3 white on `#DC2626` **4.83:1** · L2 `#92400E` on `#FEF3C7`
**6.37:1** · L1 `#075985` on `#E0F2FE` **6.59:1**.
