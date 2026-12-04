---
gse:
  type: compound
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [PLN-001, RVW-027, RVW-039]
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Capitalization — Sprint 1

## Axe 1: Project Capitalization

_What was learned during this sprint that improves future production._

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| Red→green TDD on every task | Each task shipped with evidence, not assertions | Yes |
| Multi-perspective review (incl. devil's advocate) | Caught **two real defects** before delivery — a hollow test (RVW-027) and silent data loss (RVW-039) | Yes |
| "Never lose" decision (DEC-017) | Turned the sprint's top priority ("never lose an expense") into an enforced contract | Yes |
| One shared `Message` component | The "icon + bold + colour, never colour alone" rule lives in one place | Yes |

### What Could Be Improved

| Item | Root Cause | Action |
|------|-----------|--------|
| "Gap filled" over-reached on the on-screen bad-date test | The check re-ran an already-covered path; the claim outran the evidence | Prefer proving a claim with a check that *fails* when the behaviour is absent (now a habit; TST-019 fixed this way) |
| The skipped-rows notice said "nothing was deleted" before that was true | Copy written from the preview before the write-path was safe | Derive user-facing claims from the implementation, not the intent |
| Existing tests needed reconciliation when the storage shape changed | The API change rippled through call sites/tests | Accept as normal; keep tests tied to behaviour, not shape |

### Patterns Discovered

1. **A fail-soft read is a data-loss trap** — never derive a write from a read that may have failed. Signal the failure, refuse the write, and carry unreadable rows forward. (Applies to any store.)
2. **A live region must be injected after mount** to be announced — a `role="status"` rendered with its text already inside is usually not read.
3. **Status must never be colour alone** — pair an icon (aria-hidden) + bold text + colour.

### Best Practices Confirmed

1. **Every implemented test carries its `TST-NNN`** — makes the deterministic orphan check meaningful.
2. **Distinct accessible names per row** (`aria-label` per Delete button) — otherwise a screen-reader/voice user cannot target one.
3. **Trace the decision, not just the code** — DEC-015 (category exact match) and DEC-017 (never lose) removed "whatever the code happens to do" ambiguity.

### Technical Debt

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| Coverage/lint can't see a task worktree (0% inside `.worktrees/**`) | Per-task coverage evidence is blank | TASK-007 (queued) |
| TST-021 (end-to-end retry after a failed save) deferred | The recovery half of REQ-002 AC1 is unproven end-to-end | Implement when the file is next touched |
| TST-025 (http-build smoke) unperformed | REQ-102 AC2 lacks human evidence | Manual browser check (recorded as pending) |

### Learning Notes Generated

| Note | Topic | Trigger |
|------|-------|---------|
| LRN-003 (proposed) | Testing what you actually claim — hollow tests & declared-vs-delivered drift | RVW-027, RVW-043 |

## Axe 2: Methodology Capitalization

### Observations Gathered

| Observation | Source | Theme | Severity |
|-------------|--------|-------|----------|
| Dashboard badge counts findings *raised*, not *open* — 2 fixed HIGH read as open | `dashboard.html`; `dashboard.py`; user quote | Dashboard clarity | HIGH |
| `protect_main` reads the shell `workdir`; a `cd … && git commit` looks like `main` and blocks a real feature-branch commit | `.opencode/plugins/gse-guardrails.ts`; blocked commit on `test/field-coverage` | Guardrail detection | MEDIUM |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|--------------------|-----------------|----------------------|----------------------|
| Dashboard findings clarity | Review caught and closed defects | Badge shows raised, not open | An open-vs-resolved split | Show `HIGH: 0 open (2 fixed)` or relabel "Findings raised" |
| Guardrail branch detection | Protects `main` | Mis-detects branch when `cd` is inside the command | Follow the leading `cd` / read the worktree HEAD | Resolve branch from the commit's actual directory |

### Closure Gate Outcome

- **Observations collected:** 2
- **Themes identified:** 2
- **Route chosen:** local export
- **References:**
  - `methodology-feedback.md`: produced
  - `compound-tickets-draft.yaml`: not produced (local export only)

## Axe 3: Competency Capitalization

### Learning Notes Updated / Created

| LRN- | Topic | Source (sprint evidence) | Note file |
|------|-------|--------------------------|-----------|
| LRN-001 | Why inventory precedes planning | sprint 0 | `docs/learning/LRN-001-collect-before-planning.md` |
| LRN-002 | Red→green commits | sprint 1 | `docs/learning/LRN-002-red-green-commits.md` |
| LRN-003 (proposed) | Test what you claim — avoid hollow tests | RVW-027, RVW-043 | `docs/learning/LRN-003-*` (on consent) |

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| Git & version control | explained | practised (branches, worktrees, merges, tags) | sprint 1 delivery, v0.2 |
| Agile workflows | explained | practising (sprint cycle end-to-end) | collect→…→deliver |
| Review-driven development | not covered | explained | reviews caught 2 real defects |
| UX / accessibility | explained | practising (table, live regions, colour-not-alone) | TASK-006, TST-018 |

### Proactive LEARN Proposals

1. **Accessibility: status without colour alone + live regions** (matches your *UX* goal) — you saw `role="alert"`/`role="status"`, icon + bold text, and the "inject after mount so it announces" trick this sprint.
2. **Test what you claim** (matches *Agile workflows*) — the review found a test that looked like proof but wasn't (RVW-027).

## Integration Outcomes

*Routed by `/gse:integrate` on 2026-12-04 (Axe 2 route: local export — no upstream issues submitted).*

### Axe 1 — Project

| Item | Action |
|------|--------|
| Technical debt: TST-021 (e2e retry after a failed save) | Pool `TASK-010` created |
| Technical debt: TST-025 (http-build smoke) | Pool `TASK-011` created |
| Technical debt: worktree coverage/lint gap | Already queued (`TASK-007`) |
| Prevention strategies (DEC-017, RVW-027, RVW-039) | Added to `config.yaml → review.custom_checks` (3 items) |

### Axe 2 — Methodology (Submitted Issues)

| Source observation | Target | Issue URL |
|---------------------|--------|-----------|
| — | — | — (route: local export — handoff file absent) |

### Deferred

| Source observation | Reason | Re-propose when |
|---------------------|--------|-----------------|
| Dashboard clarity theme | User chose local export | If it recurs, or on request |
| Guardrail detection theme | User chose local export | If it recurs, or on request |

### Axe 3 — Competencies

| Item | Action |
|------|--------|
| LRN-003 | Already written (`docs/learning/LRN-003-test-what-you-claim.md`) |
| Competency map | Already updated (git-branching-and-merge, review-driven-development, accessibility-patterns) |

## Summary

### Key Metrics

| Metric | Value |
|--------|-------|
| Items completed | 6 sprint tasks (+ 3 ad-hoc: steps 8, 9, 7 queued) |
| Complexity consumed | 7 of 7 plan points (sprint goal met) |
| Review findings resolved | 2 HIGH + 15 MEDIUM + 21 LOW, all addressed |
| Learning notes generated | 2 existing + 1 proposed |
| Health score delta | n/a (health recompute pending) |

### Top 3 Takeaways

1. **The review loop earns its keep** — two HIGH defects (a hollow test, silent data loss) were caught *before* delivery; keep reviewing even small tasks.
2. **Never derive a write from a read that may have failed** — the single most valuable engineering rule this sprint (DEC-017).
3. **A claim is only as good as the check that would fail without it** — several findings were "green but hollow"; strengthen assertions so they prove the behaviour they name.
