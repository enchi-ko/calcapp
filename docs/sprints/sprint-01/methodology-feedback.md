---
gse:
  type: methodology-feedback
  sprint: 1
  created: "2026-12-04"
  status: exported
---

# Sprint 1 — Methodology Feedback

<!-- Target: docs/sprints/sprint-01/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1 or 3). -->
<!-- This is the AUTHORITATIVE format — compound.md references this template. -->

## Summary

Two tooling observations from running sprint 1 end-to-end. The headline is a **presentation
gap in the dashboard**: it reports review findings by the severity at which they were *raised*,
without distinguishing *resolved* from *open* — so a healthy "found-and-fixed" sprint can read
as if it still has open HIGH findings. Chosen route: **local export** (share with the
maintainer; not submitted upstream from this session).

## Observations grouped by theme

### Theme 1: Dashboard counts findings raised, not findings open

**Observation:** `count_review_findings` (`.opencode/tools/dashboard.py`) tallies every
`RVW-NNN [HIGH]` occurrence in `docs/sprints/sprint-{NN}/review.md` regardless of the row's
status. Sprint 1 legitimately **raised 2 HIGH findings and fixed both** (RVW-027 — hollow
screen test, TASK-008; RVW-039 — silent data loss, TASK-002), yet the dashboard renders
`Review Findings — HIGH: 2`, which reads as *2 open HIGH findings*. The project state agrees
there are none: `.gse/status.yaml → review_findings_open: 0`, and both findings are `fixed`
in `review.md`. The metric conflates "raised" (a quality signal) with "open" (a risk signal).

**Source:** `docs/sprints/sprint-01/review.md` (RVW-027, RVW-039 — both `fixed`);
`.gse/status.yaml → review_findings_open: 0`; `.opencode/tools/dashboard.py →
count_review_findings` (lines 356-378); `docs/dashboard.html` (Review Findings badge).

**User quote:** *"according to my dashboard we have 2 high review findings"*

**Proposed improvement:** Either (a) parse the per-finding status and show **open** vs
**resolved** counts (e.g. `HIGH: 0 open (2 fixed)`), or (b) relabel the badge
"Findings raised" so it does not read as a risk indicator. A resolved-ratio already exists as
the `review_findings` health dimension, so the raw badge should be the *open* count.

---

### Theme 2: The `protect_main` guardrail reads the shell's workdir, not a `cd` inside the command

**Observation:** the guardrail plugin (`.opencode/plugins/gse-guardrails.ts`) resolves the
Git working directory from the shell tool's `workdir` argument. When a commit is issued as
`cd <worktree> && git commit …` (the folder change inside the command), the plugin sees the
project root and concludes it is on `main` — blocking a legitimate commit **on a feature
branch**. It fired exactly once this sprint, on the field-coverage branch; re-running with the
workdir set correctly succeeded. The check is right in intent (protect `main`) but wrong in
detection for the `cd`-in-command pattern.

**Source:** `.opencode/plugins/gse-guardrails.ts` (lines 11-52); the blocked commit on branch
`gse/sprint-01/test/field-coverage`; recovery by setting the tool `workdir`.

**Proposed improvement:** resolve the branch with `git -C <dir> rev-parse --abbrev-ref HEAD`
using the directory the commit actually runs in (following a leading `cd …` in the command
string), or read the worktree's own `HEAD` rather than the root `.git/HEAD`.

---

## Totals

- **Observations collected:** 2
- **Themes produced:** 2
- **Severity split:** 1 HIGH (dashboard) / 1 MEDIUM (guardrail detection) / 0 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream** (if applicable): none submitted this session

## Next steps

- Discuss with the maintainer, or run `/gse:integrate --axis methodology` to submit either
  theme as an issue upstream (`.opencode/gse.json → repository`).
- Re-check the dashboard theme after a future update.
