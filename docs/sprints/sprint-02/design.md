---
gse:
  type: design
  sprint: 2
  branch: gse/sprint-02/integration
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [REQ-005, REQ-106, REQ-107]
    tested_by: []
    decided_by: [DEC-018]
---

# Design — Sprint 2 (category filter)

Covers TASK-012 (the only structural task this sprint). TASK-007 is tooling config; TASK-010/011 are tests against existing REQs.

## Scope

| Component | Change | Requirements |
|-----------|--------|--------------|
| `src/expense.ts` | add a pure `filterByCategory` helper + `CategoryFilter` type | REQ-005, REQ-107 |
| `src/pages/Home.tsx` | filter state, the `<select>` control, derived list + total, empty message, announcement | REQ-005, REQ-106 |
| `src/Message.tsx` | **reused** (no change) for the polite `role="status"` announcement | REQ-106 |

## Component decomposition

```
                    ┌───────────────────────────┐
                    │  expense.ts (domain, pure)│
                    │  filterByCategory()       │
                    └─────────────▲─────────────┘
                                  │ imports
                    ┌─────────────┴─────────────┐
                    │  pages/Home.tsx           │
                    │  - selected state         │
                    │  - <select> control       │
                    │  - visible = filter(...)  │
                    │  - total = monthTotal(...)│
                    └───────┬───────────┬───────┘
                            │           │
                 imports    │           │ imports
              ┌─────────────▼──┐   ┌────▼─────────────┐
              │ money.ts       │   │ Message.tsx      │
              │ monthTotal()   │   │ role="status"    │
              └────────────────┘   └──────────────────┘
```

- **`expense.ts`** — responsibility: expense domain rules (categories, validation, ids, now filtering). Stable, no React, no storage. (REQ-107)
- **`pages/Home.tsx`** — responsibility: render the dashboard and own the filter selection. Already depends on `money`, `storage`, `Message`.
- **`Message.tsx`** — reused unchanged, exactly as the skipped-rows notice already does.

No circular dependencies: `storage.ts` imports from `expense.ts`; `expense.ts` imports nothing local.

## Shared State

No shared state identified — the filter selection is **local to the dashboard** and must not be shared. By OQ-003 the selection resets to "All" on each visit, so nothing needs to stay consistent across pages or components. (Deliberately not lifted to context or the URL.)

## Interface contracts

```
Interface: expense.ts — filterByCategory  (new, REQ-005 / REQ-107)
─────────────────────────────────────────────────────────────
  filterByCategory<T extends ExpenseDraft>(
    expenses: readonly T[],
    filter: CategoryFilter,
  ): T[]

  - Input:  expenses — any readonly row list (keeps `id` on the way out via the generic)
            filter   — 'all' | one of CATEGORIES
  - Output: the rows whose category matches, in the input order; 'all' returns every row
  - Errors: none — a total, side-effect-free function (never throws)
  - Invariants: never mutates `expenses`; result length <= input length;
                'all' returns a copy with the same rows

  type CategoryFilter = Category | 'all'
```

`Home.tsx` derives everything else; it owns no new exported interface:

```
  selected  useState<CategoryFilter>('all')          // resets per mount (OQ-003)
  visible   = filterByCategory(expenses, selected)   // memo-free: tiny list
  total     = monthTotal(visible, currentMonth())    // total follows the filter (REQ-005 AC3)
  message   = expenses.length === 0 ? 'No expenses yet'
            : visible.length  === 0 ? `No expenses in ${selected}`
            : ''                                     // (REQ-005 AC4/AC5)
```

## Architecture decisions

### DES-006 — Filtering is a pure helper in `expense.ts`

- The rule lives in `filterByCategory` (`expense.ts`), not inline in the component, mirroring `monthTotal` in `money.ts`. No new module (matches the Sprint 1 `newExpenseId` placement rationale).
- **Invariant (RVW-132):** the filter value is only ever produced by a `<select>` whose options derive from `CATEGORIES`; any future non-`<select>` source (URL/query/storage) MUST pass `isCategory()` first.
- **Trace:** REQ-005, REQ-107 · decided_by: —

