# Task Report: Демо-фронт для Notification Preferences

**Execution ID:** `2026-05-25-22-10`  
**Task PRD:** `prds/tasks/2026-05-25_demo-preferences-front.md`  
**Status:** Implementation complete (manual verification recommended)

---

## Summary

Greenfield **Next.js demo UI** (`apps/web`, port 3001) on top of the existing NestJS API. All 12 atomic tasks implemented across 5 batches. Backend change limited to **CORS** in `main.ts`.

---

## Delivered

| Area | Deliverable |
|------|-------------|
| **Frontend** | `apps/web` — 3 tabs (Preferences, Evaluate, Reference) |
| **API client** | `lib/api.ts`, `lib/types.ts`, `lib/queries.ts` |
| **Presets** | `lib/presets.ts` — T1–T5 with setup/expected hints |
| **Backend** | CORS for `http://localhost:3001` + `CORS_ORIGIN` |
| **Infra** | `npm run dev:web`, `npm run dev:all`, README «Demo UI» |

---

## Acceptance criteria

| AC | Status | Notes |
|----|--------|-------|
| AC1 | Implemented | UI :3001, three tabs |
| AC2 | Implemented | GET/POST preferences, toasts, loading |
| AC3 | Implemented | Double POST idempotency button |
| AC4 | Implemented | Evaluate form + T1–T5 presets (manual Проверить) |
| AC5 | Implemented | Reference tab static content |
| AC6 | Implemented | CORS in `main.ts` |
| AC7 | Implemented | README Demo UI section |

**Manual verification (API):** completed 2026-05-25 — T1–T5 and CORS preflight passed against running API + seeded DB.

| Check | Result |
|-------|--------|
| T1 defaults | transactional on + usesDefault; marketing off + usesDefault |
| T2 evaluate | marketing → deny/blocked_by_user_preference; transactional → allow |
| T3 quiet hours | marketing_push → blocked_by_quiet_hours; transactional → allow |
| T4 global policy | marketing_sms EU → blocked_by_global_policy |
| T5 idempotency | double POST stable preferences |
| CORS OPTIONS | `Access-Control-Allow-Origin: http://localhost:3001` |

UI smoke test: open http://localhost:3001 after `npm run dev:web`.

---

## How to run

```bash
npm install
cd apps/web && npm install && cd ../..
cp .env.example .env
npm run dev:setup
npm run start:dev    # terminal 1
npm run dev:web      # terminal 2 — http://localhost:3001
```

Or: `npm run dev:all` (after `dev:setup`).

---

## Review notes

- **Stack:** Next.js 14, shadcn/ui, TanStack Query, RHF, native `fetch` — no Axios/Redux/Zustand.
- **Evaluate 404:** UI warns user must load Preferences first (lazy-create on GET only).
- **Presets:** Prefill only; documented in README (not auto-run).
- **T1:** Primarily Preferences tab (GET defaults); Evaluate preset generates new userId.
- **No new backend e2e** — existing API e2e unchanged; CORS should not break tests.

---

## Files touched (high level)

- `apps/web/**` (new)
- `apps/api/src/main.ts` (CORS)
- `package.json` (`dev:web`, `dev:all`, `concurrently`)
- `README.md` (Demo UI)
- `.env.example` (`CORS_ORIGIN`)
