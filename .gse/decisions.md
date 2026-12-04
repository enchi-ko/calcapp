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

### DEC-008 — Storage failure is signalled by a return value (DES-001)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** `saveExpenses` returns `{ ok: true } | { ok: false; message }`; `loadExpenses` never throws and returns `[]`. No exceptions cross the storage boundary.
- **Context:** `storage.ts` throws on storage errors, aborting the add flow before navigation and losing the expense (RVW-5). Design decision DES-001.
- **Options considered:** (1) Result value [chosen]; (2) typed exception caught in the component; (3) keep throwing.
- **Rationale:** the codebase already expresses validation failure as a value (`ValidationResult`); one failure idiom, and an unhandled failure becomes a type error, not a runtime surprise.
- **Consequences:** Now: small signature change; callers check the result. 3 months: fewer unhandled failures. Reversible: low cost.
- **Traces:** derives_from: [REQ-002, REQ-101, REQ-103]

### DEC-009 — One date rule at the validation boundary, read and write (DES-002)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Normalise and validate the date in `validateExpense` (write) **and** apply the same ISO full-date rule in `isStoredExpense` (read).
- **Context:** padded/malformed dates are stored then silently dropped from the month total (RVW-3, RVW-4); the read guard did not enforce the shape (security finding RVW-014). Design decision DES-002.
- **Options considered:** (1) `validateExpense` only; (2) `saveExpenses`; (3) the form component. Chosen: (1) widened to the read boundary.
- **Rationale:** one testable rule at the boundary that already owns validation; widening to the read path keeps write and read contracts identical and removes the silent-loss case on load.
- **Consequences:** Now: `ValidationResult` success carries the normalised expense; the read guard gains an ISO check. 3 months: no divergent date rules. Reversible: low cost.
- **Traces:** derives_from: [REQ-001, REQ-101, RVW-014]

### DEC-010 — Expense ids use a local helper with a secure-context fallback (DES-003)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Add `newExpenseId()` — `crypto.randomUUID()` when available, else a local fallback from `Date.now()` + `Math.random()`. No new dependency.
- **Context:** `crypto.randomUUID()` is undefined over plain http and on older browsers, so submit throws (RVW-6). Design decision DES-003.
- **Options considered:** (1) local helper with fallback [chosen]; (2) add a UUID library (rejected: pinned stack, budget); (3) require a secure context (rejected: that is the defect).
- **Rationale:** respects the pinned stack (P10); the id only needs to be unique within one local list — it is never a security token (invariant recorded in DES-003, security RVW-016).
- **Consequences:** Now: submit works without a secure context. 3 months: fallback ids remain local-only. Reversible: low cost.
- **Traces:** derives_from: [REQ-003, REQ-102]

### DEC-011 — The friendly error page is a router errorElement (DES-004)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Define an `errorElement` on the root route; it renders the friendly error page for unknown paths and render errors.
- **Context:** no error boundary exists, so unknown paths and render errors show a default or blank page (RVW-11). Design decision DES-004.
- **Options considered:** (1) `errorElement` [chosen]; (2) catch-all `path:"*"` route (unknown paths only); (3) leave as-is.
- **Rationale:** one mechanism satisfies REQ-004 AC1 and AC2 (unknown paths + render errors).
- **Consequences:** Now: unknown paths show a page with a link home. 3 months: fewer blank screens. Reversible: low cost.
- **Traces:** derives_from: [REQ-004]

### DEC-012 — Show a notice when saved entries are skipped on load

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** When loading, unreadable rows are skipped and the dashboard shows a one-line notice with the count. `loadExpenses` returns `{ expenses, skipped }`.
- **Context:** The read-path date rule (DES-002 / DEC-009) skips malformed rows; skipping silently would itself be "silent loss" (security RVW-017) and contradicts the user's top priority ("never lose an expense").
- **Options considered:** (1) show a small notice [chosen]; (2) skip quietly; (3) Discuss.
- **Rationale:** keeps the read guard strict without losing information silently; the raw text stays in `localStorage`, so nothing is destroyed — the notice makes the skip visible and recoverable.
- **Consequences:** Now: `loadExpenses` signature change + a small dashboard line. 3 months: invalid stored data stays visible to the user. Reversible: low cost.
- **Traces:** derives_from: [REQ-101, REQ-103, RVW-017]

