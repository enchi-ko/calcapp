---
gse:
  type: review
  sprint: 2
  branch: gse/sprint-02/integration
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: []
    decided_by: []
---

# Review — Sprint 2 (category filter)

**Review execution: isolated** — six perspectives ran as independent sub-agents (code-reviewer, security-auditor, requirements-analyst, architect, test-strategist, ux-advocate) on the diffs of `gse/sprint-02/feat/category-filter` (TASK-012) and `gse/sprint-02/chore/worktree-coverage` (TASK-007) against `gse/sprint-02/integration`.

**Tasks reviewed:** TASK-007 (tooling), TASK-012 (filter). TASK-010 (`done`) and TASK-011 (`done`) are also assessed where relevant.

**Test evidence:** TASK-007 pass · TASK-012 pass · TASK-010 pass · TASK-011 `skipped` (manual — see RVW-147).

**Totals:** 32 findings — **HIGH: 5 · MEDIUM: 11 · LOW: 16** (standard review 1/6/13 = RVW-142..161; AI-INTEGRITY 4/5/3 = RVW-162..173).

> Reviewers' local IDs collided (all started at RVW-142); IDs below are the merged, unique sequence.

## HIGH

### RVW-142 [HIGH] — The `role="status"` announcement region is not permanently mounted
- **perspectives:** architect, requirements-analyst, test-strategist, code-reviewer, ux-advocate
- **location:** `src/pages/Home.tsx` (the `notice !== '' ? … : hasFiltered ? … : null` ternary)
- **finding:** REQ-106 AC4 / DES-008 / RVW-137 require a **permanently-mounted** `role="status"` region "never re-rendered with its text inline". The region only mounts *after* the first filter change, inserted with its text already inside — exactly the anti-pattern the file's own `notice` effect (lines 35–42) documents and works around. Screen readers do not reliably announce a live region created with content, so the **first** filter change may be silent. TST-058 passes only because it queries the region *after* the change. (Later changes update the existing node and are announced.)
- **fix:** render one `role="status"` region from the first render (empty text), and update its text via state — reusing the inject-after-mount pattern already used for `notice`.
- **task:** TASK-012 · **status:** open

## MEDIUM

### RVW-143 [MEDIUM] — A filter change is never announced while a load notice is present
- **perspectives:** architect, ux-advocate, code-reviewer
- **location:** `src/pages/Home.tsx` — `notice` and the announcement share one region slot, and `notice` wins.
- **finding:** when saved rows were unreadable (`skipped > 0` / `failed`), the region shows only the notice, so filtering announces nothing (DES-008 says the region is defined "for every outcome").
- **fix:** keep the load notice and the filter announcement as independent live regions (or compose the text) so both can update.
- **task:** TASK-012 · **status:** open

### RVW-144 [MEDIUM] — TST-058 does not actually validate REQ-106 AC4 (false coverage)
- **perspectives:** requirements-analyst, test-strategist
- **location:** `tests/category-filter.test.tsx` (TST-058 / TST-058b)
- **finding:** the AC names three announced outcomes (normal, empty, **post-delete**) on a **permanently-mounted** region. The test covers normal and empty only and never asserts the region exists *before* any interaction — so the suite pins the opposite (TST-013 asserts the region is absent initially) while passing.
- **fix:** assert the `role="status"` region exists on the dashboard before interaction (fails today → drives RVW-142), and add a test that deletes the last row of an active category and expects the status text to change.
- **task:** TASK-012 · **status:** open

### RVW-145 [MEDIUM] — REQ-106 AC3 (not-colour-only) has no test and no declared TST
- **perspective:** test-strategist
- **location:** `test-strategy.md` (TST-056..040 cover AC1/AC2/AC4); REQ-106 AC3 is `must`.
- **finding:** a `must` acceptance criterion is unverified.
- **fix:** add a cheap deterministic test asserting the selection and result are conveyed by text (option text + the status region), not colour alone.
- **task:** TASK-012 · **status:** open

### RVW-146 [MEDIUM] — Test-strategy acceptance-criterion ordinals do not resolve against REQ-005
- **perspectives:** requirements-analyst, code-reviewer
- **location:** `test-strategy.md` TST-044..034 vs `reqs.md` REQ-005 (AC list is unnumbered, 9 ACs)
- **finding:** the strategy labels AC1–AC8 with a **duplicate AC4** and a one-off shift (TST-049→"AC5"…TST-052→"AC8"), so the AC↔TST mapping does not uniquely resolve.
- **fix:** number REQ-005's ACs explicitly and re-point TST-047..034 to the correct ordinals.
- **task:** TASK-012 (traceability) · **status:** open

