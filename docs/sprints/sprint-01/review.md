---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  status: draft
  created: "2026-12-03"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001]
    implements: []
    tested_by: []
---

# Review — Sprint 1

> RVW ids continue the project sequence (`docs/review.md` used RVW-1..RVW-13; the design
> security pass used RVW-014..RVW-019). This file collects review findings produced during
> Sprint 1. `/gse:review` appends its own sections below.

## TESTS strategy — specs review (tag `[TST-SPEC]`, perspective: test-strategist)

| ID | Severity | Location | Finding | Status |
|----|----------|----------|---------|--------|
| RVW-020 | MEDIUM | test-strategy.md | REQ-104 (`must`) had no TST tracing it; coverage row cited unrelated policy tests. | resolved — REQ-104 now traced to TST-008 (AC1) and TST-014 (AC2) |
| RVW-021 | MEDIUM | test-strategy.md §TST-024 | TST-024 ("no horizontal overflow at 375px") declared `e2e` but jsdom has no layout engine → not automatable. | resolved — relabelled `manual` |
| RVW-022 | MEDIUM | test-strategy.md | The `e2e` level (TST-020..023) contradicted "browser E2E out of scope"; the pyramid E2E slot was illusory. | resolved — relabelled `integration` (full-app in jsdom); pyramid target adjusted |
| RVW-023 | LOW | test-strategy.md §TST-003 | TST-003 traced REQ-001, but the read-path guard is DES-002/DEC-009, not a REQ-001 AC. | resolved — retraced to REQ-101, DES-002, DEC-009 |
| RVW-024 | LOW | test-strategy.md §TST-015 | Focus/title assertions traced to REQ-004 AC2, which only requires "the same error page is shown". | resolved — retraced to DES-004 (UX HIGH) |
| RVW-025 | LOW | test-strategy.md §TST-016 | REQ-102 AC2 uncovered; TST-016 omitted the `window.isSecureContext === false` condition. | resolved — condition added; AC2 marked a manual http check in the coverage map |
| RVW-026 | LOW | test-strategy.md §TST-018 | AC2 names three surfaces; TST-018 asserted only two. | resolved — TST-018 now names all three |

No HIGH findings. All MEDIUM and LOW findings were resolved before the strategy was finalised
(the specs review runs at TESTS time, ahead of `/gse:review`).

## TASK-008 — field-edge tests (branch `gse/sprint-01/test/field-coverage`)

> Review execution: **isolated**. Perspectives run as separate sub-agents: `test-strategist`
> (IMPL tier), `code-reviewer`, `devil-advocate` (P16). Scope note: the diff is **test-only**
> (3 test files) — the security, architecture and UX perspectives are Not Applicable (no
> production code, no UI, no architecture change) and were not spawned. Reviewers used local
> ids RVW-030..055; they are merged/deduplicated here as RVW-027 onward.
> Diff: `tests/expense.test.ts` (+70), `tests/ExpenseForm.test.tsx` (+16), `tests/money.test.ts` (title).