### DEC-013 — Add a UI-polish task to sprint 1 (scope change from preview feedback)

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Add `TASK-006` "Responsive, accessible UI polish" (2 points) and `REQ-105` to sprint 1, raising the budget from 5 to 7 of 10.
- **Context:** During PREVIEW feedback the user asked for the app's own screens to change — the expense list as a responsive table, and coloured alerts with icons and bold text. This is new UI scope beyond the hardening sprint.
- **Options considered:** (1) add to sprint 1 [chosen]; (2) defer to the next cycle (task in the pool); (3) Discuss.
- **Rationale:** the budget had room (5/10); the surfaces already being touched (the alerts and the notice) plus the dashboard form a coherent addition; capturing it as a task + requirement keeps traceability honest instead of a silent untracked add.
- **Consequences:** Now: sprint 1 = 6 tasks, 7/10 points; PREVIEW and REQS updated. 3 months: a styled, responsive UI. Reversible: drop TASK-006 back to the pool via tactical replan.
- **Traces:** derives_from: [REQ-105, TASK-006]

### DEC-014 — Styling approach: plain CSS, no framework (DES-005)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Implement the responsive styling with plain CSS in the existing `App.css`; no CSS framework.
- **Context:** REQ-105 / TASK-006 need styled, responsive surfaces. Adding a CSS framework would be a new dependency (an always-Gate category).
- **Options considered:** (1) plain CSS in `App.css` [chosen]; (2) a CSS framework (new dependency); (3) inline styles.
- **Rationale:** no new dependency (pinned stack, P10); the styling surface is small (a table plus two message blocks).
- **Consequences:** Now: hand-written CSS. 3 months: fine at this size; a future design system would need a migration. Reversible: medium cost.
- **Traces:** derives_from: [REQ-105, DES-005]

### DEC-015 — Category matching is exact (case- and space-sensitive)

- **Sprint:** 1
- **Type:** data-model
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** A category must match one of the five `CATEGORIES` values **exactly**. Variants differing by case (`"food"`) or surrounding spaces (`" Food"`) are refused — no trimming, no case-folding.
- **Context:** TASK-008's category edge-checks surfaced that the rule existed in code but had never been decided (RVW-029). `isCategory` is shared by the write path (`validateExpense`) and the storage read guard, so the rule also decides whether a hand-edited `"food"` row is skipped (and counted in the DEC-012 notice) or silently accepted.
- **Options considered:** (1) exact match — refuse variants [chosen]; (2) trim surrounding spaces; (3) case-fold + trim.
- **Rationale:** the category is chosen from a fixed `<select>`, so a user cannot produce a variant; the only source is hand-edited or legacy storage, where a value that is not exactly known is better treated as malformed (and surfaced via the notice) than silently coerced.
- **Consequences:** Now: a stored `"food"` row is skipped and counted — visible via the notice, never silently coerced. 3 months: consistent with the strict read guard; no legacy normalisation needed at this size. 1 year: revisit if the category input ever becomes free-text. Reversible: low cost (a trim/case-fold is a small change).
- **Traces:** derives_from: [REQ-001], decided_by: [TASK-008, RVW-029]

### DEC-016 — A large list must still work correctly (no speed target)

- **Sprint:** 1
- **Type:** non-functional
- **Tier:** Inform
- **Date:** 2026-12-04
- **Decision:** Cover **correctness at ~1,000 expenses** (load, total, render) with one cheap check. **No performance/speed target** is set this sprint.
- **Context:** the quality checklist accepted *"no performance target this round"* but never stated that a large list still **loads, totals and renders**; TASK-009 surfaced that gap.
- **Options considered:** (1) accept & note — no code; (2) **prove correctness at 1,000** [chosen]; (3) set an explicit maximum and warn/refuse beyond it.
- **Rationale:** a correctness guarantee at a realistic ceiling is cheap and catches "it crashes / loses rows / totals wrong" without committing to a speed budget the app does not need yet.
- **Consequences:** Now: ~0.7 s added to the suite (one 1,000-row render). 3 months: confidence the list holds at realistic use. 1 year: a baseline to grow a real speed budget on. Reversible: low cost.
- **Traces:** derives_from: [REQ-101, REQ-105], decided_by: [TASK-009]

