# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

### DEC-001 — Working mode: Full

- **Sprint:** 0
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Manage the CalcApp project in Full mode.
- **Context:** First `/gse:go` on the project after HUG; no sprint defined yet. Complexity assessment ran over the 7 structural signals.
- **Options considered:** (1) Full [recommended]; (2) Lightweight; (3) Discuss.
- **Excluded alternative:** Micro mode — excluded because the project has a manifest, a git history and far more than two source files (triviality pre-filter of spec §14.3 Step 6.2 fails).
- **Rationale:** CI/CD is present (`.github/workflows/ci.yml` + `Dockerfile`), an existing test suite (7 files) and several entry points — these trigger the Full rules (spec §14.3 Step 6.2, rules 2 and 3). The user confirmed Full.
- **Consequences:** Now: more activities per sprint (COLLECT > ASSESS > PLAN > REQS > DESIGN > PREVIEW > TESTS > PRODUCE > REVIEW > DELIVER). 3 months: richer documentation, 8-dimension health, higher ceremony. 1 year: stronger traceability and review at the cost of more steps. Reversible: mode can be lowered later.
- **Traces:** derives_from: []

### DEC-002 — Fix development-tool vulnerabilities now

- **Sprint:** 0
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Update the development tooling now, via a dedicated branch, to clear the reported vulnerabilities.
- **Context:** `/gse:go` dependency audit (`npm audit`) reported 12 vulnerabilities (8 moderate, 1 high, 3 critical). Production dependencies were unaffected (0 vulnerabilities with `--omit=dev`).
- **Options considered:** (1) Fix now [recommended]; (2) Later as its own small task; (3) Leave it; (4) Discuss.
- **Rationale:** All affected packages are build/test tools (vitest, cross-spawn, minimatch, typescript-eslint, ws). The update stayed inside the pinned `package.json` ranges — only `package-lock.json` changed. Post-update: lint clean, 41/41 tests pass, build succeeds.
- **Consequences:** Now: one short branch + merge (~18s install). 3 months: clean audit signal in CI. 1 year: no recurring alert noise. Reversible: lock file only.
- **Traces:** derives_from: []

### DEC-003 — Merge the dependency fix into main

- **Sprint:** 0
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Merge `fix/dev-tool-vulnerabilities` into `main` (fast-forward) and delete the branch.
- **Context:** Merge strategy is an always-Gate category; the branch was green (lint, 41/41 tests, build).
- **Options considered:** (1) Merge it [recommended]; (2) Keep it on the branch; (3) Discuss.
- **Rationale:** A merge is the sanctioned path for finished work into the main line — direct commits to `main` are blocked by the guardrail except for record-only commits. Fast-forward keeps a single clean commit.
- **Consequences:** Now: `main` advances one commit; 0 vulnerabilities. Reversible via `git revert`.
- **Traces:** derives_from: []

### DEC-004 — Merge the day-3 tracking-sheet update into main

- **Sprint:** 0
- **Type:** cosmetic
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Merge `docs/tracking-sheet-day3` into `main` (fast-forward) and delete the branch.
- **Context:** The day-3 tracking-sheet rows (Mode; main-branch guardrail) were completed at the learner's request. Merge is an always-Gate category.
- **Options considered:** (1) Merge it [recommended]; (2) Let the learner edit the wording first; (3) Discuss.
- **Rationale:** Records the learner's own reading of the two Gates for the trainer; a fast-forward keeps a single clean commit and leaves the working tree clean.
- **Consequences:** Now: `main` gains the two completed rows. Reversible via `git revert`. Doc-only, no code impact.
- **Traces:** derives_from: []

### DEC-005 — Sprint 1 tactical replan: reorder tasks

- **Sprint:** 1
- **Type:** cosmetic
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Reorder sprint-1 execution to `1 → 5 → 2 → 3 → 4` (dates, **tests**, storage, ids, error page) — the test-strengthening task moves earlier as a checkpoint.
- **Context:** The sprint plan had been accepted as proposed. The user chose to make a change (course rule: at least one change or refusal per activity) and picked a reorder.
- **Options considered:** (1) Tests first (5,1,2,3,4); (2) Storage group first (2,3,1,5,4); (3) Keep 1–5 but move tests earlier (1,5,2,3,4) [chosen]; (4) Discuss.
- **Rationale:** A strengthened test base lands before the code-path changes (dates, storage), improving the safety net for those transitions. Scope and budget unchanged (5 points).
- **Consequences:** Now: tests run second instead of last. Scope-neutral, 0 budget impact. Reversible via a further tactical replan. `gse/sprint-01/integration` branch unaffected.
- **Traces:** derives_from: [TASK-005]

### DEC-006 — Failed-save behaviour: stay on the form (manual retry)

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** On a failed save, the app keeps the typed values on the form and shows a message; the user retries by hand. No in-memory hold and no automatic retry.
- **Context:** OQ-001 (raised at REQ-002 during the requirements draft) asked whether a failed save should preserve the expense on the form (manual retry) or hold it for automatic retry. The user chose to resolve it during REQS rather than defer to DESIGN.
- **Options considered:** (1) Stay on the form, retry by hand [chosen]; (2) Hold it and retry automatically; (3) Discuss.
- **Rationale:** Simpler and safest, and it directly satisfies the user's top priority ("never lose an expense") — nothing is lost because the input is preserved and the failure is visible. Avoids the hidden state and complexity of auto-retry.
- **Consequences:** Now: REQ-002 AC1 and REQ-101 stand as written; DESIGN needs no new mechanism. 3 months: less hidden state in the add flow. Reversible via a new DEC if auto-retry is later wanted.
- **Traces:** derives_from: [OQ-001, REQ-002]

### DEC-007 — Promote REQ-104 (honest tests) to Must priority

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Elevate REQ-104 ("the tests prove real behaviour") from Should to Must.
- **Context:** During requirements review the user chose to change a priority. Honest tests gate trust in every other green result, including the data-safety requirements.
- **Options considered:** (1) Honest tests → Must [chosen]; (2) Error page → Should; (3) Non-secure context → Must; (4) Discuss.
- **Rationale:** With "never lose an expense" as the round's top priority, a suite that proves real behaviour is the evidence that priority holds; a green run that proves nothing undermines it.
- **Consequences:** Now: TASK-005 must be completed, not deferred. 3 months: continued trust in the suite. No budget change (TASK-005 remains 1 point).
- **Traces:** derives_from: [REQ-104, TASK-005]
