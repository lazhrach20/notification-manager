# TASK PRD: Демо-фронт для Notification Preferences

## TL;DR

Витрина для демонстрации ТЗ: вкладка настроек пользователя (GET/POST preferences, quiet hours, идемпотентность), вкладка evaluate с пресетами сценариев T1–T5, вкладка read-only про seed и порядок правил. Без auth и реальной отправки. API: `http://localhost:3000/api`.

## Context

- **Existing behavior**: backend готов — `GET/POST /api/users/:id/preferences`, `POST /api/evaluate`; lazy-create пользователя; seed (дефолты, политика `marketing_sms`+`EU`, `user-seed-1`/`user-seed-2`); e2e T1–T5; README с precedence и примерами payload.
- **Problem**: проверять сценарии только через curl/Postman неудобно для демо и ревью; нужен минимальный UI поверх существующего API.

## Goals

- Дать наглядную демо-витрину для ревьюера/интервью без Postman.
- Показать связку **UI → REST API** в рамках стека шаблона (Next.js App Router, TanStack Query, shadcn/ui).
- Позволить прогнать сценарии T1–T5 вручную за 2–3 минуты с одной страницы.

## Non-goals

- Аутентификация, роли, multi-tenant.
- Редактирование глобальных политик и дефолтов (только seed + read-only справка).
- Реальная отправка уведомлений.
- E2E Playwright/Cypress (достаточно manual test plan).
- Production-ready UI (достаточно аккуратного demo-уровня).

## Scope (Functional)

### Frontend (`apps/web` — новое приложение)

**Стек (обязательно):** Next.js 14+ App Router, Tailwind, shadcn/ui, TanStack Query, React Hook Form. Без Redux/Zustand/Axios в компонентах.

**Конфиг:**

- `NEXT_PUBLIC_API_URL` (default `http://localhost:3000/api`).
- Dev: web на порту **3001** (чтобы не конфликтовать с API :3000).

**Layout:** одна страница с табами (Tabs shadcn) или nested routes — на усмотрение, три раздела:

#### Tab 1 — «Настройки пользователя»

| Элемент | Поведение |
|---------|-----------|
| `userId` | Input + presets: `user-seed-1`, `user-seed-2`, произвольный id (для T1 lazy-create) |
| Загрузить | `GET /users/:id/preferences` → таблица/карточки `preferences[]` (`notificationType`, `channel`, `enabled`, `usesDefault`) |
| Quiet hours | Блок из ответа `quietHours` (или «не задано»); форма RHF: `start`, `end`, `timezone` (пример `Europe/Berlin`) |
| Каналы | Toggle/checkbox по известным парам из ответа + кнопка «Применить» → `POST` с `set_channel` |
| Сохранить quiet hours | `POST` с одной командой `set_quiet_hours` |
| Идемпотентность | Кнопка «Отключить marketing_email дважды» — два последовательных `POST` с одинаковым payload; после — refetch GET, состояние стабильно |
| Ошибки | Toast (Sonner) по `message` из API; loading states на кнопках |

#### Tab 2 — «Evaluate»

Форма RHF: `userId`, `notificationType`, `channel`, `region` (`EU`/`US`), `datetime` (ISO UTC, `datetime-local` → конвертация в ISO).

| Пресет | Действие перед evaluate | Ожидаемый результат |
|--------|-------------------------|---------------------|
| **T1 — дефолты** | Новый `userId` + только GET preferences | `transactional_email` on, `marketing_email` off (`usesDefault: true`) |
| **T2 — user off** | POST `marketing_email`/`email` `enabled: false` | evaluate `marketing_email` → `deny` / `blocked_by_user_preference`; `transactional_email` → `allow` |
| **T3 — quiet hours** | POST quiet hours 22:00–08:00 `Europe/Berlin` | `marketing_push` @ `2026-05-21T21:30:00Z` → `deny` / `blocked_by_quiet_hours`; `transactional_email` @ то же время → `allow` |
| **T4 — global policy** | user существует (GET достаточно) | `marketing_sms` + `EU` @ `2026-05-21T12:00:00Z` → `deny` / `blocked_by_global_policy` |
| **T5 — idempotency** | Двойной POST disable `marketing_email` | Повторный GET без деградации; evaluate согласован с T2 |

