---
gse:
  type: test
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102, REQ-103, REQ-104, REQ-105, DES-001, DES-002, DES-003, DES-004, DES-005]
    decided_by: [DEC-006, DEC-009, DEC-012, DEC-014, DEC-015]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-04"
---

# Test Definitions — Sprint 1

> Test ID convention: TST-001..009 unit, TST-010..019 integration, TST-020..029 E2E,
> TST-030..039 policy, TST-040..043 unit (field-edge checks added by TASK-008). The
> `**Level:**` bullet is authoritative (id ranges are visual convenience only). After the
> specs review (RVW-020..026) the E2E group is relabelled `integration` — no browser runner
> is installed this sprint.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 55% / Integration 40% / Policy 5% — **no browser-E2E layer this sprint** (Playwright not installed; the full-app flows run in jsdom as integration tests, and the one layout check is manual).
- **Coverage target:** 80% on the modules changed this sprint (project minimum is 60%)
- **Framework:** Vitest 4 + Testing Library + jsdom (already installed)
- **Rationale:** three reasons drawn from this project. (1) **Domain** — a local-first, in-browser SPA with no server: risk concentrates in four silent-failure boundaries (validation, persistence, id generation, routing), not in UI breadth, so unit + integration carry the load and a browser layer adds little this sprint. (2) **Must-REQ priorities** — REQ-001, REQ-002, REQ-101 and REQ-104 all say *"never lose data / never let a test lie"*, so each gets a direct acceptance test written **before** the code (ATDD). (3) **Quality gaps** — the ISO-25010 checklist left performance and accessibility deferred/accepted, so there is no perf/a11y suite this round; the effort goes to reliability (REQ-101) and visible-failure usability (REQ-103).
- **Alternative considered:** **test-after** (write the fix, then the tests). *Now:* slightly faster to a first green build. *3 months:* the sprint's whole value is the silent-failure bugs — a test written after the fix tends to mirror the bug's blind spot, so the regression net would be weakest exactly where the sprint invests. *1 year:* uncovered failure paths accumulate and coverage keeps passing while meaning less. Kept **test-first (ATDD)** as the default; test-after stays allowed where a feature traces no REQ with acceptance criteria.
- **Revisit when:** a browser runner (Playwright) is added — it restores a real E2E layer and rebalances the pyramid; a security-sensitive module appears (auth, network, payment); a new HIGH quality gap opens; the app gains a sub-domain; or the project mode changes.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage` and `npm run build` on every push and pull request. Unit, integration and the two policy tests (TST-030/031) run in the same job. Coverage target: 80% on the modules changed this sprint (project minimum 60%) — *currently unverifiable inside a task worktree, see the tooling-gap note below and TASK-007*.
- **Strategy mode:** `testing.strategy: auto` → **acceptance test first** (ATDD) for every code task that traces a REQ with acceptance criteria. Each task starts with its failing acceptance test (committed RED), then the code (GREEN).
- **Convention:** every implemented test references its id literally (`TST-00N`) and carries a `// Traces: REQ-…` comment, so declared TSTs can be cross-checked against the code (no orphan declarations).

## Unit Tests

### TST-001 — validateExpense trims the stored date
- **Implements:** REQ-001 (scenario 1) · **Level:** unit
- Given a draft with date `" 2026-11-10 "`, when validated, then the returned success expense carries `2026-11-10`.
- Edge: date with tabs/newlines; already-clean date unchanged.

### TST-002 — validateExpense rejects a non-ISO date
- **Implements:** REQ-001 (scenario 2) · **Level:** unit
- Given date `"10/11/2026"`, when validated, then it fails with `field: date`; nothing is returned to store.
- Edge: empty date; `"2026-13-01"` (impossible month); `"2026-1-1"` (not zero-padded).

### TST-003 — isStoredExpense rejects a stored row whose date is not ISO (read path)
- **Implements:** REQ-101 (scenario 2), DES-002, DEC-009 · **Level:** unit
- Given a stored row with date `"2026-11-10 "` or `"10/11/2026"`, when loaded, then the row is **not** returned and `skipped` counts it.
- Edge: a valid row alongside an invalid one is kept.

