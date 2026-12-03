---
gse:
  type: produce-report
  sprint: 1
  task: TASK-001
  branch: gse/sprint-01/feat/date-validation
  worktree: .worktrees/sprint-01-feat-date-validation
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-001]
    implements: [REQ-001, REQ-101]
    decided_by: [DEC-009]
---

# Production — TASK-001 — Dates are stored trimmed and validated

## What was produced

One shared ISO-date rule (`isIsoDate`) applied on **both** boundaries:

- **write** — `validateExpense` trims the date and refuses anything that is not a real
  `YYYY-MM-DD` calendar date (message on the date field);
- **read** — `isStoredExpense`/`loadExpenses` trim a padded date (kept) and drop a row whose
  date is still not a real ISO date, so it can never reach the month total unplaced.

Files: `src/expense.ts`, `src/storage.ts`, `tests/expense.test.ts`, `tests/storage.test.ts`.

## Commits (branch `gse/sprint-01/feat/date-validation`)

| Commit | Kind | What |
|--------|------|------|
| `b6e55e9` | test (red) | acceptance checks TST-001/002/003 |
| `2c29e7e` | test | re-add the test replaced by mistake in the red commit |
| `944decf` | feat (green) | the shared `isIsoDate` rule on write and read |
| `b8f43eb` | test | campaign report TCP-001 |

## Test evidence

- `npm run test:run`: **48/48 pass** (7 files) — was 41.
- `npm run lint`: clean. `npm run build`: clean.
- Campaign: `docs/sprints/sprint-01/test-reports/campaign-TASK-001.md`.
- Scope reconciliation: all deltas aligned (REQ-001, REQ-101, DES-002, DEC-009).

## Manual verification (for you)

1. Start the app (ask me and I'll run it for you).
2. On **Add**, type the date `10/11/2026` → a message asks for `YYYY-MM-DD`; nothing is saved.
3. Type `2026-11-10` → it saves and appears on the dashboard.
4. The month total counts it under **November 2026**.

## Inform-tier Decisions (accepted)

- The shared date rule lives in `expense.ts` as one exported function (no new module).
- Validation checks the **real calendar date**, so `2026-13-01` and `2026-02-30` are refused — not just the shape.
- On load, a date with stray spaces is **trimmed and kept** (never dropped), so that expense is not lost.
- Two distinct messages: `Date is required` (empty) vs `Enter the date as YYYY-MM-DD …` (malformed).