Кнопка **«Проверить»** → `POST /evaluate` → badge `allow` (green) / `deny` (red) + текст `reason`. Показать raw JSON ответа (collapsible).

**Важно:** evaluate требует существующего пользователя (404 иначе) — в UI подсказка: «сначала откройте вкладку Настройки и загрузите userId».

#### Tab 3 — «Справка (seed & правила)»

Read-only markdown/карточки (контент из README):

- Seed defaults и политика `marketing_sms` + `EU`.
- Порядок precedence (5 шагов).
- `transactional_*` bypass quiet hours.
- Overnight quiet hours (`start > end`).
- Sample users из seed.

### Backend (минимальные изменения)

| Изменение | Зачем |
|-----------|--------|
| **CORS** в `main.ts` | Разрешить origin `http://localhost:3001` (и env `CORS_ORIGIN`) для браузерных запросов |
| Без новых эндпоинтов | Используем существующий контракт |

### Domain / DB / Tests

- **Без изменений** доменной логики, Prisma и e2e backend (если только CORS — e2e не ломается).

### Infra

- `package.json`: скрипты `dev:web`, опционально `dev:all` (infra + api + web).
- README: секция «Demo UI» — как поднять API + web, переменные окружения.
- Docker Compose для web — **опционально** (не блокер); достаточно `npm run dev` в `apps/web`.

## UX notes

- Пустой state: «Введите userId и нажмите Загрузить».
- После успешного POST preferences — invalidate/refetch Query для GET.
- Evaluate: пресеты подставляют поля формы; user сам жмёт «Проверить» (или auto-run после пресета — на усмотрение, задокументировать в README).

## Acceptance Criteria

- **AC1:** При запущенных API + web открывается UI на `:3001`, три вкладки доступны.
- **AC2:** Tab «Настройки»: GET показывает preferences и quiet hours; POST меняет канал и quiet hours; toast на ошибках.
- **AC3:** Tab «Настройки»: двойной POST `marketing_email` off → стабильный GET (T5 вручную).
- **AC4:** Tab «Evaluate»: все 5 пресетов приводят к ожидаемым `decision`/`reason` (таблица выше) при поднятой БД с seed.
- **AC5:** Tab «Справка» отображает precedence и seed без вызова API.
- **AC6:** CORS: браузерные запросы с `:3001` на `:3000` проходят без network error.
- **AC7:** README обновлён: команды запуска demo UI.

## Test plan (manual)

Предусловие: `npm run dev:setup` + `npm run start:dev` + `npm run dev:web`.

- [ ] **T1:** новый `userId` → GET → transactional on, marketing off, `usesDefault: true`
- [ ] **T2:** POST off `marketing_email` → evaluate marketing → deny; transactional → allow
- [ ] **T3:** POST quiet hours → evaluate marketing_push 21:30 UTC → `blocked_by_quiet_hours`; transactional → allow
- [ ] **T4:** `user-seed-1` → evaluate `marketing_sms` EU → `blocked_by_global_policy`
- [ ] **T5:** двойной POST disable marketing_email → GET стабилен
- [ ] CORS: нет ошибки в DevTools Network на cross-origin
- [ ] Справка: текст совпадает с README (precedence, seed)

## Implementation hints (для оркестратора)

Suggested task order:

1. Scaffold `apps/web` (Next.js, shadcn, Query provider).
2. API client + types из ответов GET preferences / evaluate.
3. CORS в API.
4. Tab Preferences (GET/POST, quiet hours, idempotency button).
5. Tab Evaluate (form + presets).
6. Tab Reference (static).
7. README + npm scripts.

**Запуск:** `/run-task prds/tasks/2026-05-25_demo-preferences-front.md`
