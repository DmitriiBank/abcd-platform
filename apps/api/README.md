# ABCD API

NestJS API for the ABCD learning platform.

## What is included

- JWT auth with refresh token rotation
- RBAC for admin-only endpoints
- course, lesson, and access management
- purchase records and Stripe service integration points
- leads intake, admin catalog endpoints, and Telegram notification hooks
- health, readiness, metrics, structured logging, and request correlation IDs

## Setup

```bash
pnpm install
cp .env.example .env
pnpm prisma:generate
pnpm prisma:deploy
pnpm dev
```

The API runs on `http://localhost:3000` by default.

## Main routes

- `GET /api/docs` - Swagger UI
- `GET /health` - liveness probe
- `GET /ready` - readiness probe
- `GET /metrics` - Prometheus metrics
- `POST /api/auth/register` / `POST /api/auth/login`
- `GET /api/courses/:slug`
- `POST /api/leads`

## Scripts

```bash
pnpm dev
pnpm build
pnpm typecheck
pnpm prisma:validate
pnpm prisma:generate
pnpm prisma:deploy
pnpm db:seed
pnpm test
pnpm test:cov
pnpm test:e2e
```

## Notes

- copy values from `.env.example` and replace all placeholder secrets
- `VIDEO_PROVIDER=mock` is suitable only for local development and tests