### RVW-147 [MEDIUM] — REQ-102 AC2 is uncovered, and TASK-011 is `done` with its criterion unmet
- **perspectives:** requirements-analyst, test-strategist
- **location:** `.gse/backlog.yaml` TASK-011 (`test_evidence.status: skipped`); `test-reports/TST-025-manual.md` (result `pending`)
- **finding:** REQ-102 AC2 targets the **served production build over http**; its designated check TST-025 is unperformed. TST-016 is **not** equivalent — it drives the fallback in jsdom (AC1's code path), and `localhost` is a secure context so TST-025 would not exercise the fallback either. TASK-011's own AC ("recorded as performed") is unmet while the task reads `done`.
- **fix:** perform TST-025 from a non-localhost http origin and record the result, or explicitly defer and re-open/relabel TASK-011 (never fold it silently into TST-016).
- **task:** TASK-011 · **status:** open

### RVW-148 [MEDIUM] — REQ-107 AC3 (coverage ≥ 80 % on changed code) is unverified for the filter change
- **perspectives:** requirements-analyst, test-strategist
- **location:** `test-reports/campaign-TASK-012.md`; `.gse/backlog.yaml` TASK-012 `test_evidence.code_coverage: null`
- **finding:** coverage reads 0 % in the feature workspace (TASK-007 unmerged); TASK-007's 98 % was measured on the chore branch, not on the filter change. No accepted evidence shows the filter's changed code clears 80 %.
- **fix:** after TASK-007 lands, run `test:coverage` on the integrated filter branch and record the number in TASK-012's evidence.
- **task:** TASK-012 · **status:** open

## LOW

| ID | Sev | Finding | Task | Fix |
|----|-----|---------|------|-----|
| RVW-149 | LOW | `setFilter(value as CategoryFilter)` is an unchecked cast; the RVW-132 provenance rule is comment-enforced, not code-enforced | TASK-012 | `if (value === 'all' \|\| isCategory(value)) setFilter(value)` |
| RVW-150 | LOW | `tests/policy.test.ts` import scan misses side-effect/multi-line/dynamic imports and only scans `expense.ts` (not `money.ts`) | TASK-012 | broaden the matcher; scan all domain modules |
| RVW-151 | LOW | `vite.config.ts` `insideWorktree` keys on a literal `.worktrees` path segment while `git.worktree_dir` is configurable; eslint/vitest asymmetry undocumented | TASK-007 | derive the name / document the assumption |
| RVW-152 | LOW | the empty-category sentence is rendered twice (status region **and** the visible `<p>`) | TASK-012 | author the copy once |
| RVW-153 | LOW | `hasFiltered` is derivable state that never resets and can leave conflicting messages (list "No expenses yet" vs status "No expenses in {filter}") | TASK-012 | drop it once the region is permanent (RVW-142) |
| RVW-154 | LOW | `renderDashboard()` + the `stored` fixture are duplicated between `Home.test.tsx` and `category-filter.test.tsx` | TASK-012 | move to `tests/table-helpers.ts` |
| RVW-155 | LOW | TST-051 does not exercise the "carry `unreadable` forward" clause it declares | TASK-012 | seed an unreadable row, or trim the clause and cite `storage.test.ts` |
| RVW-156 | LOW | TST-056 is shallow (only asserts the control is in the document) | TASK-012 | assert the associated `<label>` text explicitly |
| RVW-157 | LOW | the table `<caption>` ("Expenses, newest first") does not name the active filter | TASK-012 | include the filter in the caption |
| RVW-158 | LOW | focus is lost when the last row of a filtered category is deleted (table unmounts) | TASK-012 | move focus to the empty message or the filter control |
| RVW-159 | LOW | the announcement reports the row count but not the updated month total | TASK-012 | append the scoped total to the announcement |
| RVW-160 | LOW | TST-057 checks programmatic focus, not keyboard *change*; the `:focus-visible` clause is jsdom-unverifiable | TASK-012 | change via keyboard; move the focus-ring clause to a manual/visual pass |
| RVW-161 | LOW | `design.md` carries a stale "Inform-tier" bullet contradicting DES-008, and `reqs.md` still shows **OQ-003 `pending`** | process | fix the bullet; mark OQ-003 resolved per the Open-Questions invariant |

## AI Integrity Findings (Devil's Advocate, P16)

**DA execution: isolated** (fresh context). Tag `[AI-INTEGRITY]`. These challenge the review's *own* work and the state/artefacts, not just the code.

### RVW-162 [HIGH] — TASK-011 recorded `done` while its acceptance criterion is unmet
- **finding:** TASK-011's AC is "the check is recorded as **performed**". It is not (`Result: pending`, `test_evidence.status: skipped`), yet the TASK, its `completed_at`, and the plan narrative assert completion — a P15 state-integrity violation (a fabricated pass masks the outstanding work at DELIVER).
- **fix:** revert TASK-011 to `review`/`deferred` until TST-025 is performed and recorded; never let `skipped` evidence coexist with `status: done`. · **task:** TASK-011 · **status:** open

### RVW-163 [HIGH] — Approved design/preview assert behaviour the shipped code contradicts
- **finding:** `design.md` DES-008 and `preview.md` say the announcement region is **permanently mounted** / the "same mechanism as the skipped-rows notice"; the code mounts it conditionally with text inline. Both artefacts remain `status: approved`, so the REQ-106 AC4 → DES-008 → code chain still points at a false statement.
- **fix:** fix the code per RVW-142 and re-run TST-058; then reconcile the two approved documents. · **task:** TASK-012 · **status:** open

### RVW-164 [HIGH] — The review claimed a Devil's-Advocate pass but left its section empty
- **finding:** `review.md` said "see the Devil's Advocate section" while that section was empty — a claimed integrity check that had not run: the most dangerous shape of false confidence.
- **fix:** **resolved by this very population** (the pass ran; findings RVW-162..173). · **task:** process · **status:** fixed

### RVW-165 [MEDIUM] — Review totals were miscounted
- **finding:** the header said "21 — HIGH 1 · MEDIUM 7 · LOW 13"; the body held 20 (MEDIUM 6), and RVW-142 listed five perspectives, not six.
- **fix:** corrected above (32 = 5/11/16 across both passes). · **task:** process · **status:** fixed

### RVW-166 [HIGH] — TST-059 policy test gives false assurance and misstates its tooling
- **finding:** (a) the hand-rolled regex misses side-effect/dynamic/multi-line imports; (b) `expense.ts` has **no imports**, so it passes vacuously; (c) `test-strategy.md` claims enforcement by `ts-arch`/`dependency-cruiser`, which was never built. A green test that cannot fail on the named hazard — the "green-but-hollow" pattern this project's own custom checks forbid.
- **fix:** adopt the declared tool or extend the scan (side-effect + dynamic + multi-line) and add a **negative fixture** proving it fails; correct the `Tool:` line. · **task:** TASK-012 · **status:** open

### RVW-167 [MEDIUM] — Deleting the last row of an active filter yields two contradictory messages
- **finding:** after the final row of the only category is deleted, the list shows "No expenses yet" while the status region still announces "No expenses in {filter}"; the `<select>` unmounts but `filter`/`hasFiltered` stay stale. Untested.
- **fix:** reset `filter`/`hasFiltered` (or gate the announcement on `expenses.length > 0`) when the store empties; add the test. · **task:** TASK-012 · **status:** open

### RVW-168 [MEDIUM] — Stale artefacts contradict resolved decisions (temporal validity)
- **finding:** `reqs.md` OQ-003 is still `pending` though resolved for two activities (violates the Open-Questions invariant); `design.md`'s Inform-tier bullet still says the total label is unchanged. · **fix:** mark OQ-003 resolved in place; repair the bullet. · **task:** process · **status:** open

### RVW-169 [MEDIUM] — Cursor drift: `current_phase` stale, version mismatch
- **finding:** status reads `current_phase: LC01` after five LC02 activities closed (should be LC02); `gse_version 0.93.5` vs the installed marker `0.93.6`. Same cursor-lag class the coach logged twice in Sprint 1 — recurring. · **fix:** reconcile at each closure; coach `workflow_health` should fire on recurrence. · **task:** process · **status:** open

### RVW-170 [MEDIUM] — False traceability: a tooling task declared to implement a maintainability REQ
- **finding:** TASK-007 (`config`) `implements: [REQ-107]` — but REQ-107 is the filter helper; TASK-007 only makes coverage measurable. The link exists to satisfy the "no PRODUCE without REQS" guardrail, weakening the traceability graph. · **fix:** trace to no REQ (tooling) or a dedicated NFR, using the guardrail's Override+DEC- path. · **task:** TASK-007 · **status:** open

### RVW-171 [LOW] — `plan.yaml` records a branch that does not exist
- **finding:** TASK-011 `branch: gse/sprint-02/test/http-smoke` (plan) has no matching branch; backlog says `null`. · **fix:** reconcile branch fields at produce time. · **task:** TASK-011 · **status:** open

### RVW-172 [LOW] — TST-050 is satisfiable without the feature it claims to pin
- **finding:** with no filter implemented `queryByRole('combobox')` is trivially null, so this test passed before the feature existed (the "1 passed" of the RED run). · **fix:** assert the positive side (with an expense, the combobox **is** present). · **task:** TASK-012 · **status:** open

### RVW-173 [LOW] — `review_findings_open: 0` while 16 findings are open
- **finding:** the counter reads 0 although the review lists 5 HIGH + 11 open MEDIUM; the push hook reads this field. · **fix:** set the counter from the review result. · **task:** process · **status:** open

**What genuinely holds (checked, not assumed):** `DEC-018`/`DEC-019` carry explicit excluded alternatives (P8 satisfied); `filterByCategory` is pure, non-mutating, correctly generic; `handleDelete` writes from the full list with `report.unreadable` carried forward (REQ-101/RVW-133 honoured in code); the `worktree-coverage` fix is real.

### RVW-174 [MEDIUM] — TST IDs collide between sprint 1 and sprint 2
- **finding:** sprint 2 declares TST-044..041, but sprint 1 already used TST-048, TST-049 and TST-058..TST-043 (`tests/expense.test.ts`). Six IDs are ambiguous across sprints, breaking project-wide TST traceability.
- **fix:** renumber sprint 2's block to a free range (e.g. TST-044..059) across `test-strategy.md`, the test files, the campaign report and this review. · **task:** TASK-012 · **status:** open

## Fix pass — 2026-12-04

Commit `7adf508` on `gse/sprint-02/feat/category-filter` (code + tests); record/artefact fixes alongside.

**Fixed**
- **RVW-142 (HIGH)** — one `role="status"` region now mounted permanently; its text updates via state. Regression check TST-058 asserts the region exists *before* any interaction (it failed before the fix).
- **RVW-143** — the filter change now updates the live text even while a load notice exists (single region, latest-event text).
- **RVW-144** — TST-058 pins permanence; TST-058c asserts the post-delete announcement.
- **RVW-145** — TST-060 covers REQ-106 AC3 (selection/result conveyed by text).
- **RVW-149** — the filter value is guarded by `isCategory` (no unchecked cast).
- **RVW-150 / RVW-166 (HIGH)** — the policy test scans static/side-effect/dynamic imports across **both** domain modules and carries a **negative control**; the strategy's bogus `ts-arch` claim is corrected.
- **RVW-152 (partial)** / **RVW-153** — `hasFiltered` removed; the empty message is authored once via `filterAnnouncement`.
- **RVW-157** — the table caption now names the active filter.
- **RVW-162 (HIGH)** — TASK-011 re-opened (see state).
- **RVW-163 (HIGH) / RVW-168** — the stale `design.md` bullet corrected; **OQ-003 marked resolved** in `reqs.md`.
- **RVW-164 (HIGH) / RVW-165** — this section populated; totals corrected (the devil's advocate caught the miscount).
- **RVW-167** — deleting the last row resets the filter so the message and the announcement agree.
- **RVW-172** — TST-050b adds the positive assertion.

**Fixed in pass 2 (2026-12-04)**
- **RVW-146 (MEDIUM)** — REQ-005 acceptance criteria numbered **AC1..AC9**; the strategy's TST→AC references and the test comments re-pointed to match.
- **RVW-170 (MEDIUM)** — TASK-007's false `implements: [REQ-107]` link removed; the guardrail Override recorded as **DEC-020**.
- **RVW-174 (MEDIUM)** — sprint 2's TST block renumbered to **TST-044..060** (sprint 1's IDs untouched).

**Accepted / deferred (with an explicit record)**
- **RVW-147 (MEDIUM)** — REQ-102 AC2 (served-build http check) deferred: TASK-011 is `deferred`, its manual record reads `pending`, and no artefact claims it passed. The automated fallback path is TST-016.
- **RVW-148 (MEDIUM)** — REQ-107 coverage on the integrated filter branch to be re-measured at DELIVER (after TASK-007 merges) — recorded in the campaign report.

**Still open (LOW, tracked, non-blocking):** RVW-151, 154, 155, 156, 158, 159, 160, 169, 171, 173.

