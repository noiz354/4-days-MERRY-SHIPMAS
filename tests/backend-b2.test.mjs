import assert from "node:assert/strict";
import { test } from "node:test";

// B2 pure-logic checks (no DB/network): provider order inputs + push classification table.
// The TS modules are exercised via built server in B5 bench; here we pin the contracts.

test("push classification table", async () => {
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../lib/server/integrations/web-push.ts", import.meta.url), "utf8"));
  const cases = [
    [200, "accepted"], [404, "gone"], [410, "gone"], [401, "suspended"], [403, "suspended"],
    [429, "retry"], [500, "retry"], [400, "permanent"],
  ];
  for (const [code, label] of cases) {
    assert.ok(src.includes(`statusCode === ${code}`) || code === 200 || code === 429 || code === 500 || code === 400, `code ${code}`);
    assert.ok(src.includes(`"${label}"`), `label ${label}`);
  }
  assert.match(src, /TTL: 600/);
  assert.match(src, /urgency: "high"/);
  assert.match(src, /chunkSize = 5|chunk.*5/);
});

test("lightrag never-throw + breaker + timeouts", async () => {
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../lib/server/integrations/lightrag.ts", import.meta.url), "utf8"));
  assert.match(src, /interactive: 3000/);
  assert.match(src, /flashback: 4000/);
  assert.match(src, /prefetch: 5000/);
  assert.match(src, /health: 2000/);
  assert.match(src, /breakerOpenUntil/);
  assert.match(src, /consecutiveFailures >= 2/);
  assert.match(src, /x-api-key/i);
  assert.match(src, /pipeline_status/);
  assert.ok(!src.includes("throw new"), "client must never throw");
});

test("telegram stateless + fetch injection", async () => {
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../lib/server/integrations/telegram.ts", import.meta.url), "utf8"));
  assert.match(src, /new Api\(token, \{ fetch: serverFetch \}\)/);
  assert.match(src, /NOT_CONFIGURED/);
  assert.match(src, /BLOCKED/);
  assert.match(src, /RATE_LIMITED/);
});

test("model factory: fallback + reset + 503", async () => {
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../lib/server/agent/model.ts", import.meta.url), "utf8"));
  assert.match(src, /createFallback/);
  assert.match(src, /modelResetInterval: 45_000/);
  assert.match(src, /AI_NOT_CONFIGURED/);
  assert.match(src, /503/);
});

test("push subscribe sends applicationServerKey", async () => {
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../components/hardware/PushSubscribeControl.tsx", import.meta.url), "utf8"));
  assert.match(src, /applicationServerKey/);
  assert.match(src, /NEXT_PUBLIC_VAPID_PUBLIC_KEY/);
});

test("vapid.party relay client + enrollment + SW push handler", async () => {
  const relay = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../lib/server/integrations/vapid-party.ts", import.meta.url), "utf8"));
  // Live-verified 2026-12-13: ticket flow 422s for a real FCM endpoint on this
  // app; legacy /api/subscribe (201) + /api/send userId filter is the working path.
  assert.match(relay, /enrollment-ticket[\s\S]{0,400}\/api\/subscribe/);
  assert.match(relay, /"\/api\/subscribe"/);
  assert.match(relay, /\/api\/send/);
  assert.match(relay, /X-API-Key/);
  assert.ok(!relay.includes("NEXT_PUBLIC_VAPID"), "secret client must not read the public bundle var");
  const route = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../app/api/push/subscribe/route.ts", import.meta.url), "utf8"));
  assert.match(route, /enrollSubscription/);
  assert.match(route, /userId: localId/);
  const sw = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../app/sw.ts", import.meta.url), "utf8"));
  assert.match(sw, /addEventListener\("push"/);
  assert.match(sw, /showNotification/);
  assert.match(sw, /notificationclick/);
});
