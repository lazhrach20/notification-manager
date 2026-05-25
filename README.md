# Notification Preferences Service

Backend service for managing notification preferences and evaluating whether a notification may be sent (`allow` / `deny` with a machine-readable `reason`).

**Stack:** NestJS, TypeScript, PostgreSQL, Prisma, Jest, Docker Compose, Luxon.

## Локальная разработка (рекомендуется)

**Инфраструктура в Docker, API на хосте** — hot-reload через `nest start --watch`.

```bash
npm install
cp .env.example .env    # DATABASE_URL → 127.0.0.1 (на Windows localhost может не работать)
npm run dev:setup       # Postgres в Docker + migrate + seed
npm run start:dev
```

Или по шагам:

```bash
npm run docker:infra:up    # только PostgreSQL (docker-compose.dev.yml)
npm run db:generate
npm run db:migrate
npm run db:seed
npm run start:dev
```

PowerShell-скрипт (то же самое): `.\scripts\dev-setup.ps1`

| Команда | Назначение |
|---------|------------|
| `npm run docker:infra:up` | Поднять только БД |
| `npm run docker:infra:down` | Остановить БД |
| `npm run docker:infra:logs` | Логи PostgreSQL |
| `npm run dev:setup` | БД + migrate + seed |

API: `http://localhost:3000/api`

Файлы: `docker-compose.dev.yml` (только `db`), `.env` с `DATABASE_URL` на `127.0.0.1:5432`.

## Demo UI

Next.js demo app in `apps/web` (port **3001**) for manual scenarios T1–T5 without Postman.

### Prerequisites

```bash
npm install
cd apps/web && npm install && cd ../..
cp .env.example .env
npm run dev:setup          # Postgres + migrate + seed
```

### Environment

| Variable | Where | Default |
|----------|-------|---------|
| `DATABASE_URL` | root `.env` | `postgresql://...@127.0.0.1:5432/...` |
| `PORT` | root `.env` | `3000` |
| `CORS_ORIGIN` | root `.env` | optional extra origins (comma-separated); `http://localhost:3001` is always allowed |
| `NEXT_PUBLIC_API_URL` | `apps/web/.env.local` | `http://localhost:3000/api` |

Copy `apps/web/.env.local.example` → `apps/web/.env.local` if needed.

### Run

**Two terminals (recommended):**

```bash
npm run start:dev        # API :3000
npm run dev:web          # UI :3001
```

**Or one command** (after `dev:setup`; runs API + web in parallel):

```bash
npm run dev:all
```

Open: **http://localhost:3001** — tabs «Настройки», «Evaluate», «Справка».

### Manual test flow (2–3 min)

Presets on the Evaluate tab **prefill the form only**; click **«Проверить»** yourself after setup steps.

| Step | Tab | Action | Expected |
|------|-----|--------|----------|
| T1 | Настройки | New `userId` → Загрузить | transactional on, marketing off, `usesDefault: true` |
| T2 | Настройки | POST off `marketing_email` | — |
| T2 | Evaluate | `marketing_email` → Проверить | `deny` / `blocked_by_user_preference` |
| T2 | Evaluate | `transactional_email` → Проверить | `allow` / `allowed` |
| T3 | Настройки | Quiet hours 22:00–08:00 Berlin | — |
| T3 | Evaluate | `marketing_push` @ 21:30 UTC | `deny` / `blocked_by_quiet_hours` |
| T3 | Evaluate | `transactional_email` same time | `allow` |
| T4 | Evaluate | preset T4, `user-seed-1` | `deny` / `blocked_by_global_policy` |
| T5 | Настройки | Double POST disable marketing_email | stable GET |
| CORS | DevTools Network | requests to `:3000` | no CORS errors |

Reference tab mirrors seed/precedence rules from this README.

## Quick start (полный стек в Docker)

Production-like образ API + PostgreSQL:

```bash
cp .env.example .env
npm run docker:full:up
```

API: `http://localhost:3000/api`

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users/:id/preferences` | Effective preferences + quiet hours (lazy-creates user) |
| POST | `/api/users/:id/preferences` | Idempotent preference commands |
| POST | `/api/evaluate` | Send/deny decision (always HTTP 200 on business outcome) |

### Update preferences

```json
{
  "commands": [
    { "op": "set_channel", "notificationType": "marketing_email", "channel": "email", "enabled": false }
  ]
}
```

```json
{
  "commands": [
    { "op": "set_quiet_hours", "start": "22:00", "end": "08:00", "timezone": "Europe/Berlin" }
  ]
}
```

### Evaluate

```json
{
  "userId": "user-1",
  "notificationType": "marketing_sms",
  "channel": "sms",
  "region": "EU",
  "datetime": "2026-05-21T12:00:00Z"
}
```

Response example:

```json
{ "decision": "deny", "reason": "blocked_by_global_policy" }
```

## Evaluate precedence

1. Global policy **DENY** for `(notificationType, channel, region)` → `blocked_by_global_policy`
2. User override **off** → `blocked_by_user_preference`
3. Default **off** (no user override) → `blocked_by_default`
4. Quiet hours for non-`transactional_*` types → `blocked_by_quiet_hours`
5. Otherwise → `allow` / `allowed`

**Transactional types:** `notificationType` prefix `transactional_` skips quiet-hours blocking.

**Overnight quiet hours:** when `start > end` (e.g. `22:00`–`08:00`), the window crosses midnight.

**Evaluate user:** must exist (created via preferences API first); otherwise HTTP 404.

## Tests

Unit tests:

```bash
npm test
```

E2e (PostgreSQL via Testcontainers, or set `DATABASE_URL` to an existing test DB):

```bash
npm run test:e2e
```

Scenarios covered: T1 defaults, T2 user change, T3 quiet hours, T4 global policy, T5 idempotency.

## Architecture

```
apps/api/src/
  domain/          # Pure evaluate, quiet hours, merge, commands (no Prisma)
  prisma/          # Repositories
  preferences/     # GET/POST preferences
  evaluate/        # POST /evaluate
  common/          # Logging, exception filter
prisma/            # Schema, migrations, seed
```

Global policies and defaults are loaded from **seed** (`prisma/seed.ts`), not an admin API.

## Production next steps

- **Auth:** JWT/API keys on all endpoints; service-to-service scopes for `evaluate` vs preference writes.
- **Audit:** append-only log of preference changes and policy versions.
- **Policy versioning:** immutable policy records with effective dates instead of seed-only rows.
- **Caching:** cache per-user effective preferences and regional policies with TTL + invalidation on update.
- **Observability:** Prometheus counters e.g. `evaluate_decisions_total{decision,reason}`; redact PII in logs beyond `userId`.
- **SLA:** read replicas for evaluate hot path; circuit breaker when DB slow.

## Seed data

- Defaults: `transactional_email` on, `marketing_email` off, `marketing_sms` on, `marketing_push` on
- Policy: `marketing_sms` + `EU` → DENY
- Sample users: `user-seed-1`, `user-seed-2`
