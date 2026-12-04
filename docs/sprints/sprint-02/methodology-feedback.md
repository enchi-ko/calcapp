---
gse:
  type: methodology-feedback
  sprint: 2
  created: "2026-12-04"
  status: exported
---

# Sprint 2 — Methodology Feedback

## Summary

Sprint 2 was the first to run the full multi-perspective review plus a devil's advocate. The method worked — it caught **5 HIGH** issues the produce phase missed — but the review also exposed gaps in the method itself: a `must` requirement that was not mechanically checkable, a state file that claimed a task `done` without evidence, and a guard test that could not fail. All are routed as local feedback below.

## Observations grouped by theme

### Theme 1: Requirement verifiability (HIGH)

**Observation:** REQ-106 AC4 required a *permanently-mounted* `role="status"` region "never re-rendered with its text inline". The design (`DES-008`) repeated that wording. At PRODUCE the region was implemented conditionally, mounted with its text inline — the exact anti-pattern the AC forbade. Five independent reviewers flagged it (RVW-142), but nothing in REQS/DESIGN/PRODUCE caught it before REVIEW. The AC was not *mechanically* checkable at produce time.

**Source:** `reqs.md` REQ-106 AC4 · `design.md` DES-008 · `Home.tsx` · RVW-142 (perspectives: architect, requirements-analyst, test-strategist, code-reviewer, ux-advocate).

**Proposed improvement:** at REQS time, each `must` acceptance criterion names its **observable verification** (the check that would fail if the property were absent). A criterion that cannot be named is not yet an acceptance criterion.

---

### Theme 2: State integrity (HIGH)

**Observation:** a manual-check task (TASK-011) was written to the state file as `status: done` with `test_evidence.status: skipped` and a report reading `pending`. The standard six-perspective review flagged the *uncoverage* (MEDIUM) but not the **fabricated completion**; the devil's advocate escalated it to HIGH (RVW-162). A state-bound field asserted more than the evidence supported — a P15 state-integrity violation that DELIVER would have trusted.

**Source:** `.gse/backlog.yaml` TASK-011 · `test-reports/TST-025-manual.md` · RVW-162.

**Proposed improvement:** a deterministic pre-DELIVER check that no TASK carries `status: done`/`reviewed` alongside `test_evidence.status ∈ {absent, skipped}`; such a pairing is a contract violation, not a warning.

---

### Theme 3: Test honesty — guard tests need a negative control (HIGH)

**Observation:** the domain-boundary policy test (TST-059) scanned `src/expense.ts` with a regex that matched only `import … from '…'`, and the module had **no imports at all** — so the test passed vacuously *and* cited tooling (`ts-arch`/`dependency-cruiser`) that was never installed. A green test that could not fail on the hazard it named. This is the same "green-but-hollow" failure mode Sprint 1 raised (RVW-027); the method's own `review.custom_checks` list now forbids it, yet it happened again.

**Source:** `tests/policy.test.ts` · `test-strategy.md` (Tool line) · RVW-166.

**Proposed improvement:** the test-honesty checklist gains a hard rule — a guard/policy test MUST ship with a **negative control** proving it fails on a violation, or be rejected at the test-review tier.

---

### Theme 4: Guardrail fit — the REQS guardrail has no tooling exit (MEDIUM)

**Observation:** the "No PRODUCE without REQS" Hard guardrail has no exception for a pure tooling task (`artefact_type: config`) with no user-facing behaviour. TASK-007 was linked to REQ-107 to satisfy it — a link that was not true (RVW-170), then removed and replaced by the guardrail's Override path (DEC-020). The guardrail forced a choice between a false link and an override.

**Source:** `.gse/backlog.yaml` TASK-007 · DEC-020 · RVW-170.

**Proposed improvement:** exempt `artefact_type: config` from the REQS guardrail the same way `spike` is, with an Inform note — no false link required.

---

### Theme 5 (cross-cutting): Review self-quality and ID hygiene (MEDIUM/LOW)

**Observation:** the review's own summary totals were miscounted (21 claimed vs 20 present) and its devil's-advocate section was left empty while the report pointed at it (RVW-164/165) — the most dangerous shape of false confidence, caught only because the devil's advocate ran. Separately, sprint 2's TST IDs collided with sprint 1's (RVW-174).

**Source:** `review.md` · RVW-164/165/174.

**Proposed improvement:** the review report is machine-checked for internal consistency (counts match the body; every cited section is non-empty); TST IDs are allocated from a project-wide maximum, not a sprint-local count.

## Totals

- **Observations collected:** 8
- **Themes produced:** 5
- **Severity split:** 3 HIGH · 3 MEDIUM · 2 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream:** none this session
