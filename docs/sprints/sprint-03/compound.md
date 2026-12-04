---
gse:
  type: compound
  sprint: 3
  branch: main
  traces:
    derives_from: [PLN-003, DEC-019, RVW-181, RVW-192, RVW-195, RVW-197, RVW-198]
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Capitalization — Sprint 3

## Axe 1: Project Capitalization

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| Token layer before components | One vocabulary; dark mode cost almost nothing on top | Yes |
| Static mockup approved before code | The user reacted to the look, not to a half-built app | Yes |
| Requirements quality pass (RQ-06..21) | Caught the WCAG 1.4.11 border failure *before* any code | Yes |
| Six perspectives + devil's advocate | 2 HIGH + 6 MEDIUM fixed pre-delivery; the DA found 15 more | Yes |

### What Could Be Improved

| Item | Root cause | Action |
|------|-----------|--------|
| Contrast tests asserted a TS mirror, not the stylesheet | The mirror was convenient; nobody wrote the comparison | Assert the artefact, not a copy of it (now TST-063d) |
| The approved preview was never used as the review's spec | The review read `reqs.md` only | Add "preview conformance" to the review checklist |
| A Gate decision (DEC-019 "tappable rows") was reversed inside an AC | The reversal felt like a detail | A reversal of a Gate decision needs its own DEC (now DEC-021) |
| Docs written after the integration branch was cut | Ordering convenience | Write sprint docs before cutting the branch |

### Patterns Discovered

1. **A mirror is not a test.** Any duplicate of the truth needs a comparison test with a negative control.
2. **The approved preview is a specification.** If it isn't diffed, its promises silently evaporate.
3. **Dark mode is an edge test for every surface** — not just text: cards, borders, native widgets, links.

### Best Practices Confirmed

1. Tokens + `color-scheme` makes native widgets follow the theme for free.
2. `clamp()` for the hero number keeps the hierarchy right at every width.
3. A quiet, outlined destructive control next to a primary one.

### Learning Notes Generated

| Note | Topic | Trigger |
|------|-------|---------|
| LRN-005 (proposed) | Testing what you ship, not a copy of it | RVW-181/193 |

### Technical Debt

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| Phone table loses ARIA roles | Screen-reader row/column context on phones | Explicit roles or a real list view (DES-014 limit) |
| Mirror→CSS direction unguarded | A CSS-only token rename goes unnoticed | Extend TST-063d to the reverse direction |
| No CSP on GitHub Pages | Defence-in-depth only | Separate task tracing RVW-018 |

## Axe 2: Methodology Capitalization

### Observations Gathered

| Observation | Source | Theme | Severity |
|-------------|--------|-------|----------|
| Contrast tests validated a TypeScript mirror; the CSS could drift freely | RVW-181, RVW-193 | Test honesty | HIGH |
| The review's AI-integrity section was pre-filled with a "resolved" claim before the pass ran | RVW-192 | Review self-governance | HIGH |
| The review never diffed against the approved preview, re-deriving its promises as opinions | RVW-195 | Artefact authority | MEDIUM |
| A Gate decision's promise was reversed inside an acceptance criterion, with no DEC | RVW-197 | Decision traceability | MEDIUM |
| Three fixes could not apply on the reviewed branch; the "fix all" commit claimed them anyway | RVW-198 | Branch/artefact ordering | MEDIUM |
| A `must` AC (type scale) was unimplemented and graded as a nit | RVW-199 | Severity calibration | MEDIUM |
| "Six perspectives" were five (architect listed twice) | RVW-204 | Review coverage | LOW |
| Plan timestamps were backfilled out of order | RVW-201 | State integrity | MEDIUM |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|--------------------|-----------------|----------------------|----------------------|
| Test honesty | Negative controls exist and are used | A mirror can be green while reality drifts | A rule: any duplicated truth needs a comparison test | Extend the test-honesty checklist: "what duplicate of the truth does this assert?" |
| Review self-governance | The DA caught it | The DA section can be pre-filled; perspectives can be miscounted | A deterministic shape check on review.md | Reject a review whose DA section is a placeholder or whose `status` is `draft`; require one row per perspective |
| Artefact authority | The preview is approved and concrete | Reviews read requirements only | "Preview conformance" perspective | Add it to the review perspectives for UI sprints |
| Decision traceability | DECs are written and cited | A Gate decision can be reversed by a later AC | A check that a reversal cites a superseding DEC | Flag an AC that contradicts an existing DEC |
| Branch/artefact ordering | Branches are cut cleanly | Docs written after the cut cannot be fixed on the branch | Ordering rule | Write sprint artefacts **before** cutting the integration branch |

### Closure Gate Outcome

- **Observations collected:** 8
- **Themes identified:** 5
- **Route chosen:** local export (same as sprints 1–2; say the word if you want upstream tickets instead)
- **References:** `methodology-feedback.md` (produced) · no ticket draft

## Axe 3: Competency Capitalization

### Learning Notes Updated / Created

| LRN- | Topic | Source | File |
|------|-------|--------|------|
| LRN-005 (proposed) | Testing what you ship, not a copy of it | RVW-181/193 | on consent |

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| UI / accessibility | practised | **practised+** (WCAG 1.4.11 non-text contrast, dark-theme surfaces, `color-scheme`) | TST-063/072/076/077 |
| Design tokens | not covered | explained (single source of truth, theme overrides) | TASK-015 |
| Review / AI integrity | practising | practising+ (adversarial review caught its own faked section) | RVW-192 |

### Proactive LEARN Proposals

1. **Testing what you ship** (matches *Agile workflows*) — why a mirror test is a trap and what a negative control buys.
2. **Design tokens & dark mode** (matches *UX*) — one vocabulary, two themes, native widgets.

## Integration Outcomes

*Routed by `/gse:integrate` on 2026-12-04.*

### Axe 1 — Project

| Item | Action |
|------|--------|
| Lesson: assert the artefact, not a copy of it | Added to `config.yaml → review.custom_checks` |
| Lesson: UI sprints must diff against the approved preview | Added to `config.yaml → review.custom_checks` |
| Debt: phone table loses ARIA roles | Pool `TASK-020` created |
| Debt: mirror→CSS direction unguarded | Pool `TASK-021` created |
| Debt: no CSP on GitHub Pages | Pool `TASK-022` created |

### Axe 2 — Methodology

| Source | Target | Issue URL |
|--------|--------|-----------|
| 5 themes (test honesty, review self-governance, artefact authority, decision traceability, branch ordering) | Local export | — (route: local export) |

### Axe 3 — Competencies

| Item | Action |
|------|--------|
| LRN-005 — test what you ship, not a copy of it | Written (`docs/learning/LRN-005-test-what-you-ship.md`) |
| Competency map | Updated (UI/a11y, design tokens, testing-what-you-ship) |

## Summary

| Metric | Value |
|--------|-------|
| Items completed | 4 of 4 |
| Review findings | 13 + 15 AI-integrity; all HIGH/MEDIUM fixed |
| Learning notes | 4 existing + 1 proposed |
| Health score at delivery | 8.8 / 10 |

### Top 3 Takeaways

1. **Test the artefact, not your copy of it** — a mirror that is never compared is decoration.
2. **The approved preview is the spec** — if the review doesn't diff it, the user's approval means nothing.
3. **An integrity pass must be able to fail** — a pre-filled "resolved" is worse than no section at all.
