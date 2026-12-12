#!/usr/bin/env bash
# Browser-QA preflight: CDP bridge, mock, app port, env. Starts only the CDP bridge.
# Usage: npm run qa:preflight   (override app port with APP_PORT=...)
set -u

APP_PORT=${APP_PORT:-3917}
WSL_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
GW=$(ip route 2>/dev/null | awk '/^default/{print $3; exit}')
FAIL=0

ok()   { printf 'PASS  %s\n' "$*"; }
warn() { printf 'WARN  %s\n' "$*"; }
bad()  { printf 'FAIL  %s\n' "$*"; FAIL=1; }

[ -n "$WSL_IP" ] && ok "WSL IP $WSL_IP" || bad "cannot determine WSL IP"
[ -n "$GW" ] && ok "gateway $GW" || bad "cannot determine default gateway"

if [ -n "$GW" ] && curl -sf -m 2 "http://$GW:9227/json/version" >/dev/null 2>&1; then
  ok "Windows CDP reachable at $GW:9227"
  if curl -sf -m 1 http://127.0.0.1:9227/json/version >/dev/null 2>&1; then
    ok "CDP bridge 127.0.0.1:9227 alive"
  elif command -v socat >/dev/null 2>&1; then
    mkdir -p /tmp/opencode
    nohup socat TCP-LISTEN:9227,fork,reuseaddr "TCP:$GW:9227" \
      >/tmp/opencode/qa-preflight-socat.log 2>&1 &
    sleep 1
    if curl -sf -m 2 http://127.0.0.1:9227/json/version >/dev/null 2>&1; then
      ok "CDP bridge started (log: /tmp/opencode/qa-preflight-socat.log)"
    else
      bad "socat bridge did not come up"
    fi
  else
    bad "127.0.0.1:9227 dead and socat missing"
  fi
else
  warn "Windows CDP not reachable at $GW:9227 — relaunch Chrome with the DEV-ENV flags"
fi

if curl -sf -m 2 http://127.0.0.1:4001/api/health 2>/dev/null | grep -q '"ok":true'; then
  ok "mock :4001 healthy"
else
  bad "mock :4001 unhealthy — run npm run mock"
fi

if ss -ltn 2>/dev/null | grep -q ":$APP_PORT "; then
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -m 3 "http://$WSL_IP:$APP_PORT/setup/1")
  [ "$CODE" = "200" ] && ok "app :$APP_PORT /setup/1 = 200" \
    || bad "app :$APP_PORT /setup/1 = $CODE"
else
  warn "app :$APP_PORT not listening — npx next dev --webpack -p $APP_PORT"
fi

if [ -f .env.local ] && grep -q '^NEXT_PUBLIC_API_BASE=' .env.local; then
  ok ".env.local has NEXT_PUBLIC_API_BASE"
else
  bad ".env.local missing NEXT_PUBLIC_API_BASE — cp .env.example .env.local"
fi

printf '\nQA URL: http://%s:%s/setup/1 (Chrome secure-origin port must be %s)\n' \
  "$WSL_IP" "$APP_PORT" "$APP_PORT"
exit "$FAIL"
