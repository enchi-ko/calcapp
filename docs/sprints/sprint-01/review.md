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
