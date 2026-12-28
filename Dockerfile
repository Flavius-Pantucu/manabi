# syntax=docker/dockerfile:1
#
# Manabi: Next.js standalone server, run by Argo CD on flavius-server.
#
#   docker build -t manabi:local --build-arg NEXT_PUBLIC_APP_URL=http://localhost:3000 .
#
# One image runs two ways:
#   app        node server.js                 (default)
#   migrations node scripts/db-migrate.ts     (working dir /migrator, Argo CD PreSync job)

# 24: runs the TypeScript migration script directly, and still ships corepack.
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-trixie-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /app

FROM base AS deps
# pnpm, at the version package.json's "packageManager" pins.
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The commit SHA: next.config.mjs deploymentId.
ARG DEPLOYMENT_ID
# Inlined into the browser bundle, so each environment builds its own image.
ARG NEXT_PUBLIC_APP_ENV
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV DEPLOYMENT_ID=$DEPLOYMENT_ID \
    NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
# lib/db refuses to load without a DATABASE_URL and Better Auth without a secret.
# The build never connects, and neither value reaches the runtime image.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:1/build \
    BETTER_AUTH_SECRET=build-time-placeholder-not-a-real-secret \
    npm run build

# Migration runner: only what scripts/db-migrate.ts imports, at the app's versions.
FROM base AS migrator
WORKDIR /migrator
COPY package.json /tmp/app-package.json
RUN --mount=type=cache,target=/root/.npm node -e " \
      const p = require('/tmp/app-package.json'); \
      const all = { ...p.devDependencies, ...p.dependencies }; \
      require('fs').writeFileSync('package.json', JSON.stringify({ private: true, type: 'module', \
        dependencies: Object.fromEntries(['drizzle-orm', 'pg', 'dotenv'].map((k) => [k, all[k]])) }));" \
 && npm install --omit=dev --no-audit --no-fund --ignore-scripts
COPY drizzle ./drizzle
COPY scripts/db-migrate.ts ./scripts/

FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=migrator /migrator /migrator
USER node
EXPOSE 3000
CMD ["node", "server.js"]
