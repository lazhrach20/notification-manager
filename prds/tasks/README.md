# Tasks PRDs

Эта папка — для **маленьких PRD** на отдельные фичи/улучшения после основного MVP (`prds/tz_main.md`).

Примеры: admin API для глобальных политик, новый `notificationType`, метрики Prometheus, версионирование политик.

## Как пользоваться

### 1) Создать новый таск (рекомендуемый способ)

Открой новый чат и напиши:

```
/new-task <описание фичи/улучшения>
```

Опционально заголовок:

```
task title: <короткий заголовок>
/new-task <описание фичи/улучшения>
```

Ассистент создаст файл в `prds/tasks/` на основе `prds/tasks/_template.md` и вернёт путь.

### 2) Заполнить секции PRD

Минимально заполни:
- Scope (API / Domain / DB / Tests)
- Acceptance Criteria

### 3) Запустить реализацию через оркестратор

В новом чате:

```
/run-task prds/tasks/<YYYY-MM-DD>_<slug>.md
```

## Примеры имён

- `2026-05-10_admin-global-policies-api.md`
- `2026-05-11_transactional-bypass-quiet-hours.md`
