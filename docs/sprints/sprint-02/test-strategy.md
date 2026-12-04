---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [REQ-005, REQ-106, REQ-107]
    decided_by: [DEC-018]
---

# Test Strategy — Sprint 2 (category filter)

Carries over `docs/sprints/sprint-01/test-strategy.md`. **What changes:** one new feature (the category filter, REQ-005) with its validation tests; two design invariants (RVW-132/133) worth pinning; accessibility tests for the control (REQ-106); one candidate policy test. **What does not change:** the pyramid, the framework (Vitest + Testing Library + jsdom), the 80 % coverage target on changed code, and the ATDD discipline.

## Test pyramid (web, unchanged)

| Level | Share | This sprint |
|-------|------:|-------------|
| Unit (pure helpers) | 50 % | `filterByCategory` (TST-035..037) |
| Integration (components) | 35 % | Home dashboard states (TST-026..034, 038..040) |
| E2E | 10 % | none new (existing flows still run) |
| Policy | 5 % | candidate: framework-free domain module (TST-041) |

Coverage target: **80 % on changed code** (per config `testing.coverage.minimum: 60` as a floor). Every `must` REQ has at least one test.

## Validation tests (from REQ-005 acceptance criteria)

| TST | Traces | Checks |
|-----|--------|--------|
| TST-026 | REQ-005 AC1 | Default "All": every expense listed newest-first; total = month total of all |
| TST-027 | REQ-005 AC2 | Selecting a category shows only that category's rows |
| TST-028 | REQ-005 AC3 | The month total equals the **filtered** category's current-month total |
| TST-029 | REQ-005 AC4 | Empty category → "No expenses in {category}", total `0.00 €` |
| TST-030 | REQ-005 AC4 (RQ-02) | Rows only outside the current month → rows listed, total `0.00 €` |
| TST-031 | REQ-005 AC5 | Returning to **All** restores the full list + full total |
| TST-032 | REQ-005 AC6 / RVW-138 | No stored expenses → "No expenses yet", and the filter is hidden |
| TST-033 | REQ-005 AC7 / RVW-133 | Delete while filtered removes exactly that row and saves from the **full** list (carrying `unreadable` forward); filter unchanged |
| TST-034 | REQ-005 AC8 / RVW-136 | The total is labelled **"Total this month"** |

## Verification tests (from DESIGN)

| TST | Traces | Checks |
|-----|--------|--------|
| TST-035 | DES-006 | `filterByCategory(rows, 'all')` returns all rows in order, as a copy (never mutates the input) |
| TST-036 | DES-006 | `filterByCategory(rows, category)` returns exactly the matching rows |
| TST-037 | DES-006 | `filterByCategory` preserves each row's `id` (the generic `<T extends ExpenseDraft>`) |

## Accessibility tests (from REQ-106)

| TST | Traces | Checks |
|-----|--------|--------|
| TST-038 | REQ-106 AC1 | The control has a programmatic label naming it as the category filter |
| TST-039 | REQ-106 AC2 | The control is keyboard-operable and has a visible focus ring |
| TST-040 | REQ-106 AC4 / RVW-137 | A **permanently-mounted** `role="status"` region announces normal, empty and post-delete outcomes |

## Candidate policy test (Inform-tier proposal)

| TST | Traces | Enforces |
|-----|--------|----------|
| TST-041 | DES-006, RVW-132 | `src/expense.ts` + `src/money.ts` (the domain modules) import neither React nor `src/storage.ts` — the framework-free boundary. Tool: a **static source scan with a negative control** (no new dependency; the earlier claim of `ts-arch`/`dependency-cruiser` was wrong — RVW-166). **Accepted 2026-12-04.** |

## Test data management

Pure builders (no shared fixtures); `localStorage` cleared between tests (existing `tests/setup.ts`). Filter tests use small in-memory lists, including one row dated in a past month.

## Rationale

ATDD fits: each REQ-005 acceptance criterion is a user-visible behaviour that is cheap to express as a failing test first. The filter logic is pure (fast, deterministic unit tests), and the dashboard interactions map cleanly onto Testing Library. The month-vs-all-time scope split is the highest-risk area (RVW-136/137), so it is covered by explicit tests (TST-028/030/034).

**Alternative considered:** test-after (write the filter, then tests). Excluded: the sprint's whole point is a small, well-understood behaviour where a failing-first test is quick and catches the scope mistakes. *Now:* slightly slower start. *3 months:* no difference. *1 year:* no difference.

**Revisit when:** the filter ever gains persistence (URL/context) — then add tests for the restored-selection path (OQ-003).

## CI

Unchanged: `.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage`, `npm run build` on every push and PR.

## TST implementation check

The deterministic `[TST-COVERAGE]` check (spec §6.5) runs at `--run`/`--evidence`: every TST-NNN above must appear in `tests/`. Declared-but-unimplemented TSTs are reported before DELIVER.