| ID | Sev | Perspective | Location | Finding | Status |
|----|-----|-------------|----------|---------|--------|
| RVW-027 | HIGH | devil-advocate +test-strategist +code-reviewer | `tests/ExpenseForm.test.tsx` | The screen check tagged `TST-011` never exercises the malformed-date path: jsdom sanitises `input[type=date]` (`'2026-13-01'` → `''`), so it re-tests the already-covered empty-date branch and mis-traces REQ-001 scenario 2. Its declared assertions (`aria-describedby` link, focus) are absent — and unachievable without source changes. | fixed |
| RVW-028 | MEDIUM | test-strategist + devil-advocate | `tests/expense.test.ts` | The ~19 new field-edge checks are undeclared — no `TST-` id, absent from `test-strategy.md` and its coverage map — a traceability gap on a `Must` REQ. | fixed |
| RVW-029 | MEDIUM | devil-advocate | `tests/expense.test.ts` | The `'food'` / `' Food'` rejection asserts an **undecided** rule (TASK-008 states it must be decided before coding). `isCategory` is shared with the storage read guard, so the rule has data-visibility effects; the UI `<select>` makes it unreachable. | fixed |
| RVW-030 | MEDIUM | code-reviewer + test-strategist | `tests/expense.test.ts` | `%j` JSON-stringifies `Infinity`/`-Infinity`/`NaN` all to `null`, so the three parameterised cases render as one identical test name — a failure points to no specific input. | fixed |
| RVW-031 | MEDIUM | code-reviewer | `tests/expense.test.ts` | The reject-assertion block (`ok` false + `field`) is duplicated five times; extract one local helper. | fixed |
| RVW-032 | MEDIUM | devil-advocate | `.gse/backlog.yaml` | The `69/69 (+21 field-edge checks)` evidence is presented as validation but proves only that the checks agree with the code (one duplicate, one undecided-rule check); `code_coverage: null`. REQ-104 is not discharged by a pass count. | fixed |
| RVW-033 | MEDIUM | devil-advocate | `.gse/backlog.yaml` (TASK-008) | TASK-008's `acceptance_criteria` still lists the deferred id / non-text-row edges while the evidence summary does not flag the shortfall — the artefact set contradicts itself. | fixed |
| RVW-034 | LOW | test-strategist | `tests/expense.test.ts` | "accepts the smallest positive amount (0.01)" overclaims — `validateExpense` accepts any finite `amount > 0`; the true lower boundary is untested and undecided. | fixed |
| RVW-035 | LOW | devil-advocate | `tests/expense.test.ts` | Tautology: the category-acceptance table feeds `CATEGORIES` back into `isCategory` (`CATEGORIES.includes`); the order check and the `/required/i` message check pin unspecified implementation detail. | fixed |
| RVW-036 | LOW | code-reviewer | `tests/expense.test.ts` | Mixed assertion targets (`field` vs `message`) and styles (`toEqual` vs `.ok`) within the same file. | fixed |
| RVW-037 | LOW | code-reviewer | `tests/expense.test.ts` | Repeated literal fixtures (`{ amount: 1, category: 'Food', date: '2026-11-10' }`) — hoist a shared base / `makeDraft` helper. | fixed |
| RVW-038 | LOW | code-reviewer | `tests/expense.test.ts` | The `0.01` test's whole-object `toEqual` couples the amount boundary to the category/date echo. | fixed |

**Suggestions (HIGH + MEDIUM):**
- **RVW-027** — rename the check to what it proves (empty-date → alert + marked field) and drop the `TST-011` label; or drive the malformed path where the raw string survives. If REQ-103's `aria-describedby`/focus contract is wanted at form level, raise it as its own finding against the source, not the test.
- **RVW-028** — declare the new checks as `TST-0NN` entries in `test-strategy.md` (unit range) with matching coverage-map rows, and tag each `it` literally; or map each to the declared TST whose edge it strengthens.
- **RVW-029** — resolve the category case/space question with a Gate + `DEC-NNN` **before** keeping the assertion; prefer testing the read-path consequence (a stored `'food'` row) over the unreachable write path.
- **RVW-030** — switch `%j` to `%s` or pass explicit labels so each case is identifiable.
- **RVW-031** — add a local `expectRejected(input, field)` helper and call it from each rejection test.
- **RVW-032 / RVW-033** — restate the evidence honestly ("N checks pass; coverage unmeasured — TASK-007") and narrow TASK-008's acceptance criteria to the delivered scope, moving the deferred read-guard edges to an explicit follow-up.

**Net:** REQ-001's format rejection is genuinely covered at unit level; the *on-screen* malformed-date claim is not delivered, and the change adds undeclared checks that the deterministic TST-coverage pass cannot see.

