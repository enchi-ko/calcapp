---
gse:
  id: TCP-002
  type: test-campaign
  sprint: 1
  title: "TASK-005 — strengthen the tests flagged in review"
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-005]
    implements: [REQ-104]
    decided_by: []
---

# Test campaign — TASK-005

- **Command:** `npm run test:run` (Vitest 4, jsdom)
- **Result:** ✅ PASS — 7 files, **41 tests**, 0 failed
  - _(this branch is based on the integration line, which does not yet carry TASK-001's 7 new
    checks; the combined suite at integration is 48 — TASK-001 adds tests, TASK-005 strengthens
    existing ones, so the union is 48)_
- **Lint / build:** clean.

## What was strengthened

| Finding | Before | After |
|---------|--------|-------|
| RVW-8 (`money.test.ts`) | `not.toMatch(/\u00a0|\u202f/)` — tautological: the exact `toBe` above already pinned the character | compares against `Intl.NumberFormat('fr-FR', …)` output and asserts code point `0x20` at the separator — proves the formatter is plain `toFixed` |
| RVW-9 (`App.test.tsx`) | first case rendered the real `<App />` browser router | mounts the shared memory-router helper (`renderAt('/')`) — same routes as the other page tests |
| RVW-10 (`AddExpense.test.tsx`) | asserted the heading and storage only — half the flow unverified | also asserts the new expense appears in the dashboard list and in the month total |
| RVW-12 (`Home.test.tsx`) | redeclared a local `StoredExpense` type | imports the shared `Expense` type from `src/storage` |

RVW-7 (storage wrong-shape coverage) was already closed by the RVW-1 fix — the suite already
covers `{}`, `"hello"`, `"null"`, `42` and `{"expenses": []}`.

## Honesty check (mutation test)

To prove the strengthened checks are not rubber stamps, `formatAmount` was temporarily replaced
with an `Intl` locale formatter. The strengthened `money.test.ts` case (and the three exact-string
cases) **failed** — 4 red — then the code was restored and the suite returned to green. The check
catches the regression it describes.

## Notes

- No production code changed in this task — it is a test-only task (`artefact_type: test`), so
  there is no red→green code cycle; the work *is* the tests.
