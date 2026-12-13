# Tailscale VPS Runbook — private services (Postgres / LightRAG / Phoenix)

Goal: LightRAG (v1.5.5+) and Arize Phoenix run **only** on the tailnet or
Docker-internal networks. Never published to `0.0.0.0`, never via Funnel.

## 1. Join the VPS (and Docker networks) to the tailnet

```bash
tailscale up --hostname=vps-packbareng --accept-dns=false
tailscale status            # note the 100.x.y.z Tailscale IPv4
# LightRAG + Phoenix bind to the tailnet IP only (or docker-internal):
#   LIGHTRAG:  <ts-ip>:9621   PHOENIX: <ts-ip>:6006
# In .env (gitignored): LIGHTRAG_BASE_URL=http://100.x.y.z:9621
#                       PHOENIX_COLLECTOR_ENDPOINT=http://100.x.y.z:6006
```

If both services share the VPS Docker network, prefer internal DNS names
(`http://lightrag:9621`, `http://phoenix:6006`) and keep the Tailnet IP
binding as the fallback for host-side access.

## 2. ACL — tag-based segmentation (deny by default)

```json
{
  "tagOwners": {
    "tag:app": ["autogroup:admin"],
    "tag:rag": ["autogroup:admin"],
    "tag:phoenix": ["autogroup:admin"]
  },
  "acls": [
    { "action": "accept", "src": ["tag:app"], "dst": ["tag:rag:9621"] },
    { "action": "accept", "src": ["tag:app"], "dst": ["tag:phoenix:6006"] },
    { "action": "accept", "src": ["autogroup:admin"], "dst": ["tag:rag:*", "tag:phoenix:*"] }
  ]
}
```

Apply in the Tailscale admin policy (or `headscale` policy file), then
verify from the app container: `curl http://100.x.y.z:9621/health` works,
and from outside the tailnet the same host:port is unreachable.

## 3. Rules

- **Never** enable Tailscale Funnel / Serve-public for LightRAG or Phoenix.
- Public ingress is Caddy on 80/443 only, proxying to `app:3000`.
- Postgres stays on the `internal: true` backend network (compose.yaml);
  no host port.
- LightRAG API key (`X-API-Key` header) + Phoenix key live in `.env`
  (`LIGHTRAG_API_KEY`, `PHOENIX_API_KEY`) — never in compose files or images.
- Upgrade lightrag to >= v1.5.5 promptly (CVE-2026-85734 / CVE-2026-61736
  exposure class) and re-check `docker ps` shows no `0.0.0.0:` bindings
  for either service.
