---
gse:
  type: requirement
  sprint: 2
  branch: gse/sprint-02/integration
  elicitation_summary: >-
    User: "I would like a filter option by category." Decided in elicitation:
    (1) when a category is chosen the month total follows the shown list
    (Food → Food's total this month); (2) when the chosen category is empty the
    dashboard shows a clear per-category message. Agent reformulation: a control
    on the dashboard that narrows the list to one category (default: all), with a
    month total that follows the selection, a labelled and keyboard-operable
    control, and a per-category empty message.
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    decided_by: []
---

# Requirements — Sprint 2 (category filter)

Sprint goal: *Add a category filter to the dashboard — narrow the expense list to one category (default: all).*

## Scope

Requirements below cover the one code task in the sprint. The other three tasks need no new REQs:

- **TASK-012** (category filter) → REQ-005, REQ-106, REQ-107 (this document).
- **TASK-007** (`config` — coverage/lint see a task workspace) → tooling only, no user-facing requirement.
- **TASK-010** (`test`) → implements the already-defined REQ-002 AC1 (end-to-end retry after a failed save).
- **TASK-011** (`test`) → implements the already-defined REQ-102 AC2 (http-build smoke).

## Functional requirements

### REQ-005 — Filter the dashboard by category

- **Type:** functional
- **Priority:** must
- **Description:** As the app user, I want to narrow the dashboard list to a single category, so that I can review one kind of spending without the rest.
- **Context:** today the dashboard lists every stored expense (`src/pages/Home.tsx`) newest-first, with a month total for the current calendar month (`monthTotal` in `src/money.ts`). The filter narrows both the list and the month total; the existing list/scope split (list = all rows, total = current month) is unchanged.
- **Acceptance criteria:**
  - **AC1 (Given):** the dashboard with the filter on **All** (the default), **when** it renders, **then** every stored expense is listed newest-first and the total is the current-month total of all expenses (unchanged behaviour).
  - **AC2 (Given):** the filter is set to one category, **when** the list renders, **then** only expenses of that category appear.
  - **AC3 (Given):** the filter is set to one category, **when** the total renders, **then** it is the current calendar month's total for that category **only**.
  - **AC4 (Given):** the filter is set to a category with no expenses in the list at all, **when** the list renders, **then** the dashboard shows a message that names the category (e.g. "No expenses in Food" — list scope: the list is all-time, only the total is month-scoped) and the total reads `0.00 €`.
  - **AC5 (Given):** a category has rows, but none dated in the current month, **when** the filter is on that category, **then** the list shows those older rows and the total reads `0.00 €` (no empty message — the list is not empty).
  - **AC6 (Given):** a category filter is active, **when** the user returns the filter to **All**, **then** all expenses and the full month total reappear.
  - **AC7 (Given):** a filtered list shows rows from an earlier month, **when** the total renders, **then** its label names its scope (**"Total this month"**), so the month-only total is not read as the list total (RVW-136).
  - **AC8 (Given):** there are no stored expenses at all, **when** the dashboard renders, **then** the existing "No expenses yet" empty state is shown, whatever the filter is.
  - **AC9 (Given):** a filtered view, **when** the user deletes a row, **then** the row is removed from the list and from storage and the view stays on the same category (no data loss — REQ-101 holds).
- **Open questions:** OQ-002 (control form), OQ-003 (persistence of the selection).
- **Traces:** derives_from: [TASK-012]

## Non-functional requirements

### REQ-106 — The filter is labelled, keyboard-operable and not colour-only

- **Type:** non-functional
- **Category:** usability (accessibility)
- **Priority:** must
- **Description:** The category filter must be usable without a mouse and understandable without colour, consistent with the existing accessibility work (REQ-103, REQ-105).
- **Measurement:** code review + the filter's tests; manual keyboard pass.
- **Acceptance criteria:**
  - The filter control has a programmatic label (an associated `<label>` or `aria-label`) naming it as a category filter.
  - The filter is fully operable by keyboard alone (focusable, changeable, visible `:focus-visible`).
  - The selected state and the filtered result are never conveyed by colour alone (text or icon accompanies any colour).
  - **Given** the filter changes, **when** the list updates, **then** the outcome is announced politely in a **permanently-mounted** `role="status"` region (its text updates; it is never re-rendered with its text inline) — covering the normal case ("Showing Food: 2 expenses", pluralised), the empty case ("No expenses in Housing"), and the case where a delete empties the filtered list (RVW-137).
- **Traces:** derives_from: [TASK-012, REQ-105]

### REQ-107 — The filter logic is a pure, tested helper

- **Type:** non-functional
- **Category:** maintainability
- **Priority:** should
- **Description:** The filtering rule must live in a pure function with its own unit tests (mirroring `monthTotal` in `src/money.ts`), so the behaviour is pinned independently of the rendering.
- **Measurement:** the helper's unit tests; the sprint's 80 % coverage target on changed code (per `test-strategy.md`).
- **Acceptance criteria:**
  - A pure helper selects the expenses for a chosen category (and "all") without touching React or `localStorage`.
  - The helper is covered by unit tests including the boundary cases: "all", a category with rows, and a category with none.
  - Coverage of the changed code is at or above 80 % — verified after TASK-007 (sprint order 1) makes per-task coverage measurable.
- **Traces:** derives_from: [TASK-012, REQ-104]

## User stories (validation)

```
Story: REQ-005 — Filter the dashboard by category
  As the app user,
  I want to narrow the list to one category,
  so that I can review one kind of spending.

  Scenario 1: default (All)
    Given expenses in Food and Transport
    When the dashboard renders
    Then both are listed and the total is the month total of both

  Scenario 2: filtered
    Given expenses in Food and Transport this month
    When I choose Food
    Then only the Food rows are listed
    And the total is the Food month total

  Scenario 3: empty category (list scope — the list is all-time)
    Given no Housing expenses in the list at all
    When I choose Housing
    Then the dashboard says "No expenses in Housing"
    And the total is 0.00 €

  Scenario 5: category with rows only outside this month
    Given a Housing expense from last month, and none this month
    When I choose Housing
    Then the older Housing row is listed
    And the total is 0.00 €

  Scenario 4: back to All
    Given I chose Food
    When I choose All again
    Then every expense is listed and the full month total returns
```

## Requirements validation

```
Requirements Validation — Sprint 2
──────────────────────────────────
  ✓ Completeness: TASK-012 covered by REQ-005/106/107; TASK-007 tooling (no REQ);
    TASK-010 → REQ-002, TASK-011 → REQ-102 (already defined)
  ✓ Testability: every REQ has acceptance criteria
  ✓ Consistency: list scope (all rows) vs total scope (current month) reconciled — RQ-01/RQ-02 applied
  ✓ Traceability: every REQ traces to TASK-012
  ✓ Ambiguity: no unmeasured "fast/easy" terms
  ✓ Duplicates: none
```

## Quality checklist (ISO 25010, Full mode)

| Dimension | Covered? | Reference | Note |
|-----------|----------|-----------|------|
| Usability | Yes | REQ-106 | labelled, keyboard, not colour-only, announced |
| Accessibility | Yes | REQ-106 | tied to REQ-105 patterns (role=status) |
| Maintainability | Yes | REQ-107 | pure helper + unit tests; 80 % coverage target |
| Reliability | Yes | REQ-101 (sprint 1) | delete in a filtered view must not lose data |
| Functionality | Yes | REQ-005 | list + total both narrowed |
| Performance | Acknowledge | — | client-side filter over an in-memory list; the ~1,000-row check (sprint 1) stands; no new speed target (consistent with sprint 1's accepted gap) |
| Security | Acknowledge | — | no new surface: local data, no network, no auth |

## Requirements Quality Pass (Step 7.5)

`requirements-analyst` pass on the draft. Findings and resolutions:

| Tag | Severity | Finding | Resolution |
|-----|----------|---------|------------|
| RQ-01 | HIGH | REQ-005 AC4 empty message was month-worded ("this month") against an all-time list condition | Fixed — message is list-scoped ("No expenses in Food"); the list-vs-total scope is now explicit |
| RQ-02 | MEDIUM | No AC for a category with rows only outside the current month | Fixed — boundary AC + user-story Scenario 5 added |
| RQ-03 | LOW | Self-validation block claimed "no contradictions" | Re-asserted after RQ-01/RQ-02 applied |
| RQ-04 | LOW | REQ-107 AC3 coverage depends on TASK-007 | Ordering made explicit ("verified after TASK-007") |
| RQ-05 | LOW | TASK-012 `implements: []` while REQs are `draft` | Reconciled at approval — TASK-012 `implements: [REQ-005, REQ-106, REQ-107]` |

REQ-106 and REQ-107 reviewed as sound; alignment with PLN-002 confirmed; no new REQ set required.

## Open Questions

- **OQ-002** — What form should the filter control take: a labelled `<select>` (category picker), or a row of toggle buttons/chips?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-005
  - resolved_at: "2026-12-04"
  - resolved_in: REQS
  - answer: "A labelled <select> (dropdown picker) with an 'All' default. Chips were considered but rejected: six chips wrap to two or three lines at 375px and need extra accessibility wiring."
  - answered_by: user
  - confidence: Verified
  - traces: [DEC-018]
- **OQ-003** — Should the chosen category survive navigating away and back (e.g. to Add Expense and return), or reset to "All" on each visit?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-005
  - resolved_at: "2026-12-04"
  - resolved_in: DESIGN
  - answer: "Reset to 'All' on each visit — the selection is component state, not persisted (no URL param, no context). Predictable and free of hidden state."
  - answered_by: user
  - confidence: Verified
  - traces: [DES-007]
