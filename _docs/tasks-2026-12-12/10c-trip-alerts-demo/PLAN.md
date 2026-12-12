# 10c — Plan, Adopt Reuse Table & File Map

## Adopt Reuse Table

| `adopt/*` source | reused in | adaptation |
|---|---|---|
| `shadcnblocks-kibo/.../ui/dialog.tsx` L47–81 | `Level3AlarmOverlay.tsx` | `onEscapeKeyDown`/`onInteractOutside` intent kept as a hard gate: `Escape` is `preventDefault()`-ed, backdrop is a non-interactive `div` (no close handler). Only the CTA closes. |
| `imskyleen-animate-ui/.../radix-ui/drawer/drawer.tsx` L1059–1063 | `Level3AlarmOverlay.tsx` | `context.dismissible` rubber-band logic → overlay is never dismissible; the same guard is expressed as "no dismiss handler exists". |
| `codse-animata/animata/overlay/modal.tsx` L8–83 | `Level3AlarmOverlay.tsx` | `fixed inset-0 z-50` + `role="dialog" aria-modal` entrance adapted; spring/rotate replaced with token keyframes that freeze on mute/reduced motion. |
| `codse-animata/animata/button/icon-ripple.tsx` L30–55 | `components/ui/icon-ripple.tsx` | `animate-ping` border ripple → token ring + `active` prop that removes the animation class (freeze), `aria-hidden`. |
| `shadcnblocks-kibo/.../ui/drawer.tsx` L48–73 | `DemoControlsOverlay.tsx` | bottom-drawer geometry (`inset-x-0 bottom-0 rounded-t-*`), drag handle bar, backdrop overlay; `rounded-t-[28px]` + `--surface-card`. |
| `shadcnblocks-kibo/.../ui/kbd.tsx` L3–16 | `components/ui/kbd.tsx` | `data-slot="kbd"`, `h-5 min-w-5 rounded-sm` → token colours, `min-h-6 min-w-6` for 360 px legibility. |
| `irsyadadl-intentui/src/components/ui/keyboard.tsx` L6–17 | `components/ui/kbd.tsx` | `hidden … lg:inline` responsive hiding **rejected** (mobile-only demo needs the badge visible); `font-mono tabular-nums` kept. |
| `scrolltide-shaders-skill/.../SKILL.md` | `AlarmShaderBackdrop.tsx` | WebGL2 single-quad fragment shader, five-stop palette in `#DC2626`/`#991B1B`, film grain + one-step dither, `u_progress` loop, `prefers-reduced-motion` still frame, pause on `active=false`. |
| `emilkowalski-sonner` | `useAlertEscalation.ts` (Level 1) | `toast.custom`-style JSX with `role="status"`, `duration: 6000`; sonner's built-in hover/focus timer pause. |
| `david-randoll-push-notification-nextjs` | `useAlertEscalation.ts` (Level 2) | permission-checked `new Notification(...)` bridge behind `isPowerFeatureEnabled("webPush")`; never throws. |
| `binwiederhier-ntfy` | `AlertLevel2Banner.tsx` | ntfy's "delivery channel unavailable" wording → In-App Simulated Mi Band banner when Telegram is disconnected. |

Written fresh (1 line each): `lib/web-audio-alerts.ts` — no `adopt/*` repo has a 0-MP3 Web Audio alert synthesizer; `lib/alert-wire.ts` — project-specific SSE narrowing; `useAlertEscalation`/`useDemoShortcuts` — project domain orchestration.

## File map (1 file = 1 responsibility)

| File | Responsibility |
|---|---|
| `lib/web-audio-alerts.ts` | `playLevel1Chime`, `playLevel2DoubleTone`, `startLevel3Alarm`, `stopAlarm`, `setMuted`, `getAudioState` |
| `lib/alert-wire.ts` | narrow `unknown` → `AlertPayload` type guard |
| `lib/haptics.ts` | `vibrateAlertLevel(1|2|3)` → stop fn |
| `lib/api.ts` | `triggerAlert(tripId, payload)` |
| `components/ui/kbd.tsx` | `Kbd`, `KbdGroup` |
| `components/ui/icon-ripple.tsx` | `IconRipple` (freezable) |
| `components/trip/Level3AlarmOverlay.tsx` | takeover + gate + pause/mute |
| `components/trip/AlarmShaderBackdrop.tsx` | lazy WebGL2 ambience |
| `components/trip/AlertLevel2Banner.tsx` | focus banner + Mi Band simulation |
| `components/trip/AlertEscalationManager.tsx` | renders L2/L3 from escalation state |
| `components/trip/useAlertEscalation.ts` | state machine + audio/haptic/toast/push |
| `components/trip/DemoControlsOverlay.tsx` | bottom drawer, `Kbd` 1–6, Phoenix, reset |
| `components/trip/useDemoShortcuts.ts` | the 6 jury actions |
| `components/trip/TripWorkspace.tsx` | composition: TripScreen seams + overlays |
| `components/trip/HudSkeleton.tsx` | extracted from `TripScreen` to keep it ≤ 180 |
| `app/trip/page.tsx` | thin server route (≤ 30) |

## 6 Demo shortcuts → route/payload

1. `saveDraft({familyName:"Keluarga Pratama", destination:Lembang, members:[Ayah,Ibu,Anak], lastStep:4})` → `/setup/4` (`GET /api/flashback` then answers `matched: true`).
2. `POST /stops {name:"Rest Area KM 57", stopType:"REST_AREA", status:"ACTIVE"}` + `POST /alerts/trigger {level:2}` + local Level 2.
3. `PATCH /phase {to:"ARRIVAL_OFFLOADING"}` (409 tolerated) → `/trip/vision?context=VEHICLE_OFFLOAD&sample=1`.
4. `POST /alerts/trigger {level:3}` + local Level 3 (instant, works offline).
5. `/trip/vision?context=ROOM_CHECKOUT&sample=1`.
6. `/debrief` + `NEXT_PUBLIC_PHOENIX_URL` link (info badge when unset).

## TripScreen seam integration

`app/trip/page.tsx` → `<TripWorkspace />` → `useAlertEscalation` + `useDemoShortcuts` → `TripScreen({ onDemo, onAlert, onReady, voiceOverlay?, demoOverlay })`; `demoOverlay` = `<DemoControlsOverlay>`, alert overlays render as siblings inside the workspace so they sit above `z-40` sheets.