**Fix pass (2026-12-04) — all 12 findings fixed:**
- **RVW-027** — the duplicate screen test was removed; the existing blank-date test now carries an honest `TST-011` comment naming the jsdom limitation and the unimplemented `aria-describedby`/focus gap.
- **RVW-028** — the checks are declared as TST-040..043 in `test-strategy.md` (with coverage-map rows) and each `it` carries its id literally.
- **RVW-029** — decided in **DEC-015** (exact category match, case/space variants refused); the test references it.
- **RVW-030** — `%j` → `%s` so `Infinity`/`NaN` are identifiable.
- **RVW-031** — a local `expectRejected(input, field)` helper replaces the five copies.
- **RVW-032 / RVW-033** — the evidence and acceptance criteria are restated to the delivered scope (coverage unmeasured — TASK-007).
- **RVW-034..038** — test renamed honestly, category table uses a literal list (no longer a mirror), a shared `validDraft`, and comments marking the deliberate choices.

## TASK-002 — storage guard (branch `gse/sprint-01/feat/storage-guard`)

> Review execution: **isolated**. All six perspectives run as separate sub-agents (`code-reviewer`,
> `security-auditor`, `requirements-analyst`, `architect`, `test-strategist`, `ux-advocate`), plus
> `devil-advocate` (P16). Reviewer-local ids RVW-060..126 merged/deduplicated here as RVW-039 onward.
> Diff: `src/storage.ts`, `src/pages/AddExpense.tsx`, `src/pages/Home.tsx` + 4 test files. 78/78 green.

