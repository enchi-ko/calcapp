---
gse:
  type: produce-report
  sprint: 1
  task: TASK-005
  branch: gse/sprint-01/test/stronger-tests
  worktree: .worktrees/sprint-01-test-stronger-tests
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-005]
    implements: [REQ-104]
    decided_by: []
---

# Production — TASK-005 — Strengthen the tests that prove nothing

## What was produced

A test-only task (`artefact_type: test`) — no production code changed. The flagged tests now
assert real behaviour:

| Finding | Change |
|---------|--------|
| RVW-8 | `money.test.ts` no longer tautological — now compares against an `Intl` locale output and asserts a plain ASCII space (code point `0x20`) |
| RVW-9 | `App.test.tsx` first case mounts the shared memory-router helper, not the real browser router |
| RVW-10 | `AddExpense.test.tsx` also asserts the new expense reaches the dashboard list and the month total |
| RVW-12 | `Home.test.tsx` imports the shared `Expense` type instead of redeclaring a local `StoredExpense` |

RVW-7 (storage wrong-shape coverage) was already closed by the RVW-1 fix.

## Commits (branch `gse/sprint-01/test/stronger-tests`)

| Commit | What |
|--------|------|
| `6d71453` | the strengthened tests (RVW-8/9/10/12) |
| `eece127` | campaign report TCP-002 |

## Test evidence

- `npm run test:run`: **41/41 pass** on this branch. TASK-001 (on its own branch) adds 7 checks, so
  the combined suite at integration is **48** — the union of the two branches, which touch disjoint files.
- `npm run lint` / `npm run build`: clean.
- **Mutation check:** `formatAmount` was temporarily swapped for an `Intl` locale formatter; the
  strengthened `money.test.ts` case failed (4 red), then code restored and the suite returned green.
- Scope reconciliation: all deltas aligned (REQ-104, TASK-005).

## Manual verification (for you)

- The "manual test" for a test task is the test run itself: `npm run test:run` → 41 passed.
- You can also read the campaign: `docs/sprints/sprint-01/test-reports/campaign-TASK-005.md`.

## Inform-tier Decisions (accepted)

- Kept the original test **names** where possible; only assertions/types changed (readable diff).
- Imported the shared `Expense` type — a compile-time strengthening that cannot drift from the real type.
- The temporary mutation check was done as **verification only**, not left in the suite.