### DEC-017 — Never lose rows: preserve unreadable data and refuse writes after a failed read

- **Sprint:** 1
- **Type:** data-model
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** `loadExpenses` distinguishes a **failed read** (`failed: true` — a rejected `getItem`, corrupt JSON, or a non-array document) from an empty store, and returns the **raw unreadable rows** in `unreadable`. Callers MUST NOT write when `failed` is true, and every write carries `unreadable` forward so rows the guard rejected are never destroyed. The dashboard notice states the truth ("they're kept, nothing was deleted").
- **Context:** the TASK-002 review (RVW-039, HIGH) found that a fail-soft read plus a read-modify-write silently destroyed every stored row on the next add/delete, while the UI claimed nothing was deleted.
- **Options considered:** (1) accept the fail-soft read and only reword the notice — rejected: still loses data; (2) **preserve unreadable rows and refuse writes after a failed read** [chosen]; (3) quarantine unreadable rows under a backup key — rejected: more moving parts for a local app.
- **Rationale:** the sprint's top priority is "never lose an expense"; a malformed row a human could later fix must not be destroyed by an unrelated add. Refusing to overwrite data we could not read is the only safe default.
- **Consequences:** Now: one extra `unreadable` field and a `failed` flag; a corrupt store makes the app read-only (adds/deletes refused) until it is cleared. 3 months: no silent loss; a corrupt store is visible rather than overwritten. 1 year: the pattern generalises to any future store. Reversible: low cost.
- **Traces:** derives_from: [REQ-101, REQ-002], decided_by: [TASK-002, RVW-039]

### DEC-018 — The category filter is a labelled `<select>` picker

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Implement the dashboard category filter as a single labelled `<select>` (default "All"), not a row of category chips/buttons.
- **Context:** OQ-002, raised at REQ-005 and resolved during the Sprint 2 REQS elicitation, in discussion with the user.
- **Options considered:** (1) labelled `<select>` [chosen]; (2) a row of category chips/buttons; (3) Discuss.
- **Excluded alternative:** chips/buttons — excluded because the app is tuned for a 375px viewport (REQ-105); six chips wrap to two or three lines, consume vertical space, and need extra accessibility wiring (a labelled group plus a pressed state).
- **Rationale:** a native `<select>` is compact, keyboard- and screen-reader-friendly out of the box, and scales if the fixed category list ever grows.
- **Consequences:** Now: one control, minimal CSS. 3 months: unchanged while categories are fixed. 1 year: revisit only if the category list grows or the design moves to chips. Reversible: low cost.
- **Traces:** derives_from: [OQ-002, REQ-005, REQ-106]

### DEC-019 — UI direction: "calm & focused" — sage accent, header + cards, dark mode

- **Sprint:** 2 (recorded; scheduled for a future cycle)
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-04
- **Activity:** UI planning session (backlog capture)
- **Decision:** Adopt a "calm & focused" visual direction — a sage-green accent on soft neutrals; a slim header bar with the app name and nav; content in soft rounded cards; ≥44px tap targets with tappable expense-card rows on mobile; a small style guide fixing one look for buttons/inputs/headings and a spacing/type scale; plus a dark mode that follows the OS preference.
- **Context:** The user asked whether the current minimal UI was the final look. A guided 5-step UI-planning session (feeling / accent / layout / mobile / consistency) produced this direction. It is **not** built this sprint — captured as pool tasks for a future cycle.
- **Options considered:** feeling (calm · friendly · sharp · playful); accent (sage · blue · warm-paper · greyscale); layout (header+cards · airy-flat · two-column); mobile (bigger top bar · bottom nav · tappable cards); consistency (style guide light · + dark mode · none).
- **Excluded alternative:** a bottom phone nav bar — excluded: the app has only two destinations, and a permanent bottom bar costs the "calm" feel this direction is built on.
- **Rationale:** "calm & focused" plus sage green suits a personal budget tracker; a header bar + cards gives structure without noise; the existing accessibility target (REQ-105) favours ≥44px targets; a small style guide keeps every screen consistent; dark mode is low-cost once colour tokens exist.
- **Consequences:** Now: nothing changes in the running app; 4 pool tasks captured (TASK-015..018). 3 months: a coherent, branded UI. 1 year: a reusable style foundation — revisit with a Gate if a CSS framework or design system is ever introduced (a stack change).
- **Reversibility:** Medium cost (a visual overhaul is hard to half-do).
- **Traces:** derives_from: [REQ-105], decided_by: [TASK-015, TASK-016, TASK-017, TASK-018]

