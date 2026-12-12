# Dev environment

Read this before starting a server or a browser test. Then run `npm run qa:preflight`.

## Preflight (fixes the two ways QA goes wrong)

`chrome-devtools` MCP talks to `127.0.0.1:9227`. The Windows Chrome listens on
`127.0.0.1:9227` **on Windows**, exposed to WSL through a `netsh` portproxy at the
default gateway (currently `172.24.16.1`). So WSL needs a bridge:

```bash
socat TCP-LISTEN:9227,fork,reuseaddr TCP:$(ip route | awk '/^default/{print $3; exit}'):9227 &
```

- `npm run qa:preflight` checks the Windows CDP endpoint, the loopback bridge, mock
  health, the app port and `.env.local`. It starts the bridge only when the Windows
  endpoint answers and the loopback one does not.
- If preflight reports CDP `FAIL`, **do not start another browser**. The MCP cannot
  reach a browser it cannot see; start a second Chrome only when the user asks.
- The gateway IP changes across WSL restarts. Re-run preflight instead of hardcoding it.

## Ports: reuse what is already running

```bash
ss -ltn | grep -E ':(3917|4001)\b'
```

- **QA port is `3917`.** The already-running Windows Chrome grants secure-origin
  treatment only to `http://<wsl-ip>:3917`, which is what enables `getUserMedia` and
  the service worker. Changing the port means relaunching Chrome with a new
  `--unsafely-treat-insecure-origin-as-secure` flag — do not do that casually.
- Dev: `npx next dev --webpack -p 3917`
- Production / offline: `npm run build && npx next start -p 3917 -H 0.0.0.0`
- Do not assume `3000`. If a server already listens, reuse it; do not start a second
  one or kill another session's server without asking.
- **A `next start` started before your build serves the old bundle.** Restart it after
  every `npm run build` / `build:clean`; compare `cat .next/BUILD_ID` with the page's
  build id before trusting a screenshot.
- Mock API: `npm run mock` → `http://<wsl-ip>:4001` (contract default `localhost:4001`).
- `npm run mock:watch` keeps the mock in sync while you edit `mock/server.mjs`.

## Shared worktree & build sync

Another agent session may edit this tree while you test.

- Before QA record `date`, `cat .next/BUILD_ID`, and `git status --short` for the screen's dependency closure.
- `next start` and `mock/server.mjs` do not hot-reload: restart both after any edit.
- A new route returning 404 on `:3917`/`:3000` means the build is stale: rebuild and restart **both** `next start` processes.
- Prefer a per-brief worktree when two briefs run concurrently.

## Playwright E2E (`npm run qa:join`)

Python Playwright is installed globally and can drive the existing Chrome over CDP.

- `APP_URL=http://<wsl-ip>:3000 npm run qa:join` runs the live `/join` matrix: DRAFT→`/plan`, KID→`/kid`, COMPLETED→`/debrief`, two isolated contexts, SSE roster update, aria/focus, and six screenshots.
- Defaults: `APP_URL=http://localhost:3000`, `API_URL=http://localhost:4001`, `CDP_URL=http://127.0.0.1:9227`.
- Set `APP_URL` to the WSL IP when Chrome runs on Windows. `SKIP_SHOTS=1` keeps committed PNGs untouched.
- `API_URL` must match the build's baked `NEXT_PUBLIC_API_BASE`; a concurrent build may
  override it (e.g. `:4002`), so create trips on the same mock the page calls.
- It fails on any screenshot that is not 720×1480 or under 5 KB.

## Windows Chrome (CDP 9227) against WSL

Only needed when relaunching Chrome:

```powershell
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9227 --remote-debugging-address=127.0.0.1 --remote-allow-origins=* `
  --user-data-dir="C:\chrome-cdp" --no-first-run --no-default-browser-check `
  --use-fake-ui-for-media-stream --use-fake-device-for-media-stream `
  "--unsafely-treat-insecure-origin-as-secure=http://<wsl-ip>:3917" `
  --autoplay-policy=no-user-gesture-required --disable-popup-blocking
```

- The secure-origin flag is required for mic access on `http://<wsl-ip>`. Without it
  `navigator.mediaDevices` is `undefined`.
- If mic shows Block: reset
  `chrome://settings/content/siteDetails?site=http%3A%2F%2F<wsl-ip>%3A3917` or delete
  `C:\chrome-cdp`.
- Do not install Playwright unless the user asks.

## API base and allowed dev origin

```bash
cp .env.example .env.local   # then set both values
```

- `NEXT_PUBLIC_API_BASE` must be reachable from the browser:
  `http://<wsl-ip>:4001` when Chrome runs on Windows.
- `DEV_ORIGIN` is the host only (`<wsl-ip>`, no scheme or port).
- `.env.local` is gitignored; restart the server after changing either value.

## Offline / PWA QA (Serwist)

`next dev` intentionally disables Serwist, so offline ACs **cannot** be proven in dev.

1. `npm run build && npx next start -p 3917 -H 0.0.0.0`
   (`next start` warns about `output: standalone`; it still serves assets and `/sw.js`.)
2. Load the screen online, then confirm `navigator.serviceWorker.controller` is truthy
   (reload once if needed).
3. Use a **fresh browser context per brief** (`new_page({ isolatedContext: ... })`). A
   reused context or page can carry another brief's Offline emulation, old bundle, or
   HTTP cache instead of the service worker.
4. Emulate `Offline`, perform the real click, then assert: `navigator.onLine === false`,
   the destination request returns `200`, the destination screen actually rendered, and
   `localStorage` holds the draft.
   **Emulation is per-page and cleared by navigation**, so load the page first, then
   emulate, then assert `navigator.onLine === false` before judging offline behaviour.
5. Console noise from `gc.kis.v2.scr.kaspersky-labs.com` (`ERR_INTERNET_DISCONNECTED`) is
   antivirus injection, not an app error. Check the request URL before failing an AC.
6. Serwist's client reloads on reconnect
   (`window.addEventListener("online", () => location.reload())`). Assert one lookup
   *across the reload*, not in-memory continuity.

## Network assertions

Run them against the production server. In dev, HMR produces thousands of requests
(one session saw 3,869), so filter `list_network_requests` by resource type and URL
instead of counting everything.

## Gate

```bash
npm run check       # typecheck + lint + deps + barrels + tests; pre-commit hook & CI run this
npm run build:clean # QC/screenshot build: cold .next, so Tailwind re-scans every source file
```

Incremental `npm run build` can reuse an old Tailwind candidate list when a diff adds
new component files, silently dropping new utilities while every gate exits `0`. The
screenshot build is therefore **cold**; spot-check with
`grep -o -F '<new-class>' .next/static/css/*.css`. Stop the dev server before building.

## QA artifacts

- Report: `_docs/tasks-<date>/<ticket-or-brief>/QA-<ticket>-<slug>.md`
- Screenshots: `docs/qa-screenshots/<brief-slug>/` (capture every state; keep each > 5 KB)
- Screenshot viewport: a chrome-devtools `emulate({networkConditions})` call replaces all
  emulation settings and drops 360×740. Re-apply the viewport after `emulate`, or use the
  Playwright harness; verify `file` reports 720×1480.
