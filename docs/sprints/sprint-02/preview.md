---
gse:
  type: preview
  sprint: 2
  branch: gse/sprint-02/integration
  preview_variant: static
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [REQ-005, REQ-106]
    tested_by: []
    decided_by: [DEC-018]
---

# Preview — Sprint 2 (category filter)

Static wireframes for TASK-012. **Not** drawn in the future "calm/sage" style (DEC-019) — that is a separate, later cycle; these sketches show *structure and behaviour* in today's plain styling.

## UI Preview — TASK-012

### State 1 — default ("All")
```
  Dashboard        Add Expense                     ← existing nav

  CalcApp
  Total: 42.50 €

  Filter by category:  [ All ▾ ]                   ← NEW control (DES-007)

  ┌───────────────────────────────────────────┐
  │ Amount    Category    Date         Action  │
  │ 12.00 €   Food        2026-12-01   [Delete]│
  │ 30.50 €   Transport   2026-11-20   [Delete]│
  │  5.00 €   Food        2026-12-03   [Delete]│
  └───────────────────────────────────────────┘
```
Behaviour: unchanged from today — every stored expense, newest first; total = this month (all categories).

### State 2 — filtered to "Food"
```
  Filter by category:  [ Food ▾ ]

  ┌───────────────────────────────────────────┐
  │ 12.00 €   Food        2026-12-01   [Delete]│
  │  5.00 €   Food        2026-12-03   [Delete]│
  └───────────────────────────────────────────┘

  Total: 17.00 €                                   ← this month, Food only (REQ-005 AC3)
```
(The 30.50 € Transport row from November is hidden — the list is all-time, filtered by category.)

### State 3 — a category with nothing
```
  Filter by category:  [ Housing ▾ ]

  No expenses in Housing                           ← list-scoped message (REQ-005 AC4)

  Total: 0.00 €
```

### State 4 — rows exist, but none this month
```
  Filter by category:  [ Leisure ▾ ]

  ┌───────────────────────────────────────────┐
  │  8.00 €   Leisure     2026-11-11   [Delete]│
  └───────────────────────────────────────────┘

  Total: 0.00 €                                    ← older rows listed; month total is 0 (RQ-02)
```

## Interactions

| Action | Result |
|--------|--------|
| Open the dashboard | Filter shows **All**; full list + full month total (= today's behaviour) |
| Choose a category | List narrows to that category; total = that category's month total; announced politely ("Showing Food: 2 expenses") |
| Choose a category with no rows | "No expenses in {category}"; total `0.00 €` |
| Return to **All** | Full list and full month total return |
| Delete a row while filtered | The row is removed and saved; the filter stays on the same category |

## Accessibility (REQ-106)

- The control is a labelled `<select>` (`<label for="category-filter">Filter by category</label>`), keyboard-operable, with a visible focus ring.
- The result is never colour-only (text carries the meaning).
- Changes are announced via a polite `role="status"` live region (same mechanism as the skipped-rows notice).

## Responsive

- The control sits on its own line above the list; at 375px it wraps without horizontal scroll (existing REQ-105 rule).
- The table keeps its existing phone treatment (stacked per-expense cards).

## Out of scope (this sprint)

- The calm/sage visual restyle (DEC-019 → TASK-015..018, a future cycle).
- Remembering the filter across visits (OQ-003 → resets to "All").

## UX Notes

> Step 2.5 — ux-advocate heuristic pass (RVW-136..141). No HIGH.

- **RVW-136 (MEDIUM, H2/H6):** label the total by scope — **"Total this month"**. State 4 shows a non-empty list above `Total: 0.00 €`; the month-vs-all-time split is invisible, and a user could read it as "money is missing".
- **RVW-137 (MEDIUM, WCAG 4.1.3):** define the live-region text for the empty-category and post-delete cases, and state that the region is **permanently mounted** (its text updates, rather than being re-rendered with text inline) — see the inject-after-mount note in `Home.tsx`.
- **RVW-138 (LOW):** hide the filter when there are no expenses at all (a picker above "No expenses yet" is a dead end).
- **RVW-139 (LOW):** the silent reset to "All" on return is accepted (OQ-003); keep the `<select>`'s own value as the visible current filter.
- **RVW-140 (LOW):** fix the total in one position across all four states (above the list, matching current code).
- **RVW-141 (LOW):** pluralise the announcement ("1 expense" / "2 expenses") and consider naming its scope.

## Inform-tier Decisions

> Accepted at preview approval (2026-12-04).

- Wireframes use today's plain styling, not the future calm/sage palette (DEC-019 is a later cycle).
- Sample data: three rows across two categories, one of them in a past month, to exercise the scope split.
- The announcement wording is a proposal ("Showing Food: 2 expenses") — confirm at PRODUCE.

## UX Findings — Disposition

Adopted into the requirements/design at approval: **RVW-136** (label "Total this month" → REQ-005), **RVW-137** (announce every outcome, permanently-mounted region → REQ-106 / DES-008), **RVW-138** (hide the filter when no expenses → DES-008). Folded into PRODUCE: **RVW-140** (one total position — above the list) and **RVW-141** (pluralise the announcement). **RVW-139** accepted as designed (OQ-003).
