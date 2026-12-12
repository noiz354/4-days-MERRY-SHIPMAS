# Dev environment

Read this before starting a server or a browser test.

## Ports: reuse what is already running

```bash
ss -ltnp | grep LISTEN
```

- Do not assume `3000` or `4001`. A previous session may already run the dev server on another port (for example `3917`) and the mock on `4001`.
- `EADDRINUSE` or "Another next dev server is already running" means reuse that instance; do not start a second one or kill another session's server without asking.
- Mock API: `npm run mock` (contract default `http://localhost:4001`).

## Windows Chrome (CDP 9227) against WSL

Reach the dev server by WSL IP, not `localhost`: localhost forwarding is often off.

```powershell
Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9227 --remote-debugging-address=127.0.0.1 --remote-allow-origins=* `
  --user-data-dir="C:\chrome-cdp" --no-first-run --no-default-browser-check `
  --use-fake-ui-for-media-stream --use-fake-device-for-media-stream `
  "--unsafely-treat-insecure-origin-as-secure=http://<wsl-ip>:<dev-port>" `
  --autoplay-policy=no-user-gesture-required --disable-popup-blocking
```

- The `--unsafely-treat-insecure-origin-as-secure` flag is required for mic access on `http://<wsl-ip>`. Without it `navigator.mediaDevices` is `undefined` and the permission dropdown is greyed out.
- If mic still shows Block: reset `chrome://settings/content/siteDetails?site=http%3A%2F%2F<wsl-ip>%3A<dev-port>` or delete `C:\chrome-cdp`.
- Browser QA: use the `chrome-devtools` MCP / CDP 9227 that is already running with a fake mic. Do not install Playwright unless the user asks.

## API base and allowed dev origin

Copy `.env.example` to `.env.local` and fill the current WSL IP:

```bash
cp .env.example .env.local
```

- `NEXT_PUBLIC_API_BASE` must be reachable from the browser (`http://<wsl-ip>:4001` when Chrome runs on Windows).
- `DEV_ORIGIN` is the host only (`<wsl-ip>`, no scheme or port) allowed to load Next dev resources.
- Restart the dev server after changing either value.

## Gate

```bash
npm run check   # typecheck + lint + deps, runs on pre-commit
npm run build   # full gate; stop the dev server first to avoid .next contention
```
