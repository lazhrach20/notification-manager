# TASK PRD: <Title>

## TL;DR

1–2 предложения: что добавляем к Notification Preferences Service и какую ценность даёт.

## Context

- **Existing behavior**: что уже работает (эндпоинты, доменные правила, модели Prisma).
- **Problem**: что болит / что хотим улучшить.

## Goals

- …

## Non-goals

- …

## Scope (Functional)

- **API (NestJS)**:
  - Endpoints:
  - DTO validation:
  - Evaluate / preferences impact:
  - Error cases:
- **Domain**:
  - Rules / precedence changes:
  - New `notificationType` / `channel` / `reason` codes:
- **DB (Prisma/Postgres)**:
  - Models:
  - Migrations:
  - Indexes/constraints:
- **Tests**:
  - New or updated scenarios (T1–T5 style):
- **Infra (Docker Compose)**:
  - Services/config changes:
- **Observability**:
  - Log events / metrics hooks:

## Acceptance Criteria

- AC1 …
- AC2 …

## Test plan (manual)

- [ ] `GET /users/:id/preferences` — …
- [ ] `POST /evaluate` — …
