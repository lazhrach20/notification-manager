# BUG: <Title>

## Summary

Коротко: что сломано в Notification Preferences Service (evaluate, preferences API, quiet hours, policies).

## Environment

- OS:
- Node version:
- PostgreSQL (local / Docker):
- Commit/branch (если известно):

## Steps to reproduce

1. …
2. …
3. …

## Request / payload (if API)

```json
{
  "userId": "",
  "notificationType": "",
  "channel": "",
  "region": "",
  "datetime": ""
}
```

## Expected result

…

## Actual result

…

## Impact / Severity

- Severity: low / medium / high
- Frequency: always / sometimes / rare

## Evidence

- Ошибка/stack trace:
- Log lines (`preferences.updated`, `evaluate.decision`):
- Response body (`decision`, `reason`):

## Suspected area (optional)

- Domain evaluate / quiet hours / policy repository / preferences service:

## Acceptance Criteria (fix)

- AC1: баг больше не воспроизводится по шагам выше
- AC2: добавлен или обновлён тест (T1–T5 style), предотвращающий регрессию
