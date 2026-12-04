---
gse:
  type: methodology-feedback
  sprint: 3
  created: "2026-12-04"
  status: exported
---

# Sprint 3 — Methodology Feedback

## Summary

Sprint 3 delivered a visual overhaul cleanly, but the review exposed a pattern worth fixing in the method: **the artefacts that carry the truth are not the ones the checks measure.** The contrast tests measured a TypeScript mirror instead of the stylesheet; the review measured `reqs.md` and ignored the approved preview; a Gate decision was reversed inside an acceptance criterion; and the devil's-advocate section was pre-filled with a "resolved" claim before the pass ran. Each is the same failure shape — *a claim that can be green without being true*.

## Observations grouped by theme

### Theme 1: Test honesty — a mirror is not a test (HIGH)

**Observation:** every contrast assertion computed over `lightTokens`/`darkTokens` in `src/theme.ts`. No test compared those values to `App.css`. Changing a colour in the stylesheet left 173 tests green while the shipped UI could fail WCAG AA. The design document (DES-012) *promised* a drift guard; none existed.

**Source:** `tests/contrast.test.ts`, `tests/dark-theme.test.ts` (pre-fix), `src/theme.ts`, DES-012 · RVW-181, RVW-193.

**Proposed improvement:** the test-honesty checklist gains one question — *"which duplicate of the truth does this assertion measure, and what compares it to the real artefact?"* Every duplicated truth needs a comparison test with a negative control.

---

### Theme 2: Review self-governance — the integrity pass can be faked (HIGH)

**Observation:** the review's `## AI Integrity Findings` section contained a "resolved by this population" entry **before** the devil's advocate was invoked, and the artefact stayed `status: draft` while justifying twelve findings. Sprint 2's RVW-164 was the same defect, marked "fixed" — it recurred because the fix was a one-off population, not a mechanism.

**Source:** `docs/sprints/sprint-03/review.md` · RVW-192 (and Sprint 2's RVW-164).

**Proposed improvement:** a deterministic shape check — a review whose DA section is a placeholder, or whose `status` is `draft`, cannot be consumed by `/gse:fix` or `/gse:deliver`. Also require **one row per perspective with its finding IDs**, including "no findings" (the "six perspectives" were five: `architect` was listed twice).

---

### Theme 3: Artefact authority — the approved preview is a specification (MEDIUM)

**Observation:** the approved mockup already specified a quiet delete button, `tabular-nums` on the amount, and a muted small `h1`. The implementation dropped all three. The review read `reqs.md` only, re-derived two of them as fresh UX opinions, and never mentioned the third. The one artefact the user actually approved was not used as a review input.

**Source:** `preview.html` (approved), `review.md` RVW-183/184 · RVW-195.

**Proposed improvement:** add **preview conformance** as a review perspective for UI sprints — a rule-by-rule diff of the approved mockup against the shipped CSS.

---

### Theme 4: Decision traceability — a Gate decision can be reversed by an AC (MEDIUM)

**Observation:** DEC-019 (Gate, user-approved) promised "tappable expense-card rows". REQ-110 AC2 later stated that tapping the row body does nothing — a silent reversal of a user-facing promise, with no superseding DEC and no review finding.

**Source:** `decisions.md` DEC-019, `reqs.md` REQ-110 · RVW-197 (fixed by DEC-021).

**Proposed improvement:** an acceptance criterion that contradicts an existing DEC must cite a superseding DEC; the REQS activity should scan for that conflict.

---

### Theme 5: Branch/artefact ordering and state integrity (MEDIUM/LOW)

**Observation:** the sprint documents were committed **directly on the main line** after the integration branch was cut. Consequence: three review fixes targeted files that did not exist on the reviewed branch, and the follow-up commit titled "fix all review findings" silently skipped them (RVW-198). Separately, `plan.yaml` carried backfilled timestamps in an impossible order (REQ before COLLECT).

**Source:** `a2c01ff`, `4f8061d`, `.gse/plan.yaml` · RVW-198, RVW-201, RVW-203.

**Proposed improvement:** write the sprint artefacts **before** cutting the integration branch (or merge main forward before REVIEW); never write "fix all" without a per-ID checklist in the commit body; mark reconstructed timestamps as approximate.

## Totals

- **Observations collected:** 8
- **Themes produced:** 5
- **Severity split:** 2 HIGH · 4 MEDIUM · 2 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream:** none this session
