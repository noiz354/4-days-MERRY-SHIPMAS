# syntax=docker/dockerfile:1
# Multi-stage Next.js 16 standalone, production-hardened.
# Structure adapted from adopt/bentwnghk-speakAI/Dockerfile (MIT), upgraded:
# pinned base, BuildKit cache mount, COPY --link, non-root via --chown (no
# gosu/apt), lightweight ESM migrator (no tsx/drizzle-kit in runner), and no
# secret ever passed as ARG/ENV — only NEXT_PUBLIC_* build args below.
FROM node:22.14-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

FROM node:22.14-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* are baked into the client bundle at build time (public values
# only). Secrets (API keys, DATABASE_URL) are runtime env_file, never ARGs.
ARG NEXT_PUBLIC_API_MODE=live
ARG NEXT_PUBLIC_API_BASE=""
ARG NEXT_PUBLIC_APP_URL=https://travel.example.com
ARG NEXT_PUBLIC_VAPID_PUBLIC_KEY=""
ARG NEXT_PUBLIC_PHOENIX_URL=""
# Optional subpath mount (e.g. /trippack behind a prefix-stripping proxy).
# Empty = app served at root (default). Never a secret — public build value.
ARG NEXT_PUBLIC_BASE_PATH=""
# Dummy DATABASE_URL only so `next build` page-data collection can import the
# db client (requireDatabaseUrl). Build-stage only, never copied to runner.
ARG DATABASE_URL=postgresql://build:build@localhost:5432/build_only
ENV NEXT_PUBLIC_API_MODE=$NEXT_PUBLIC_API_MODE \
    NEXT_PUBLIC_API_BASE=$NEXT_PUBLIC_API_BASE \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_VAPID_PUBLIC_KEY=$NEXT_PUBLIC_VAPID_PUBLIC_KEY \
    NEXT_PUBLIC_PHOENIX_URL=$NEXT_PUBLIC_PHOENIX_URL \
    NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH \
    DATABASE_URL=$DATABASE_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build
RUN rm -f .next/standalone/.env .next/standalone/.env.local .next/standalone/.env.*.local

FROM node:22.14-slim AS runner
WORKDIR /app

# Healthcheck must follow the mount path: with basePath the app only answers
# under the prefix (e.g. /trippack/api/health), so a root probe 404s forever.
ARG NEXT_PUBLIC_BASE_PATH=""
ENV APP_BASE_PATH=$NEXT_PUBLIC_BASE_PATH

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS="--max-old-space-size=384"

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --link --from=builder --chown=1001:1001 /app/public ./public
COPY --link --from=builder --chown=1001:1001 /app/.next/standalone ./
COPY --link --from=builder --chown=1001:1001 /app/.next/static ./.next/static
COPY --link --from=builder --chown=1001:1001 /app/drizzle ./drizzle
COPY --link --from=builder --chown=1001:1001 /app/scripts/db-migrate.mjs ./scripts/db-migrate.mjs
# drizzle-orm is NOT traced into .next/standalone (only postgres is), but the
# migrator needs drizzle-orm/postgres-js/migrator at runtime — copy it in.
COPY --link --from=builder --chown=1001:1001 /app/node_modules/drizzle-orm ./node_modules/drizzle-orm
COPY --link --chown=1001:1001 deploy/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=25s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000'+(process.env.APP_BASE_PATH||'')+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
