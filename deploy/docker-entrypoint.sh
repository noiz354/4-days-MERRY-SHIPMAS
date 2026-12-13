#!/bin/sh
# Runs as non-root `nextjs` (USER in Dockerfile; no gosu/apt needed).
# Migrate (waits <=30s inside db-migrate.mjs), then exec the ONE node process
# so PID 1 receives SIGTERM directly. Demo seed is idempotent via
# ensureDemoSeed() on GET /api/demo/trip — no tsx in the runtime image.
set -e
if [ -n "$DATABASE_URL" ]; then
  echo "[entrypoint] running migrations ..."
  node scripts/db-migrate.mjs
fi
echo "[entrypoint] starting app (single node process) ..."
exec node server.js
