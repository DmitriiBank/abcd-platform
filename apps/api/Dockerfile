# syntax=docker/dockerfile:1

# Build context must be the repository root:
#   docker build -f apps/api/Dockerfile -t abcd-api .
# Debian slim (bookworm) ships OpenSSL 3, which the Prisma query engine needs.
FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Non-interactive builds: let pnpm run without a TTY.
ENV CI=true
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

# ---- Install + build ----
FROM base AS build
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile
RUN pnpm --filter @abcd/api prisma:generate
RUN pnpm --filter @abcd/api build
# Produce a self-contained, prod-only deployment of the api package.
RUN pnpm --filter @abcd/api deploy --prod --legacy /prod/api
# `pnpm deploy --prod` prunes the generated Prisma client (.prisma); copy it
# back into the deployed pnpm store so @prisma/client resolves at runtime.
RUN set -eux; \
    src="$(find /app/node_modules/.pnpm -type d -path '*@prisma+client*/node_modules/.prisma' | head -1)"; \
    dst="$(find /prod/api/node_modules/.pnpm -type d -path '*@prisma+client*/node_modules' | head -1)"; \
    cp -r "$src" "$dst/.prisma"

# ---- Runtime ----
FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
# Non-root runtime user.
RUN groupadd -r nodejs && useradd -r -g nodejs nestjs
COPY --from=build --chown=nestjs:nodejs /prod/api ./
USER nestjs
EXPOSE 3000
# Container-level liveness check hitting the /health endpoint.
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
