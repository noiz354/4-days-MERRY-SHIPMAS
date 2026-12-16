## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues (`noiz354/agent-48-2-days`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at repo root). See `docs/agents/domain.md`.

### Dev environment

Existing dev server, CDP/Chrome+mic, and API base: `docs/DEV-ENV.md`. Read it before starting a server or a browser test.

### Production build — MANDATORY (public `/trippack` mount)

The public app is served at the `/trippack` subpath behind Caddy
(`uri strip_prefix /trippack` → `trippack-app.service` on `:3100`;
see `~/caddy/Caddyfile`). A plain `npm run build` bakes `basePath: ""`,
so the built HTML references root-relative assets (`/manifest.webmanifest`,
`/_next/...woff2`) that return empty 200s behind the strip — console:
`Manifest: Line: 1, column: 1, Syntax error` + unused font preload.
`.env.local` does **not** set `NEXT_PUBLIC_BASE_PATH`, so it never saves you.

Every build that will be served (`:3100` service, Funnel URL, any screenshot
of the public URL) MUST be:

```bash
systemctl --user stop trippack-app.service   # never build over a running server
NEXT_PUBLIC_BASE_PATH=/trippack npm run build
systemctl --user start trippack-app.service
```

Before trusting it, verify ALL of:

1. `grep -o '"basePath": "[^"]*"' .next/routes-manifest.json` → `"/trippack"`
2. `curl -s https://laptop-8au4pktk-5.tail3689cd.ts.net/trippack/connect | grep -o '<link[^>]*manifest[^>]*>'`
   → `href="/trippack/manifest.webmanifest"` (and font preload likewise prefixed)
3. `curl -s https://laptop-8au4pktk-5.tail3689cd.ts.net/trippack/manifest.webmanifest`
   returns valid JSON starting with `{"name":`
4. `.next/BUILD_ID` matches the process actually serving `:3100`
   (restart the service after every build; a stale `next start` serves the old bundle)

A root `npm run build` is only for local root-mounted QA — never deploy it
to `:3100`. The worktree is shared: before building, check
`stat .next/BUILD_ID` + `git status --short` — if another session just built
without the prefix, rebuild with it; do not assume the current `.next` is yours.

### Search

No `.codegraph/` index in this repo; use `rg` + `read`.

### Git

The worktree can be shared with another agent session: stage explicit paths (`git add <path>`), never `git add -A`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
