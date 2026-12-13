#!/bin/sh
# SOURCE: adapted as-is from adopt/bentwnghk-speakAI/docker-entrypoint.sh (MIT)
# Changes: wait for Postgres, run drizzle migrations + idempotent jury seed,
# then exec the single standalone node process as nextjs via gosu.
set -e

# --- Wait for Postgres -------------------------------------------------------
echo "[entrypoint] waiting for database ..."
node -e "
const net = require('node:net');
const url = new URL(process.env.DATABASE_URL || '');
const port = Number(url.port || 5432);
const host = url.hostname || 'localhost';
let tries = 0;
(function ping() {
  const s = net.connect(port, host);
  s.on('connect', () => { s.end(); process.exit(0); });
  s.on('error', () => {
    s.destroy();
    if (++tries > 60) { console.error('[entrypoint] database unreachable after 60s'); process.exit(1); }
    setTimeout(ping, 1000);
  });
})();
"

# --- Migrate + seed (idempotent) ---------------------------------------------
echo "[entrypoint] running migrations ..."
./node_modules/.bin/drizzle-kit migrate
echo "[entrypoint] seeding jury demo (idempotent) ..."
./node_modules/.bin/tsx scripts/db/seed-standalone.ts

echo "[entrypoint] starting app (single node process) ..."
exec gosu nextjs node server.js
