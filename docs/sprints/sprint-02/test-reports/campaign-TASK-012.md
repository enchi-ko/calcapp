---
gse:
  id: TCP-002
  type: test-campaign
  title: "TASK-012 — category filter"
  sprint: 2
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-012]
    implements: [REQ-005, REQ-106, REQ-107]
---

# Test campaign — TASK-012 (category filter)

- **Command:** `npm run test:run` (Vitest + Testing Library + jsdom)
- **Result:** **117 / 117 pass** (11 files)
- **Lint:** clean · **Build** (`tsc -b` + `vite build`): green

## New tests

| File | TSTs | Covers |
|------|------|--------|
| `tests/category-filter.test.tsx` | TST-026..034, 038..040 | the filter's acceptance criteria + accessibility |
| `tests/expense.test.ts` (added) | TST-035..037 | the pure `filterByCategory` helper |
| `tests/policy.test.ts` | TST-041 | domain boundary: `expense.ts` imports neither React nor storage |

Updated (label change, RVW-136): `tests/Home.test.tsx`, `tests/AddExpense.test.tsx`, `tests/scale.test.tsx` — `Total:` → `Total this month:`.

## Code coverage

**Not measurable inside this task workspace (0 %).** The tooling fix that makes per-workspace coverage measurable is **TASK-007**, which is produced but not yet merged into the integration branch this task branched from. The full suite is green regardless; coverage becomes measurable on the feature branch once TASK-007 lands.

## Notes

- One acceptance-test revision (`test:` commit `8133c8c`) fixed test *mechanics* — a selector that became ambiguous with two Food rows, and an empty-state assertion that called a table helper with no table. **No assertion was weakened.**