### TST-004 — monthTotal counts a valid expense in the correct month
- **Implements:** REQ-001 (scenario 3) · **Level:** unit
- Given an expense dated `2026-11-10`, when `monthTotal(expenses, '2026-11')`, then it is included; in `2026-12` it is not.

### TST-005 — saveExpenses returns ok on success
- **Implements:** REQ-002, DES-001 · **Level:** unit
- Given storage accepts the write, when saving, then the result is `{ ok: true }` and a subsequent load returns it.

### TST-006 — saveExpenses returns a failure result (never throws) when storage rejects the write
- **Implements:** REQ-002, REQ-101, DES-001 · **Level:** unit
- Given `setItem` throws, when saving, then the result is `{ ok: false, message }` and nothing is thrown.

### TST-007 — loadExpenses never throws on a read error
- **Implements:** REQ-002 (scenario 2, 3) · **Level:** unit
- Given `getItem` throws, when loading, then it returns `{ expenses: [], skipped: 0, unreadable: [], failed: true }` with no exception — a *failed read*, never mistaken for an empty store (DEC-017).

### TST-008 — loadExpenses reports skipped malformed rows
- **Implements:** REQ-101, REQ-104 (scenario 1), DEC-012 · **Level:** unit
- Given a stored array mixing valid rows with rows the guard rejects, when loading, then `expenses` holds the valid rows and `unreadable`/`skipped` hold the rest (preserved on the next write — DEC-017). A **non-array** document (`{}`, `"hello"`, `42`, `null`) is a *failed* read (`failed: true`), not an empty store.

### TST-009 — newExpenseId prefers randomUUID and falls back when absent
- **Implements:** REQ-003, REQ-102, DES-003 · **Level:** unit
- Given `crypto.randomUUID` present → its value is used; given it is undefined → a non-empty id is returned; two fallback ids differ.

### TST-040 — validateExpense amount boundaries
- **Implements:** REQ-001 · **Level:** unit
- Given a draft, when validated, then a small positive amount (`0.01`) is accepted; a non-finite amount (`Infinity`/`-Infinity`/`NaN`) or an empty amount is refused with `field: amount`.
- Note: the rule is `amount > 0` — sub-cent values are accepted this sprint (no cent-precision rule).

### TST-041 — validateExpense category set (exact match)
- **Implements:** REQ-001 · **Enforces:** DEC-015 · **Level:** unit
- Given a draft, when validated, then each of the five `CATEGORIES` values is accepted; a value differing by case (`"food"`) or surrounding spaces (`" Food"`) is refused with `field: category`.

### TST-042 — validateExpense date edges
- **Implements:** REQ-001 · **Level:** unit
- Given a draft, when validated, then a whitespace-only date is refused as **required** (not malformed); a real calendar date is accepted (incl. leap day `2024-02-29`, year ends `2026-01-01`/`2026-12-31`); an impossible leap day (`2025-02-29`) and extra formats (`2026-11-10T00:00:00`, `20261110`) are refused with `field: date`.

### TST-043 — validateExpense field precedence
- **Implements:** REQ-001 · **Level:** unit
- Given several invalid fields at once, when validated, then the amount is reported before the category, and the category before the date.

## Integration Tests

### TST-010 — a failed save keeps the form and shows an alert
- **Implements:** REQ-002 (scenario 1), REQ-103 (scenario 2) · **Level:** integration
- Given storage rejects a write, when the form is submitted, then every typed value (amount, category, date) remains, no navigation occurs, a plain-language `role="alert"` appears, and focus moves to it.

### TST-011 — an invalid date is refused with a linked, focused alert
- **Implements:** REQ-001 (scenario 2), REQ-103 (scenario 1) · **Level:** integration
- Given date `"bad"`, when submitted, then `onAdd` is not called, a `role="alert"` names the date, the field is `aria-invalid` and `aria-describedby` points at the message, and focus moves to the field.

