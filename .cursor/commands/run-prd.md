# Command: Run Orchestrator for a PRD

## When to use

Use this command when you want to implement the **Notification Preferences Service** PRD end-to-end using the Orchestrator skill. The Orchestrator will analyse the PRD, scan the codebase, produce a plan, decompose it into atomic tasks, delegate them to subagents, run a review loop, and produce a final report — all without writing code itself.

---

## How to start

Open a **new chat** in Cursor (important: fresh context = fewer tokens consumed), then type one of the following:

```
/run-prd prds/tz_main.md
```

```
orchestrate prds/tz_main.md
```

```
run orchestrator for prds/tz_main.md
```

Replace the path with the PRD you want to execute.

---

## What the Orchestrator will do

It will **ask for your confirmation only between phases** (after each phase completes, before the next one). You can type:
- `yes` — run the next phase
- `no` / `abort` — stop execution (state is saved, you can resume later)

**Phase 5 (Implementation)** is an exception: after you confirm entering it, **all tasks run back-to-back** without per-batch or per-task prompts. The next question appears only when Phase 5 finishes (`Proceed to Phase 6 — Review?`).

---

## Execution phases (in order)

| # | Phase | Model | What happens |
|---|-------|-------|--------------|
| 1 | PRD Analysis | fast | Extracts features, constraints, acceptance criteria |
| 2 | Codebase Scan | fast | Maps existing files, modules, services |
| 3 | Planning | default | High-level architecture and layer ordering |
| 4 | Decomposition | default | Atomic task list with model assignment |
| 5 | Implementation | fast / default | All tasks executed in dependency order, no stops between tasks |
| 6 | Review | fast (readonly) | Quality check per domain, up to 3 retries |
| 7 | Report | fast | Summary written to `.execution/<id>/report.md` |

---

## Resuming a paused execution

If the Orchestrator was interrupted, start a new chat and use the same command:

```
/run-prd prds/tz_main.md
```

The Orchestrator will detect the existing `.execution/<timestamp>/context.json` and offer to resume from where it stopped. Completed phases and tasks are never re-executed.

---

## Execution state files

All state lives under `.execution/`:

```
.execution/
  2026-04-11-14-30/
    context.json    ← live execution state (read by orchestrator on resume)
    report.md       ← written at the end of Phase 7
```

You can inspect `context.json` at any time to see which tasks are completed, failed, or pending.

---

## Tips

- If a task is marked `failed` after 3 retries, the Orchestrator will note it in the report and continue. Fix it manually afterward.
- The `signal: 42` field in `context.json` confirms the file was created by the Orchestrator and not edited manually.
