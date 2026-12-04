---
gse:
  type: requirement
  sprint: 1
  branch: gse/sprint-01/integration
  elicitation_summary: >-
    User's words: "Never lose an expense." Reformulation: the top priority for this
    hardening round is data safety — a stored expense must never be silently lost or
    dropped from what the user sees, and any failure (bad date, storage error) must be
    visible instead of silent. Other offered themes (clear error messages, working
    without a secure context, honest tests) were not chosen as top priority but are
    captured below as supporting requirements.
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [PLN-001]
    decided_by: [DEC-005, DEC-006]
---

# Requirements — Sprint 1

> ID convention: REQ-001..REQ-099 for functional requirements, REQ-101..REQ-199
> for non-functional requirements. The `type` field per REQ remains authoritative.

## Functional Requirements

### REQ-001 — Dates are stored trimmed and validated

- **Type:** functional
- **Actor:** person adding an expense
- **Capability:** the stored date is exactly the validated value, and a malformed date is refused
- **Rationale:** today a padded or malformed date is saved and then silently dropped from the month total — an expense that quietly disappears.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the date field contains surrounding spaces, when the expense is added, then the stored date equals the trimmed value.
  2. Given the date is not an ISO date (e.g. `10/11/2026`), when the form is submitted, then it is rejected with a message on the date field and nothing is stored. The field message carries `role="alert"` (one mechanism also satisfies REQ-103).
  3. Given a stored expense with a valid date, when the dashboard shows the month total, then the expense is counted in the month of its date.
- **Traces:** derives_from (TASK-001) | tested_by (TST-001, TST-002, TST-004, TST-011, TST-022, TST-040..043)

### REQ-002 — A failed save never loses the expense silently

- **Type:** functional
- **Actor:** person adding an expense
- **Capability:** when storage fails, the user is told and the typed expense is not silently discarded
- **Rationale:** neither `getItem` nor `setItem` is guarded, so a storage error throws before navigating home and loses the expense with no message.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given storage rejects a write, when the expense is submitted, then the app stays on the form, keeps the typed values, and shows a visible message (the user retries by hand — see DEC-006).
  2. Given storage rejects a read, when the dashboard loads, then it shows the empty state without crashing.
  3. Given storage is unavailable, when the app loads, then no unhandled error is thrown.
- **Traces:** derives_from (TASK-002) | tested_by (TST-005, TST-006, TST-007, TST-010, TST-023)

### REQ-003 — Adding an expense works without a secure context

- **Type:** functional
- **Actor:** person adding an expense
- **Capability:** submit works even when `crypto.randomUUID` is unavailable
- **Rationale:** over plain http `crypto.randomUUID` is undefined, so submit throws.
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given `crypto.randomUUID` is undefined, when an expense is added, then it is stored with a non-empty id.
  2. Given two expenses added this way, then their ids differ.
  3. Given `crypto.randomUUID` is available, then the app still uses it (no regression).
- **Traces:** derives_from (TASK-003) | tested_by (TST-009, TST-016, TST-020)

### REQ-004 — Unknown paths show a friendly error page

- **Type:** functional
- **Actor:** visitor
- **Capability:** an error page with a link home, instead of a blank screen
- **Rationale:** no error boundary is defined, so unknown paths and render errors show a default or blank page.
- **Priority:** Could
- **Acceptance Criteria:**
  1. Given a path that matches no route, when it is opened, then an error page with a link to the dashboard is shown.
  2. Given a render error inside a page, when it occurs, then the same error page is shown.
- **Traces:** derives_from (TASK-004) | tested_by (TST-014, TST-015, TST-019)

## Non-Functional Requirements

### REQ-101 — Reliability: a failed write never loses an expense

- **Type:** non-functional
- **Category:** reliability
- **Metric:** count of expenses silently lost across the REQ-002 failure scenarios
- **Target:** zero silent loss — every write failure is surfaced to the user, and the expense remains recoverable (see the behaviour in REQ-002).
- **Measurement:** tests that simulate a storage failure and malformed stored data; manual check with storage disabled
- **Priority:** Must
- **Acceptance Criteria:**
  1. Across the REQ-002 failure scenarios, no expense is lost without a user-visible signal (zero silent loss).
  2. Malformed stored data never deletes valid rows and never crashes the app.
- **Traces:** derives_from (TASK-002) | tested_by (TST-003, TST-006, TST-008, TST-012)

### REQ-102 — Compatibility: works without a secure context

- **Type:** non-functional
- **Category:** compatibility
- **Metric:** the add flow completes in a non-secure context
- **Target:** the add flow completes over plain http with `crypto.randomUUID` absent and `window.isSecureContext === false`.
- **Measurement:** test with `crypto.randomUUID` stubbed away; run the production preview over http
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given `crypto.randomUUID` is undefined and `window.isSecureContext` is false, when an expense is added, then the add flow completes and the expense is stored.
  2. Given the production build served over http, when an expense is added, then no error is thrown.
