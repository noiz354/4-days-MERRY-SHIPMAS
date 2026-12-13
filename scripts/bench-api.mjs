// B5 benchmark — zero new deps. Usage: node scripts/bench-api.mjs [baseUrl] [label]
const BASE = (process.argv[2] || "http://127.0.0.1:3917").replace(/\/$/, "");
const LABEL = process.argv[3] || "run";
const TOKEN = "demo-ayah-token";
const TRIP = "trip_demo_active_lembang";

function pct(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

async function timed(path, init = {}) {
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${TOKEN}` },
  });
  const text = await res.text();
  const ms = performance.now() - t0;
  return { status: res.status, ms, bytes: new TextEncoder().encode(text).length, body: text.slice(0, 200) };
}

async function bench(name, path, n = 20, init = {}) {
  const samples = [];
  let bytes = 0, status = 0;
  for (let i = 0; i < n; i++) {
    const r = await timed(path, init);
    samples.push(r.ms); bytes = r.bytes; status = r.status;
  }
  samples.sort((a, b) => a - b);
  return {
    name, path, status, n,
    p50: Math.round(pct(samples, 50)), p95: Math.round(pct(samples, 95)), p99: Math.round(pct(samples, 99)),
    bytes,
  };
}

const results = [];
results.push(await bench("health", "/api/health", 30));
results.push(await bench("health-deep", "/api/health?deep=1", 10));
results.push(await bench("session", "/api/session", 30));
results.push(await bench("trip-bundle", `/api/trips/${TRIP}`, 20));
results.push(await bench("memories-q", `/api/trips/${TRIP}/memories?q=obat`, 20));
results.push(await bench("debrief", `/api/trips/${TRIP}/debrief`, 20));
results.push(await bench("weather-cached", "/api/weather?origin=Jakarta&destination=Lembang", 10));
results.push(await bench("flashback", "/api/flashback?familyName=Pratama&destination=Lembang", 20));

// actions: fresh vs deduped (unique clientActionId per fresh call)
{
  const fresh = [];
  let itemId = null;
  const bundle = await (await fetch(`${BASE}/api/trips/${TRIP}`, { headers: { Authorization: `Bearer ${TOKEN}` } })).json();
  itemId = bundle.items?.[0]?.id;
  for (let i = 0; i < 10; i++) {
    const r = await timed(`/api/trips/${TRIP}/actions`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, action: "LATER", clientActionId: `bench-${LABEL}-${Date.now()}-${i}` }),
    });
    fresh.push(r.ms);
  }
  const dedup = [];
  const cid = `bench-dedup-${LABEL}-${Date.now()}`;
  await timed(`/api/trips/${TRIP}/actions`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemId, action: "LATER", clientActionId: cid }),
  });
  for (let i = 0; i < 10; i++) {
    const r = await timed(`/api/trips/${TRIP}/actions`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, action: "LATER", clientActionId: cid }),
    });
    dedup.push(r.ms);
  }
  fresh.sort((a, b) => a - b); dedup.sort((a, b) => a - b);
  results.push({ name: "actions-fresh", path: `/api/trips/${TRIP}/actions`, status: 200, n: 10, p50: Math.round(pct(fresh, 50)), p95: Math.round(pct(fresh, 95)), p99: Math.round(pct(fresh, 99)), bytes: 0 });
  results.push({ name: "actions-deduped", path: `/api/trips/${TRIP}/actions`, status: 200, n: 10, p50: Math.round(pct(dedup, 50)), p95: Math.round(pct(dedup, 95)), p99: Math.round(pct(dedup, 99)), bytes: 0 });
}

// concurrency soak: 20 parallel trip bundles
{
  const t0 = performance.now();
  const outs = await Promise.allSettled(Array.from({ length: 20 }, () =>
    fetch(`${BASE}/api/trips/${TRIP}`, { headers: { Authorization: `Bearer ${TOKEN}` } }).then((r) => r.status)));
  const wall = Math.round(performance.now() - t0);
  const ok = outs.filter((o) => o.status === "fulfilled" && o.value === 200).length;
  results.push({ name: "concurrent-20-trip", path: `/api/trips/${TRIP}`, status: ok === 20 ? 200 : 0, n: 20, p50: wall, p95: wall, p99: wall, bytes: 0 });
}

// SSE: replay + heartbeat presence (connect, read first frame, abort)
{
  const ctrl = new AbortController();
  const t0 = performance.now();
  let firstFrameMs = -1, replayCount = 0;
  try {
    const res = await fetch(`${BASE}/api/trips/${TRIP}/events?token=${TOKEN}`, { signal: ctrl.signal, headers: { "Last-Event-ID": "0" } });
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      if (buf.includes("retry: 3000") && firstFrameMs < 0) firstFrameMs = Math.round(performance.now() - t0);
      replayCount = (buf.match(/^id:/gm) || []).length;
      if (replayCount >= 3) break;
    }
    ctrl.abort();
  } catch { /* aborted */ }
  results.push({ name: "sse-first-frame", path: `/api/trips/${TRIP}/events`, status: firstFrameMs >= 0 ? 200 : 0, n: 1, p50: firstFrameMs, p95: firstFrameMs, p99: firstFrameMs, bytes: replayCount });
}

console.log(JSON.stringify({ label: LABEL, base: BASE, results }, null, 2));
for (const r of results) {
  console.log(`${r.name.padEnd(18)} status=${r.status} p50=${r.p50}ms p95=${r.p95}ms p99=${r.p99}ms bytes=${r.bytes}`);
}
