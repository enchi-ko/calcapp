---
gse:
  id: TCP-001
  type: test-campaign
  sprint: 1
  title: "TASK-001 — date validation and the read-path guard"
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-001]
    implements: [REQ-001, REQ-101]
    decided_by: [DEC-009]
---

# Test campaign — TASK-001

- **Command:** `npm run test:run` (Vitest 4, jsdom)
- **Result:** ✅ PASS — 7 files, **48 tests**, 0 failed (was 41)
- **Duration:** ~5.6 s

## Acceptance checks (REQ-001 / REQ-101)

| Check | Scenario | Result |
|-------|----------|--------|
| TST-001 | `" 2026-11-10 "` is stored trimmed | ✅ |
| TST-002 | `10/11/2026`, `2026-13-01`, `2026-1-1`, text, `2026-02-30` are refused with a date message | ✅ (5 cases) |
| TST-003 | on load, a padded date is trimmed and kept; a non-ISO date is dropped | ✅ |

## Regression

- The existing 41 tests still pass — no behaviour was weakened.
- The `keeps a valid draft that carries no id` test, replaced by mistake in the red commit,
  was restored in commit `2c29e7e`.

## Coverage

- Not measured in this run (per-task runs do not enable coverage). Run `/gse:tests --coverage`
  at sprint end; the target is 80% on the changed files.

## Notes

- The date rule now lives in one exported function (`isIsoDate`) used by both `validateExpense`
  (write) and `isStoredExpense` (read) — DES-002 / DEC-009, closing the security finding RVW-014.