### DES-007 — The control is a labelled `<select>`; the selection is component state that resets per visit

- Control: a single `<label>`-associated `<select>` with an "All" first option (DEC-018).
- State: `useState<CategoryFilter>('all')` inside `Home` — no context, no URL param (OQ-003: reset each visit).
- **Trace:** REQ-005, REQ-106 · decided_by: [DEC-018] · resolves: OQ-003

### DES-008 — The total is `monthTotal` applied to the visible list; the empty message is derived

- No new total logic: the existing `monthTotal` runs on `visible` (REQ-005 AC3), so list and total can never disagree about scope.
- The empty message distinguishes "nothing stored" from "nothing matches the filter" (REQ-005 AC4/AC5).
- The total line is labelled by scope — **"Total this month"** (RVW-136) — so a filtered list showing older rows above a `0.00 €` total is not read as money missing.
- The announcement is a **permanently-mounted** `role="status"` region whose text updates, defined for every outcome: normal (`Showing {category}: {n} expense(s)`), empty (`No expenses in {category}`), and post-delete (RVW-137). The filter control is hidden while there are no expenses at all (RVW-138).
- **Invariant (RVW-133):** list-shaping (`filterByCategory`, `visible`) never feeds a write — `handleDelete` deletes from the full `expenses` list and carries `report.unreadable` forward (REQ-101 / RVW-039).
- **Trace:** REQ-005 · decided_by: —

## Design validation

```
Design validation — Sprint 2
────────────────────────────
  ✓ Coverage: REQ-005/106/107 each addressed by ≥1 component
  ✓ Circular dependencies: none (storage → expense → (nothing local))
  ✓ Interface completeness: filterByCategory defined; Home's derivation written out
  ✓ Error handling: filterByCategory has no error cases (pure); Home reuses existing Message/save paths
  ✓ Decision records: DES-006..008 (DEC-018 for the control)
  ✓ Consistency: no contradiction with Sprint 1 DES-001..005
```

## Security Notes

> Design-layer security pass — `perspective: security-auditor`, tag `[DESIGN-SECURITY]`.
> ID sequence continues the project-wide run (RVW-132..135). Verdict: surface genuinely minimal —
> no new trust boundary, no MEDIUM/HIGH.

| ID | Sev | Finding | Disposition |
|----|-----|---------|-------------|
| RVW-132 | LOW | `CategoryFilter` is a compile-time type; runtime trust rests on the closed `<select>` | **Invariant recorded (DES-006/007):** the filter value is only ever produced by a `<select>` whose options come from `CATEGORIES`; any future non-`<select>` source (URL/query/storage) MUST pass `isCategory()` first |
| RVW-133 | LOW | Deleting inside a filtered view must not persist the visible subset | **Invariant recorded (DES-008):** list-shaping never feeds a write; `handleDelete` deletes from the full `expenses` list and carries `report.unreadable` forward (REQ-101, RVW-039) |
| RVW-134 | LOW | No new dependency / third-party runtime surface | Positive confirmation — keep "no new dependency this sprint"; `npm audit` at sprint close |
| RVW-135 | LOW | GitHub Pages serves no custom response headers (RVW-018 carry-over) | Informational — host limitation noted; a meta-CSP would be a separate task tracing RVW-018, not smuggled into this sprint |

No new trust boundary: the filter runs on already-loaded, already-validated in-memory rows; no network, no storage write, no new dependency, no secret. Out of scope (unchanged from Sprint 1): auth/authorization, crypto/secrets, injection, SSRF, CSRF, XSS (React text interpolation), logging, rate-limiting — none apply to this local app.

## Inform-tier Decisions

> (Populated by Step 7.)

- `filterByCategory` is generic (`<T extends ExpenseDraft>`) rather than typed to `ExpenseDraft[]`, so the dashboard keeps the optional `id` on each row without importing `storage.ts`.
- The filtered-total line is labelled by scope — **"Total this month"** (REQ-005 AC8 / RVW-136), overriding the earlier note that it would read "Total:" unchanged.
- No `useMemo` on the derived list — the dataset is small and the memo would be noise.
