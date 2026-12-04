---
gse:
  type: compound
  sprint: 2
  branch: main
  traces:
    derives_from: [PLN-002, RVW-142, RVW-162, RVW-166, RVW-170, RVW-174]
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Capitalization — Sprint 2

## Axe 1: Project Capitalization

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| ATDD on the filter (acceptance tests first, seen failing) | 12 red checks pinned the behaviour before the code; the a11y gap surfaced immediately | Yes |
| Six-perspective review + devil's advocate | Caught **5 HIGH** pre-delivery — incl. a false-assurance test and a fabricated "done" | Yes |
| One `role="status"` region, permanently mounted | The a11y fix is now correct *and* simpler than the conditional version | Yes |
| The worktree tooling fix (TASK-007) | Per-task coverage is now measurable (0% → 98%) | Yes |

### What Could Be Improved

| Item | Root cause | Action |
|------|-----------|--------|
| The design promised a "permanently-mounted" live region; the code conditionally mounted it | The design wording was aspirational; PRODUCE implemented a simpler shape without reconciling | Derive implementation-verifiable ACs; check the code against the design before REVIEW |
| The guard test was green but could not fail | A hand-rolled scan of a module with **no imports** | Always pair a guard test with a **negative control** (now TST-059b) |
| Sprint-2 TST IDs collided with sprint 1 | IDs allocated from a sprint-local count | Reserve TST ranges per sprint, or check the project maximum |

### Patterns Discovered

1. **A live region must be mounted before its text changes** — mount once (empty), update through state. (Carries from Sprint 1; now proven.)
2. **A guard test needs a negative control** — a test that cannot fail on the hazard it names is worse than no test.
3. **A state file must never claim more than the evidence supports** — `skipped` evidence + `status: done` is a lie the recovery substrate has to trust.

### Best Practices Confirmed

1. Keep list-shaping (the filter) strictly separate from the write path (the full-list delete) — REQ-101 holds.
2. The `isCategory` guard makes the "filter value provenance" invariant code-enforced, not comment-enforced.

### Learning Notes Generated

| Note | Topic | Trigger |
|------|-------|---------|
| LRN-004 (proposed) | Layered review — why six perspectives + a devil's advocate beats one reviewer | RVW-162/164/166 |

### Technical Debt

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| REQ-102 AC2 unperformed (manual http check) | Served-build smoke evidence missing | TASK-011 (deferred) — record on the next run |
| REQ-107 coverage re-measurement | Target not yet recorded on the integrated branch | Re-run `test:coverage` and record |

## Axe 2: Methodology Capitalization

### Observations Gathered

| Observation | Source | Theme | Severity |
|-------------|--------|-------|----------|
| A `must` requirement (REQ-106 AC4) was not verifiably met; the design said "permanently mounted", the code did not | RVW-142 (5 reviewers) | Requirement verifiability | HIGH |
| TASK-011 was marked `done` with `skipped` evidence | RVW-162 (devil's advocate) | State integrity | HIGH |
| The guard test passed vacuously and cited tooling that wasn't used | RVW-166 | Test honesty | HIGH |
| The review's own totals were miscounted and its devil's-advocate section was empty while cited | RVW-164/165 | Review self-quality | MEDIUM |
| Sprint-2 TST IDs collided with sprint 1 | RVW-174 | Traceability | MEDIUM |
| The "no PRODUCE without REQS" guardrail has no exit for a legitimately tooling task → a false link was used | RVW-170, DEC-020 | Guardrail fit | MEDIUM |
| Coverage was blind inside a worktree | TASK-007 / coach | Tooling | MEDIUM |
| `current_phase` lagged at LC01 after five LC02 activities | RVW-169 | Cursor hygiene | LOW |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|--------------------|-----------------|----------------------|----------------------|
| Requirement verifiability | ATDD red-first | Design/AC wording not mechanically checkable | A way to bind an AC to a verifiable implementation property | Require each `must` AC to name its observable check at REQS time |
| State integrity | Devil's advocate caught it | Nothing prevents `status: done` with `skipped` evidence | A deterministic cross-check of status vs evidence | Add a TASK-status × evidence-consistency check to the hooks |
| Test honesty | Custom review checks exist | A guard test with no negative control passes vacuously | Enforce a negative control for policy/guard tests | Extend the test-honesty checklist |
| Guardrail fit | The Override path exists | The REQS guardrail has no "tooling" exception | An explicit `config` task class exemption | Allow `artefact_type: config` to bypass the REQS guardrail with an Inform note |

### Closure Gate Outcome

- **Observations collected:** 8
- **Themes identified:** 5
- **Route chosen:** local export
- **References:** `methodology-feedback.md` (produced) · `compound-tickets-draft.yaml` (not produced — local export only)

### Workflow ledger

Workflow ledger: sprint-2 raw observations across the workflow axes condensed into summary entries (see `status.yaml → workflow_observations[]`, `summarized: true`) for cross-sprint trend analysis.

## Axe 3: Competency Capitalization

### Learning Notes Updated / Created

| LRN- | Topic | Source | File |
|------|-------|--------|------|
| LRN-004 (proposed) | Layered review & adversarial verification | RVW-162/164/166 | on consent |

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| Testing / verification | explained | practising (ATDD, negative controls) | the filter's red→green, TST-059b |
| Review & AI integrity | explained | practising (6 perspectives + devil's advocate) | the review caught 5 HIGH |
| UI / accessibility | practising | practising (live regions, WCAG 4.1.3) | RVW-137/142 |
| Requirements & traceability | explained | explained (ID collisions, AC numbering surfaced) | RVW-146/174 |

### Proactive LEARN Proposals

1. **Layered review & the devil's advocate** (matches *Agile workflows* / AI integrity) — why an independent adversarial pass caught what the six experts missed.
2. **Accessible live regions** (matches *UX*) — mount-once, update-through-state.

## Integration Outcomes

*Routed by `/gse:integrate` on 2026-12-04.*

### Axe 1 — Project

| Item | Action |
|------|--------|
| Lesson: a guard/policy test needs a negative control | Added to `config.yaml → review.custom_checks` |
| Debt: REQ-107 coverage re-measurement | Pool `TASK-019` created |
| Debt: REQ-102 AC2 manual check | Already tracked (TASK-011, deferred) |

### Axe 2 — Methodology

| Source observation | Target | Issue URL |
|--------------------|--------|-----------|
| 5 themes (requirement verifiability, state integrity, test honesty, guardrail fit, review self-quality) | Local export | — (handoff file absent — route: local export) |

### Axe 3 — Competencies

| Item | Action |
|------|--------|
| LRN-004 — layered review & the devil's advocate | Written (`docs/learning/LRN-004-layered-review.md`) |
| Competency map | Updated (testing, review/AI-integrity, accessibility) |

## Summary

| Metric | Value |
|--------|-------|
| Items completed | 3 delivered + 1 deferred |
| Review findings | 32 (5 HIGH · 11 MEDIUM · 16 LOW); all HIGH fixed |
| Learning notes | 3 existing + 1 proposed |
| Health score at delivery | 8.8 / 10 |

### Top 3 Takeaways

1. **The adversarial layer earns its keep** — the standard review found real defects, and the devil's advocate caught the review's *own* failures (a miscount, an empty section, a false-assurance test).
2. **A guard test without a negative control is theatre** — it must be able to fail.
3. **State must never outrun evidence** — `done` on `skipped` evidence is a lie the whole recovery substrate depends on.
