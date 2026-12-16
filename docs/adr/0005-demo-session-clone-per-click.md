# Demo Sessions Are Cloned Per Click, With a TTL

Two jurors pressing **Start Jury Demo Mode** must not share state. A single global demo trip (`trip_demo_active_lembang`) made their item statuses, phases, and learnings overwrite each other, so we clone the template per click instead of re-seeding one shared trip.

## Decision

- `POST /api/demo/start` clones the template (seed.ts, unchanged) into a new trip: unique `trip_` UUID, collision-checked 6-digit code, fresh member tokens, `sessions.expires_at = now + DEMO_SESSION_TTL_HOURS` (default 24h). `POST /api/demo/reset` deletes the caller's demo trip and clones again.
- Demo trips are marked by `familyKey = "demo-family"` (real trips use `family-<code>`); no new column or migration. The template trip itself keeps `demo-ayah-token` for `scripts/demo-reset.mjs` and the deprecated `GET /api/demo/trip`, which stays working during transition.
- `auth` rejects expired sessions (already enforced for `expires_at`); expired demo trips are swept lazily on start/reset after a 7-day grace, so an expired token can still call `/api/demo/reset`.

## Considered options

- **Re-seed one shared trip per click** — rejected: two jurors still share the row.
- **New boolean column + migration** — rejected: `familyKey` already separates demo from real trips; a column adds churn for zero behaviour.

## Consequences

- Every demo start writes a trip + members + items + stops; janitor duty is the lazy sweep, not a cron job.
- `lib/api.ts` `startDemo()` now returns the real `code`; the landing demo click goes to `/setup/1` (pre-filled), not `/trip`.
