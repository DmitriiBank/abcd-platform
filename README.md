# ABCD Platform

Monorepo for an online learning platform with a public website, admin UI, and a NestJS API.

## Workspace

- `apps/web` - Next.js 15 frontend for the public site and admin pages
- `apps/api` - NestJS 11 API with Prisma and PostgreSQL
- `packages/shared` - shared workspace package

## Core features

- authentication with access and refresh tokens
- course catalog, lessons, and paid access checks
- leads intake and admin lead management
- purchase flow and Stripe integration points
- health, readiness, metrics, and structured logging

## Local development

```bash
pnpm install
pnpm --filter @abcd/api prisma:generate
pnpm --filter @abcd/api dev
pnpm --filter @abcd/web dev
```

Default local ports:

- frontend: `http://localhost:3001`
- backend: `http://localhost:3000`
- swagger: `http://localhost:3000/api/docs`

## Useful commands

```bash
pnpm build
pnpm lint
pnpm --filter @abcd/api typecheck
pnpm --filter @abcd/api test
pnpm --filter @abcd/api test:e2e
pnpm --filter @abcd/api db:seed
```

## Environment

- copy `apps/api/.env.example` to `apps/api/.env`
- set `DATABASE_URL`, JWT secrets, CORS origin, and provider keys before running the API