| ID | Sev | Perspective(s) | Location | Finding | Status |
|----|-----|----------------|----------|---------|--------|
| RVW-039 | HIGH | devil-advocate + code-reviewer + requirements-analyst + security-auditor + architect | `src/storage.ts`, `src/pages/AddExpense.tsx`, `src/pages/Home.tsx` | **Write-back over a fail-soft / filtered read silently destroys stored rows.** `loadExpenses` collapses a read error, corrupt JSON and a non-array to `{expenses:[],skipped:0}` — indistinguishable from empty. The add (`saveExpenses([...loadExpenses().expenses, …])`) and delete (`saveExpenses(remaining)`) paths then write back only the readable rows, permanently discarding the rest. A transient read failure therefore loses *all* valid rows with no signal — exactly the silent loss REQ-101 AC1 forbids. The notice's "**nothing was deleted**" is false on the next action. | fixed |
| RVW-040 | MEDIUM | code-reviewer + security-auditor + architect + test-strategist + devil-advocate | `src/pages/Home.tsx` (handleDelete) | The delete path ignores the new `SaveResult` and then `setExpenses(remaining)` unconditionally — a rejected write silently desyncs UI (row gone) and storage (row still there); it reappears on reload. The one caller that reads a value it drops. | fixed |
| RVW-041 | MEDIUM | code-reviewer + architect + UX + devil-advocate | `src/storage.ts` (loadExpenses) | Corrupt JSON and non-array payloads collapse to `skipped: 0`, so a store full of real (unreadable) data renders as the plain "No expenses yet" with **no notice** — the same "invisible drop" DEC-012 exists to prevent, left uncovered. | fixed |
| RVW-042 | MEDIUM | ux-advocate + devil-advocate | `src/storage.ts` → `src/pages/AddExpense.tsx` | The failed-save copy ("Could not save the expense — storage is unavailable.") **contradicts the approved preview**, which banned "storage" jargon and specified a reassurance + retry ("…Your entry is still here — try Save again."). Not delivered, and the drop is unrecorded. | fixed |
| RVW-043 | MEDIUM | ux-advocate + requirements-analyst + code-reviewer + devil-advocate | `src/pages/AddExpense.tsx`, `tests/AddExpense.test.tsx` | **Declared-vs-delivered drift (repeat of RVW-027):** TST-010 declares "focus is on the message"; neither the code (no ref/`.focus()`) nor the test does it. A green suite cited as proof of a behaviour it cannot see. | fixed |
| RVW-044 | MEDIUM | ux-advocate | `src/pages/AddExpense.tsx` | The error is never cleared, so a **second identical failure** does not re-fire `role="alert"` (same string → no DOM change) — the retry is announced to no one. | fixed |
| RVW-045 | MEDIUM | ux-advocate | `src/pages/Home.tsx` | The skipped notice is mounted **with its text already inside** (`useState` initializer), so `role="status"` is typically **not announced** (live regions announce *changes*). The role is right; the timing is wrong. | fixed |
| RVW-046 | MEDIUM | test-strategist + devil-advocate | `tests/Home.test.tsx` (TST-012) | TST-012 asserts only the notice string; it never proves the **valid rows survived** (or the total). A regression reporting a skip but dropping all rows would pass. | fixed |
| RVW-047 | MEDIUM | test-strategist + requirements-analyst | `tests/Home.test.tsx` | REQ-002 AC2/AC3 ("dashboard shows the empty state / app doesn't crash when storage is unavailable") are covered only by the unit `TST-007`, never at the component mount the AC names. | fixed |
| RVW-048 | MEDIUM | requirements-analyst | `docs/sprints/sprint-01/reqs.md` | Every REQ still shows `tested_by (—)` and the Traceability Matrix "Tests" column is blank — the REQ→TST links exist only on the test side (P6 gap; DELIVER reads this matrix). | fixed |
| RVW-049 | LOW | security-auditor | `src/storage.ts` | `isStoredExpense` validates only known fields but the spread carries **extra own properties** (incl. a `__proto__` own key) into the list and back to storage — defence-in-depth; no live exploit. | fixed |
| RVW-050 | LOW | test-strategist + devil-advocate | `tests/storage.test.ts`, `tests/AddExpense.test.tsx` | Failure-message assertions only match `/save/i` against a mock that throws `"quota exceeded"` — the "fixed string, never the raw exception" contract (RVW-015) has no real assertion. | fixed |
| RVW-051 | LOW | test-strategist | `tests/*` | Declared TST scenarios are only partially implemented: TST-005's round-trip, TST-012's "2 unreadable rows" (plural branch), TST-008's "non-array counted". Strategy overstates the suite. | fixed |
| RVW-052 | LOW | code-reviewer | `tests/storage.test.ts`, `tests/AddExpense.test.tsx` | The failure-double (`setItem`/`getItem` spy-throws) is copy-pasted in three places; the per-test `mockRestore()` calls are redundant (`setup.ts` restores globally). | fixed |
| RVW-053 | LOW | code-reviewer | `src/storage.ts` | The `saveExpenses` `try` wraps `JSON.stringify` too, so a serialisation error is reported as "storage is unavailable" — misleading. | fixed |
| RVW-054 | LOW | ux-advocate | `src/pages/Home.tsx` | When every stored row is unreadable, the notice ("nothing was deleted") and "No expenses yet" render together and contradict each other. | fixed |
| RVW-055 | LOW | requirements-analyst | `test-strategy.md`, `src/pages/Home.tsx` | TST-012 is traced to REQ-103 (whose target demands `role="alert"`) but the notice uses `role="status"`; the notice is really a REQ-105/101 surface. | fixed |
| RVW-056 | LOW | requirements-analyst | `tests/AddExpense.test.tsx` | TST-010 asserts only the Amount field is kept; AC1 says "the typed values" (plural) — Category/Date retention unasserted. | fixed |
| RVW-057 | LOW | requirements-analyst | `tests/AddExpense.test.tsx` | TST-021 (the end-to-end "allow the write → save again succeeds") is declared but unimplemented — the recovery half of AC1 is unproven. | fixed |
| RVW-058 | LOW | architect | `src/pages/Home.tsx`, `design.md` | The frozen `report` + mutable `expenses` is a source-of-truth split not captured in the design's Shared State table (or a comment). | fixed |
| RVW-059 | LOW | architect | `design.md`, `.gse/decisions.md` | Stale contracts: DES-001/DEC-008 still say `loadExpenses … returns []`; the `validateExpense` success variant is documented as `expense` but ships as `value`. | fixed |
| RVW-060 | LOW | architect | `src/storage.ts` | `saveExpenses` serialises whatever it is given (validation is the caller's responsibility); the concrete `readonly Expense[]` signature lives only in prose. | fixed |
| RVW-061 | LOW | devil-advocate | git history | The RED acceptance checks (TST-005..008/010/012/013) landed inside a `gse(pause)` checkpoint commit, not a `test:` commit; the one `test:` commit adds an already-passing case. | fixed |

**Top actions (HIGH + MEDIUM):**
- **RVW-039 (HIGH)** — stop deriving a write from a read that may have failed. Give `loadExpenses` a distinguishable read-failure signal and refuse the add/delete write on it; and either preserve the unreadable rows across writes or change the notice to the truth. **This is the whole point of the sprint.**
- **RVW-040** — check the delete `SaveResult`; keep the row and show an alert on failure.
- **RVW-041** — decide what `skipped` means for a corrupt/non-array store (surface it, or record the choice in a DEC).
- **RVW-042** — restore the approved preview copy (no "storage" jargon; keep the reassurance + retry).
- **RVW-043 / RVW-046 / RVW-047** — close the declared-vs-delivered test gaps (focus; rows-survived; AC2/AC3 at the UI).
- **RVW-044 / RVW-045** — clear the error per attempt (re-announce) and inject the notice after mount (so it announces).
- **RVW-048** — populate REQ `tested_by` + the matrix Tests column.

**Net:** the throw-on-save headline of REQ-002 is met and the result-value idiom is clean. But the fail-soft read plus a read-modify-write reintroduces the exact **silent loss** the sprint exists to remove (RVW-039), the "nothing was deleted" notice is not yet true (RVW-039/041), and a green suite is cited for focus/notice behaviour it does not check (RVW-043/046). Fix before DELIVER.

**Fix pass (2026-12-04) — all 21 findings addressed:**
- **RVW-039 (HIGH)** — `loadExpenses` now returns `{ expenses, skipped, unreadable, failed }`; a failed read or corrupt/non-array document is `failed: true`, and callers refuse to write on it. Every write carries `unreadable` forward, so rows the guard rejected can never be destroyed. Decided in **DEC-017** ("never lose"). The notice is now true.
- **RVW-040** — `handleDelete` checks the `SaveResult`; on failure the row is kept and a `role="alert"` is shown.
- **RVW-041** — a corrupt/non-array store is a *failed read* (not an empty store) and surfaces a notice.
- **RVW-042** — the failed-save copy is plain and reassuring: "Your browser couldn't save this right now. Your entry is still here — try again."
- **RVW-043 / RVW-046 / RVW-047** — the failed-save alert now focuses; TST-012 asserts the readable row survives + the total; a new test mounts the dashboard with storage unavailable.
- **RVW-044 / RVW-045** — the alert remounts on repeat (re-announced); the notice is injected after mount (announced).
- **RVW-048** — every REQ now carries `tested_by` and the Traceability Matrix "Tests" column is populated.
- **RVW-049..061** — rows are projected to known fields (strips `__proto__`/extra props), message assertions pin the copy, the failure mocks are centralised, the `try` scopes are narrowed, TST-012 is retraced to REQ-101, TST-010 asserts all typed values, TST-021's deferral is recorded, and the design/strategy contracts are updated. (RVW-061 — history rewrite — is accepted as-is; the RED state is genuine.)

## TASK-003 / TASK-004 / TASK-006 — ids, error page, UI polish

> Review execution: **isolated**. Four perspectives (code-reviewer, test-strategist, ux-advocate,
> devil-advocate) over the three branch diffs. Reviewer-local ids merged/deduplicated here as RVW-062 onward.
> No HIGH findings.

| ID | Sev | Perspective(s) | Location | Finding | Status |
|----|-----|----------------|----------|---------|--------|
| RVW-062 | MEDIUM | code + ux + devil | `src/pages/ErrorPage.tsx` | The error page sets `document.title` but nothing restores it, so the tab keeps "Something went wrong" after the user recovers (WCAG 2.4.2). | fixed |
| RVW-063 | MEDIUM | ux | `src/pages/Home.tsx` | Every row's Delete button had the same accessible name ("Delete"), indistinguishable for screen-reader/voice users. | fixed |
| RVW-064 | MEDIUM | ux | `src/App.css` | Narrow screens kept a dense 4-column table; the approved preview committed to **stacking into cards** at narrow widths. | fixed |
| RVW-065 | MEDIUM | code | `ExpenseForm/AddExpense/Home` | The icon + bold + colour message markup was copy-pasted in three components. | fixed |
| RVW-066 | MEDIUM | devil + test | `tests/App.test.tsx` | TST-019 re-declared the router (did not prove the app's wiring) and never asserted the thrown message/stack was absent. | fixed |
| RVW-067 | MEDIUM | test | `test-reports/` | REQ-105 AC1 (375px) was claimed as covered by a manual TST-024 that was never recorded. | fixed (recorded — see below) |
| RVW-068 | LOW | test + devil | `tests/*` | TST-018 asserted element presence, not that the icon/bold carry the message. | fixed |
| RVW-069 | LOW | devil | `tests/App.test.tsx` | TST-015's "no error details" regex was near-vacuous on a path with no error. | fixed |
| RVW-070 | LOW | test + devil | `tests/expense.test.ts` | TST-009's fallback assertion was probabilistic and format-blind. | fixed |
| RVW-071 | LOW | test + devil | `tests/AddExpense.test.tsx` | TST-016 stubbed an inert `isSecureContext` and cleaned up inside the test body. | fixed |
| RVW-072 | LOW | ux | `src/pages/Home.tsx` | The table had no caption / accessible name. | fixed |
| RVW-073 | LOW | ux | `src/pages/ErrorPage.tsx` | The error-page title wording drifted from the approved preview. | fixed (kept; preview noted) |
| RVW-074 | LOW | code | `src/App.css` | `.notice` vs `.alert` scheme; redundant `word-break`; rigid `table-layout: fixed`. | fixed |
| RVW-075 | LOW | code + test | `tests/*` | `bodyRows()` was duplicated and positional (`.slice(1)`). | fixed (shared, semantic) |
| RVW-076 | LOW | devil | `docs/.../design.md` | Contract said `expense` vs code `value`. | already correct — no action |
| RVW-077 | LOW | devil | `test-strategy.md` | The coverage map traced REQ-102 AC2 to the layout test TST-024. | fixed (TST-025 added) |

**Fix pass (2026-12-04) — all addressed:**
- **RVW-062** — `ErrorPage` restores `document.title` on unmount; a test confirms the title resets after navigating home.
- **RVW-063** — each Delete button gets a row-specific `aria-label`; a test asserts the distinct names.
- **RVW-064** — at ≤600px the table **stacks into cards** (`data-label` per cell, thead hidden) per the approved preview.
- **RVW-065** — one `src/Message.tsx` (icon + `<strong>` + tone) is used by all three surfaces.
- **RVW-066** — TST-019 asserts `routes[0].errorElement` is wired and that the thrown `boom-secret`/stack never render.
- **RVW-067** — `test-reports/TST-024-manual.md` records the check as **not performed** (honest, P15) with how-to steps; TST-025 added for REQ-102 AC2.
- **RVW-068..075** — TST-018/015/009 strengthened, TST-016 cleanup moved to `afterEach`, a `<caption>` added, titles/schemes reconciled, and `bodyRows`/`deleteButtonFor` moved to a shared semantic helper.
- **RVW-076/077** — design.md already matched the code; the coverage map is corrected.

**Note:** the two manual checks (TST-024 375px, TST-025 http-build) remain **unperformed** in this environment and are recorded as such — they need a real browser.