### TST-012 — the dashboard shows the skipped-entries notice when rows were set aside
- **Implements:** REQ-101, DEC-012, DEC-017 · **Level:** integration
- Given stored data with 2 unreadable rows, when the dashboard renders, then the notice (`role="status"`, injected after mount so it announces) appears and states the rows are kept / nothing was deleted; the valid row still shows and is counted in the total.

### TST-013 — the notice is absent when nothing was skipped
- **Implements:** REQ-101 · **Level:** integration
- Given only valid stored rows, when the dashboard renders, then no notice element is present.

### TST-014 — an unknown path renders the friendly error page
- **Implements:** REQ-004 (scenario 1), REQ-104 (scenario 2) · **Level:** integration
- Given route `/nope`, when rendered in the **memory router**, then the error page shows a link to `/`; no blank page. (Exercises the memory-router mount REQ-104 AC2 requires.)

### TST-015 — the error page moves focus and sets the title
- **Implements:** DES-004 (UX HIGH finding), REQ-004 (scenario 2) · **Level:** integration
- Given the error page mounts, then focus is on its heading and `document.title` names it; no raw error/stack text is rendered.

### TST-016 — adding an expense works in a non-secure context
- **Implements:** REQ-003 (scenario 1, 2), REQ-102 (scenario 1) · **Level:** integration
- Given `crypto.randomUUID` is undefined **and `window.isSecureContext === false`**, when the add flow runs, then the expense is stored with a non-empty id and the user lands on the dashboard.

### TST-017 — the expense list renders as a table
- **Implements:** REQ-105 (scenario 3) · **Level:** integration
- Given two expenses, when the dashboard renders, then a table with a header (Amount, Category, Date, Action) and one row per expense is present.

### TST-018 — status is signalled by icon + text, not colour alone, on all three surfaces
- **Implements:** REQ-105 (scenario 2) · **Level:** integration
- Given the **failed-save alert**, the **invalid-date message** and the **skipped-entries notice**, then each contains an icon (`aria-hidden`) and bold text carrying the meaning; none relies on colour alone.

### TST-019 — a render error shows the error page
- **Implements:** REQ-004 (scenario 2) · **Level:** integration
- Given a child route throws during render, then the same error page is shown instead of a blank screen.

### TST-020 — happy path: add an expense and see it in the table and total
- **Implements:** REQ-001, REQ-003 · **Level:** integration (full-app flow in jsdom)
- Fill the form (`42.5`, Food, today) → lands on the dashboard → the expense is a table row → the month total includes it.

### TST-021 — a failed save loses nothing
- **Implements:** REQ-002, REQ-101 · **Level:** integration (full-app flow in jsdom)
- Force a write failure → the form stays with the values and an alert → allow the write → Save again succeeds and the expense appears.

### TST-022 — a bad date never disappears
- **Implements:** REQ-001 · **Level:** integration (full-app flow in jsdom)
- Enter `10/11/2026` → refused with a message → correct to `2026-11-10` → stored and counted in **November 2026**.

### TST-023 — delete with confirmation (regression)
- **Implements:** REQ-002 (no regression) · **Level:** integration (full-app flow in jsdom)
- With `window.confirm` true → the row and the storage entry are removed and the total updates; with false → nothing changes.

### TST-024 — narrow viewport has no horizontal overflow
- **Implements:** REQ-105 (scenario 1) · **Level:** manual (jsdom has no layout engine; no browser runner this sprint)
- At 375px the dashboard and form wrap with no clipped text — checked by hand and recorded in `test-reports/TST-024-manual.md`. Automating it is a candidate task once a browser runner is added.

### TST-025 — the production build served over http has no error (REQ-102 AC2)
- **Implements:** REQ-102 (scenario 2) · **Level:** manual
- Serve the build over plain http, add an expense, and confirm no error is thrown end-to-end (the id fallback covers the secure-context gap). Recorded in `test-reports/TST-025-manual.md`.