- **Traces:** derives_from (TASK-003) | tested_by (TST-009, TST-016)

### REQ-103 — Usability: failures are visible and actionable

- **Type:** non-functional
- **Category:** usability
- **Metric:** presence of a user-visible, role-attributed message on failure
- **Target:** invalid input or a failed operation produces a visible message with `role="alert"` naming the problem; never a silent no-op
- **Measurement:** tests assert the alert appears on the invalid path and on a storage failure
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given an invalid date, when the form is submitted, then an element with `role="alert"` names the date error.
  2. Given a storage failure, when the expense is submitted, then an element with `role="alert"` reports that the save failed.
- **Traces:** derives_from (TASK-002) | tested_by (TST-010, TST-011, TST-012)

### REQ-104 — Maintainability: the tests prove real behaviour

- **Type:** non-functional
- **Category:** maintainability
- **Metric:** presence of real assertions in the flagged tests
- **Target:** no flagged test is tautological or mounts the wrong router; each asserts an observable outcome
- **Measurement:** code review of the flagged tests plus the suite run
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the storage tests, when they run, then a wrong-shape JSON payload is covered (an object, a string, and a row without a date).
  2. Given the page tests, when they render, then they mount the memory-router helper, not the real browser router.
  3. Given the flagged tests, when reviewed, then each asserts a user-visible DOM outcome or a return-value change — no test asserts only that a mock was called.
- **Traces:** derives_from (TASK-005) | tested_by (TST-008, TST-014)

### REQ-105 — Usability & visual: readable, responsive surfaces

- **Type:** non-functional
- **Category:** usability
- **Metric:** layout at narrow widths, readability, and status signalling
- **Target:** the dashboard list and every message are readable at a 375px-wide viewport with no horizontal scroll; status is conveyed by icon + text + colour (never colour alone); text contrast ≥ 4.5:1
- **Measurement:** manual check at 375px and at 200% zoom; contrast check at implementation
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given a 375px-wide viewport, when the dashboard and the add form are shown, then nothing is clipped and there is no horizontal scrolling.
  2. Given the failed-save alert, the invalid-date message and the skipped-entries notice, when each is shown, then it uses an icon plus bold text plus colour — never colour alone.
  3. Given the expense list, when it is shown, then it is presented as a table (amount, category, date, action).
- **Traces:** derives_from (TASK-006) | tested_by (TST-017, TST-018, TST-024)

## Traceability Matrix

| Req ID  | Design | Tests | Status |
|---------|--------|-------|--------|
| REQ-001 | DES-002 | TST-001, TST-002, TST-004, TST-011, TST-022, TST-040..043 | approved |
| REQ-002 | DES-001 | TST-005, TST-006, TST-007, TST-010, TST-023 | approved |
| REQ-003 | DES-003 | TST-009, TST-016, TST-020 | approved |
| REQ-004 | DES-004 | TST-014, TST-015, TST-019 | approved |
| REQ-101 | DES-001, DES-002 | TST-003, TST-006, TST-008, TST-012 | approved |
| REQ-102 | DES-003 | TST-009, TST-016 | approved |
| REQ-103 | DES-001 | TST-010, TST-011, TST-012 | approved |
| REQ-104 | —       | TST-008, TST-014 | approved |
| REQ-105 | DES-005 | TST-017, TST-018, TST-024 | approved |

Task → Requirement coverage: TASK-001→REQ-001, TASK-002→REQ-002/REQ-101, TASK-003→REQ-003/REQ-102, TASK-004→REQ-004, TASK-005→REQ-104.

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | No       | —            | A local, in-browser app with a handful of rows; no performance target needed this round (accepted). |
| Security          | Partial  | REQ-002      | No secret/credential surface (data stays local). Storage-error handling covered by REQ-002. |
| Reliability       | Yes      | REQ-101, REQ-002 | Target + measurement defined. |
| Usability         | Yes      | REQ-103, REQ-002 | Message clarity + alert role defined. |
| Maintainability   | Yes      | REQ-104      | Test honesty covered; no coverage target set (deferred). |
| Accessibility     | Partial  | REQ-103      | Existing `aria-invalid`/alert behaviour; no WCAG target set this round (deferred). |
| Compatibility     | Yes      | REQ-102, REQ-003 | Non-secure context target defined. |

## Open Questions

- **OQ-001** — When a save fails, should the typed expense stay on the form for manual retry, or be held in memory and retried automatically?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-03"
  - resolved_in: REQS
  - answer: "Stay on the form and retry by hand — the app keeps the typed values and shows a message; nothing is held in memory or auto-retried."
  - answered_by: user
  - confidence: Verified
  - traces: [DEC-006]