### DEC-020 — TASK-007 (tooling) proceeds without a traced requirement, via the guardrail's Override path

- **Sprint:** 2
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Produce TASK-007 (the worktree coverage/lint fix) with **no** linked requirement, using the "No PRODUCE without REQS" Hard guardrail's **Override** exit. The earlier `implements: [REQ-107]` link is removed as a false trail.
- **Context:** TASK-007 is pure tooling (`artefact_type: config`) with no user-facing behaviour; the guardrail requires a REQ traced to the task. During PRODUCE the task was linked to REQ-107 to satisfy the guardrail, but that relation is untrue — REQ-107 is the filter helper (RVW-170).
- **Options considered:** (1) trace to a false REQ [rejected — the link was not true]; (2) **remove the link and record the guardrail Override** [chosen]; (3) author a dedicated tooling NFR [deferred — not warranted for a one-off config fix].
- **Excluded alternative:** a dedicated tooling NFR — excluded: disproportionate for a local `.worktrees` exclude fix; revisit if tooling work becomes recurring.
- **Rationale:** a tooling task legitimately has no user-facing requirement; the guardrail's designed exit is an explicit Override recorded as a DEC.
- **Consequences:** Now: TASK-007 traces to no REQ (honest graph). 3 months: traceability stays accurate. 1 year: prefer a tooling NFR if such work recurs. Reversible: low.
- **Traces:** derives_from: [RVW-170], decided_by: [TASK-007]

### DEC-021 — The phone expense card is a container, not a tap target (supersedes part of DEC-019)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** On a phone, the expense row is a **card container with a 44px Delete button**; tapping the row body does **nothing**. This supersedes the "tappable expense-card rows" phrase of DEC-019.
- **Context:** DEC-019 and the approved preview described tappable rows, but the only per-row action in the app is **Delete**. A whole-row tap next to a destructive action invites accidental deletion; the app has no detail/edit view to open.
- **Options considered:** (1) **inert container + explicit 44px Delete** [chosen]; (2) whole-row tap opens a detail view (new screen — out of scope); (3) whole-row tap deletes (rejected: dangerous).
- **Excluded alternative:** a row tap that deletes — excluded: one mis-tap from irreversible data loss, against the project's "never lose an expense" priority.
- **Rationale:** an inert container with an explicit, quiet, thumb-sized button is the safe reading of "tappable card" for a list whose only action is destructive.
- **Consequences:** Now: REQ-110 AC2 states the row body does nothing. 3 months: revisit if an edit/detail view lands. 1 year: a row tap can then open it. Reversible: low.
- **Traces:** derives_from: [DEC-019, REQ-110], decided_by: [RVW-197]

### DEC-022 — Sprint-3 documents were committed directly on the main line (process deviation)

- **Sprint:** 3
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Record that the sprint-3 artefacts (`a2c01ff`) were committed **directly on `main`**, outside the branch/merge discipline, and that the review's "nothing is lost" note understated it.
- **Context:** AGENTS.md rule 3 allows only the plan, plan labels and merges on the main line; P12 treats main as sacred. The docs were written after the integration branch was cut, so committing them on the branch was impossible without merging first — the correct move, not taken.
- **Options considered:** (1) **record the deviation** [chosen]; (2) rewrite history to move the commit (rejected: history rewrite); (3) ignore it (rejected: it caused RVW-198).
- **Rationale:** a recorded deviation keeps the signal; the consequence (fixes that could not be applied on the reviewed branch) is already documented.
- **Consequences:** Now: the deviation is visible. 3 months: sprint docs should be written **before** cutting the integration branch, or merged forward before REVIEW. Reversible: n/a (record only).
- **Traces:** derives_from: [RVW-198, RVW-203]