## Policy Tests

### TST-030 — no new runtime dependency
- **Enforces:** `package.json` `dependencies` stays exactly `react`, `react-dom`, `react-router`.
- **Source:** DES-005 / DEC-014 (plain CSS, no framework) · **Tool:** a small script/fixture reading `package.json` · **Level:** policy

### TST-031 — no raw error/HTML injection surface
- **Enforces:** no `dangerouslySetInnerHTML` in `src/`; the error page renders no `error.message`/stack.
- **Source:** security RVW-015, RVW-018 · **Tool:** an ESLint rule / grep-based test · **Level:** policy

## Test Data

| Dataset | Purpose | Location |
|---------|---------|----------|
| valid expense | happy-path rows | inline in tests |
| malformed stored rows (`{}`, `"hello"`, bad date) | read-guard / notice | inline in tests |
| throwing storage double | failed-save paths | inline stub in tests |

## Coverage Map

| Requirement | Unit | Integration | Manual | Risk |
|-------------|------|-------------|--------|------|
| REQ-001 | TST-001, TST-002, TST-004, TST-040, TST-041, TST-042, TST-043 | TST-011, TST-022 | — | high |
| REQ-002 | TST-005, TST-006, TST-007 | TST-010, TST-021, TST-023 | — | high |
| REQ-003 | TST-009 | TST-016, TST-020 | — | medium |
| REQ-004 | — | TST-014, TST-015, TST-019 | — | low |
| REQ-101 | TST-003, TST-006, TST-007, TST-008 | TST-012, TST-021 | — | high |
| REQ-102 | TST-009 | TST-016 | TST-025 (http build) | medium |
| REQ-103 | — | TST-010, TST-011, TST-018 | — | high |
| REQ-104 | TST-008 (AC1) | TST-014 (AC2), strengthened suite | — | medium |
| REQ-105 | — | TST-017, TST-018 | TST-024 | medium |

## Notes

- The existing suite (41 tests) stays; new tests extend it. The two HIGH findings from the
  earlier review are already covered by regression tests (RVW-1, RVW-2).
- Test-strategy specs review (RVW-020..026) applied: REQ-104 tracing added (TST-008/014), TST-003
  retraced to the read path, TST-015 retraced to DES-004, TST-016 gains `isSecureContext === false`,
  TST-018 names all three surfaces, the false "E2E" level removed, TST-024 marked manual.
- TST ids must appear literally in the implemented tests so the deterministic TST-coverage check passes.
- **Tooling gap (2026-12-04):** the coverage target cannot be read per task — running `test:coverage`
  inside a task worktree returns 0% because the vitest exclude pattern `.worktrees/**` matches the
  workspace's own files via their absolute path, and eslint does not ignore `.worktrees` either.
  Every `test_evidence.code_coverage` is therefore `null`. Queued as TASK-007.
- **Orphan check (2026-12-04):** the deterministic TST-coverage pass finds 16 of the 26 declared TSTs
  without a literal id in the test code. Most belong to not-yet-produced tasks (TASK-003/004/006) —
  expected. Two belong to the finished TASK-001 — TST-004 (month total) and TST-011 (invalid-date
  alert): the tests exist but do not carry their `TST-00N` tag; add the tags when those files are
  next touched.
- TASK-008 added the field-edge unit checks TST-040..043 (amount boundaries, category exact match under DEC-015, date edges, field precedence). The **on-screen malformed-date** path stays untestable in jsdom (`input[type=date]` blanks an unparseable value) — format rejection is proven at unit level (TST-002, TST-042); TST-011 covers the on-screen *blank-date* alert only.
- TASK-002 added the read-failure/`unreadable` contract (DEC-017): TST-005 now asserts the round-trip, TST-007 asserts a *failed* read, TST-012 asserts the readable row survives, and two cases were added for a rejected delete write and an unreadable store at mount. **TST-021** (end-to-end retry after a failed save) is declared but deferred — the retry half is not yet automated.
