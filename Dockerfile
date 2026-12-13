# SOURCE: adapted as-is from adopt/bentwnghk-speakAI/Dockerfile (MIT)
# Changes: build args bake live mode (NEXT_PUBLIC_* are build-time in Next),
# migrations (drizzle/) + seed runner (tsx + drizzle-kit) copied into runner so
# the entrypoint can migrate+seed idempotently; exactly ONE node process
# (server.js) — SSE ring + monitor loop are process-local.
FROM node:22-slim AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_MODE=live
ARG NEXT_PUBLIC_API_BASE=""
# Dummy DATABASE_URL only so `next build` page-data collection can import the
# db client (requireDatabaseUrl). NOT copied to runner; no connection at build.
ARG DATABASE_URL=postgresql://build:build@localhost:5432/build_only
ENV NEXT_PUBLIC_API_MODE=$NEXT_PUBLIC_API_MODE \
    NEXT_PUBLIC_API_BASE=$NEXT_PUBLIC_API_BASE \
    DATABASE_URL=$DATABASE_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
RUN apt-get update && apt-get install -y gosu && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
# Migration + idempotent seed tooling (entrypoint only; not served).
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/scripts/db ./scripts/db
COPY --from=builder /app/node_modules/tsx ./node_modules/tsx
COPY --from=builder /app/node_modules/esbuild ./node_modules/esbuild
COPY --from=builder /app/node_modules/@esbuild ./node_modules/@esbuild
COPY --from=builder /app/node_modules/drizzle-kit ./node_modules/drizzle-kit
COPY --from=builder /app/node_modules/drizzle-orm ./node_modules/drizzle-orm
COPY --from=builder /app/node_modules/@drizzle-team ./node_modules/@drizzle-team
COPY --from=builder /app/node_modules/@esbuild-kit ./node_modules/@esbuild-kit
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

ENTRYPOINT ["docker-entrypoint.sh"]
