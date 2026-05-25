# Bugs

Эта папка — для описаний багов в Notification Preferences Service.

## Как пользоваться

### 1) Создать новый баг (рекомендуемый способ)

Открой новый чат и напиши:

```
/new-bug <описание бага>
```

Опционально заголовок:

```
bug title: <короткий заголовок>
/new-bug <описание бага>
```

Ассистент создаст файл в `prds/bugs/` на основе `prds/bugs/_template.md` и вернёт путь.

### 2) Заполнить детали

Открой созданный файл и дополни:
- Steps to reproduce
- Request payload для `POST /evaluate` или `POST /users/:id/preferences`
- Expected / Actual (`decision`, `reason`)
- Evidence (логи, response body)

### 3) Запустить фикс через оркестратор

В новом чате:

```
/run-bug prds/bugs/<YYYY-MM-DD>_<slug>.md
```

## Примеры имён

- `2026-05-10_evaluate-ignores-global-policy-eu.md`
- `2026-05-11_quiet-hours-timezone-wrong-deny.md`
