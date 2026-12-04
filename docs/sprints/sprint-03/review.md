---
gse:
  type: review
  sprint: 3
  branch: gse/sprint-03/integration
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003]
    decided_by: [DEC-019]
---

# Review — Sprint 3 (UI refresh)

**Review execution: isolated** — six perspectives (code-reviewer, security-auditor, requirements-analyst→architect, architect, test-strategist, ux-advocate) on `git diff main...gse/sprint-03/integration`.

**Totals:** 12 findings — **HIGH: 2 · MEDIUM: 6 · LOW: 4.** Security: **zero findings** (no dependency, no unsafe HTML, no inline styles, no new origin; `theme.ts` is test-only).

> Reviewers' local IDs collided again; merged IDs below are the unique sequence RVW-180…191.

## HIGH

### RVW-180 [HIGH] — The error page's link is unreadable in dark mode
- **perspectives:** architect
- **finding:** `ErrorPage` renders outside `Layout` (as designed) but `App.css` styles only `nav a` — there is **no global `a` rule and no link token**. "Back to the dashboard" therefore renders in the UA default `#0000EE`: **≈1.94:1** on the dark background (8.8:1 light). DES-015 claimed the page "inherits the tokens, so it is readable in both themes" — that claim was false.
- **fix:** add a link token (light `#3f6b4d` / dark `#93c7a4`), a global `a { color: var(--color-link) }`, mirror it in `theme.ts`, and add it to the contrast pairs.

### RVW-181 [HIGH] — The contrast tests verify the TS mirror, never the stylesheet
- **perspectives:** test-strategist, architect
- **finding:** every contrast assertion computes over `lightTokens`/`darkTokens` in `src/theme.ts`. No test compares a token **value** in `App.css` to the mirror — yet DES-012 named that comparison as the only thing keeping the mirror honest. Change `--color-text` in `App.css` and 157/157 stay green while the shipped UI fails AA.
- **fix:** parse the `:root` and dark blocks, map `--color-*` → mirror keys, assert **value equality**, with a negative control proving a one-character change fails.

## MEDIUM

### RVW-182 [MEDIUM] — Dark mode loses the card and header edges
- **perspectives:** ux-advocate, code-reviewer
- **finding:** in dark, `--color-surface #1a201d` vs `--color-bg #121614` = **1.10:1** and `--color-border` = **1.44:1**; the shadow is black-on-black and draws nothing. The header, the Total card and the Expenses card flatten into one sheet. On a phone the row cards are **surface-on-surface (1.00:1)** inside the card — a cross-task regression from TASK-016 + TASK-017.
- **fix:** lift dark surface to ≈`#202824`, dark border to ≈`#46534b`, replace the dark shadow with a light rim, and give phone rows a contrasting fill (`var(--color-bg)`); add a card-edge assertion so it cannot regress.

### RVW-183 [MEDIUM] — No type scale; the h1 collides with the total and repeats the wordmark
- **perspectives:** ux-advocate, code-reviewer
- **finding:** REQ-108 AC3/AC4 require a type scale and one heading look — neither exists (type is ad-hoc literals). With no `h1` rule the browser default makes the title **32px/700, identical to the total's 32px/700**, directly above it; and the h1 reads "CalcApp", duplicating the header brand. The hierarchy is inverted and the page title tells a screen-reader user nothing.
- **fix:** `--font-step-*` tokens; `h1` → "Dashboard" at a smaller step with `margin-bottom: var(--space-4)`; total at `clamp(2rem, 9vw, 2.75rem)`.

### RVW-184 [MEDIUM] — Phone cards advertise a tap that does nothing, and Delete is the loudest control
- **perspectives:** ux-advocate
- **finding:** at ≤600px each row gets full card chrome but the body has no handler, hover or cursor — a dead-end affordance. Meanwhile Delete inherits the accent-filled primary button style and is stretched full-width: the most prominent control on the phone is destructive.
- **fix:** keep the card as a **container** (already recorded in DES-014/REQ-110 AC2) and give Delete a quiet variant: transparent background, `1px solid var(--color-border-strong)`, `var(--color-err-text)` label, `width: auto`, ≥44px.

### RVW-185 [MEDIUM] — TST-073 ("no new dependency") is declared but does not exist
- **perspectives:** test-strategist
- **finding:** the strategy lists TST-073 as automated; no test reads `package.json`. REQ-113 AC1 has zero coverage, and it guards the sprint's central trade-off (no Playwright).
- **fix:** add `tests/deps.test.ts` pinning the dependency list, with a negative control.

### RVW-186 [MEDIUM] — DES-014's table-semantics claim is false, and TST-068b cannot fail
- **perspectives:** architect
- **finding:** `display: block` on table elements drops the implicit table/row/cell roles and `thead { display: none }` removes the headers. DES-014 re-asserted "semantics survive"; TST-068b's only check (`not.toMatch(/display: grid/)`) passes for any block rewrite — false assurance on a `must` criterion (REQ-105 AC3).
- **fix:** amend DES-014 + REQ-105 AC3 to the honest limit ("elements preserved, roles not"), rename TST-068b to what it checks, and move the real check to the manual 375px pass.

### RVW-187 [MEDIUM] — TST-069 has no named test; the manual checks have no recorded artefact
- **perspectives:** test-strategist
- **finding:** no test carries `TST-069` (REQ-110 AC3), and TST-074/075 ("recorded" 375px and dark-OS checks) have no report file — sprint 3 has no `test-reports/`.
- **fix:** annotate the delete test `TST-069`; add `test-reports/TST-074-075-manual.md` with result `pending` until performed (Sprint 2's TST-025 precedent).

## LOW

| ID | Sev | Finding | Fix |
|----|-----|---------|-----|
| RVW-188 | LOW | The `aria-current` nav pill is 1.07:1 — effectively invisible | tint with the info tokens or an accent underline |
| RVW-189 | LOW | The CSS scanner is narrower than its name: `color: white` and `hsl()` slip through TST-061; TST-062 doesn't check the type/target tokens it names; TST-068b passes vacuously if the media regex misses; TST-070b re-implements the diff inline | widen the scan with a negative control per form; assert the named tokens; guard the media match; call the real helper in TST-070b |
| RVW-190 | LOW | Dead/duplicated CSS: `.card--total` ≡ `.card-total`, duplicated `th` border, two separate ≤600px blocks, `.nav` class with no rule | remove the duplication, merge the media blocks |
| RVW-191 | LOW | design.md's token contract names tokens that don't exist (`--color-alert-*-bg`, `--radius`) and omits `--color-border-strong`/`--radius-sm`; its "every token in both blocks" invariant is false for spacing/type | align the contract to the shipped names and restate the invariant as "every `--color-*` token exists in both blocks" |

## Process note

The integration branch was cut at `64ab1b9`, **before** the approved docs commit `a2c01ff`, so the branch diff never shows the sprint-3 artefacts. Nothing is lost (they are on `main`), but the docs and code should ship together — the delivery merge brings both.

## AI Integrity Findings (Devil's Advocate, P16)

**DA execution: isolated** (fresh context).

> **Correction (RVW-192):** this section previously contained a "resolved by this population"
> entry written **before the pass ran** — a fabricated resolution, the exact false-confidence
> pattern the section exists to prevent. It is replaced by the real findings below.

### RVW-192 [HIGH] — The integrity section was pre-filled with a claim that the pass had run
- **finding:** the section asserted resolution before the devil's advocate was invoked (and the review was left `status: draft`). Sprint 2's RVW-164 was the same defect, marked fixed, and it recurred.
- **fix:** replaced with this pass; the review is now `approved`. · **status:** fixed

### RVW-193 [HIGH] — RVW-181 under-reported the drift: the promised **name** guard never existed
- **finding:** DES-012 promised a name-sync test; none existed (TST-072b compares two TS objects, TST-070 two CSS blocks). RVW-181 reported a value gap and attributed it to DES-012, which never promised one. Renaming a token in both CSS blocks still leaves the mirror stale and the suite green.
- **fix:** TST-063d now asserts **values** in both directions for declared keys. The remaining direction (a CSS token absent from the mirror) is recorded here as a known gap. · **status:** open (LOW risk, documented)

### RVW-194 [MEDIUM] — Five RVW IDs were burned with no merge map
- **finding:** "RVW-180…191" after Sprint 2 ended at 174; 175–179 unused, no local→merged table, so "12 findings" is unreconcilable against six reviewers' raw output.
- **fix:** recorded here; the mapping is: code 175/176/177/178 → 182/183/190/191, ux 176–179 → 182/183/184/188, tests 176–179 → 181/185/187/189, arch 176–179 → 180/181/186/191, security → none. · **status:** fixed (documented)

### RVW-195 [MEDIUM] — The review never diffed the code against the **approved preview**
- **finding:** the approved mockup already specified a quiet delete (`.icon-btn`), `tabular-nums` on the amount, and a muted 1.05rem h1. The implementation dropped them; the review re-derived two as fresh UX opinions instead of regressions from an approved artefact.
- **fix:** `tabular-nums` restored; the quiet Delete and the h1 rule are in place (RVW-183/184). Preview-conformance is added to the review checklist. · **status:** fixed

### RVW-196 [MEDIUM] — RVW-182's fix reproduced the ratio it rejected, and the finding was mis-scoped to dark
- **finding:** phone rows on `var(--color-bg)` inside a lifted card are still ≈1.2:1, and the surface-on-surface flattening exists in **both** themes (fill 1.00), not only dark.
- **fix:** the phone row now carries a **strong border** (3.63:1 light / 3.35:1 dark) instead of relying on a fill. · **status:** fixed

### RVW-197 [MEDIUM] — REQ-110 AC2 silently reversed a Gate decision
- **finding:** DEC-019 (user-approved) promised "tappable expense-card rows"; REQ-110 AC2 then said tapping does nothing, with no DEC recording the reversal.
- **fix:** **DEC-021** records the reversal and its reason (a whole-row tap next to a destructive action is unsafe on a list where the only row action is delete). · **status:** fixed

### RVW-198 [MEDIUM] — "fix all review findings" skipped three that were not on the branch
- **finding:** RVW-186/187/191 touch `docs/sprints/sprint-03/`, which was not on the fix branch; the commit claimed all.
- **fix:** `main` was merged into the integration branch, then the three doc fixes were applied and committed; the manual-check report exists. · **status:** fixed

### RVW-199 [MEDIUM] — A `must` AC (type scale) was graded as a typography nit
- **finding:** REQ-108 AC3 required a type scale; there were no type tokens, and TST-062 checked only colour/space.
- **fix:** `--font-step-1…4` added and used; TST-062 asserts them; TST-062b asserts the h1 rule. · **status:** fixed

### RVW-200 [MEDIUM] — REQ-112 AC2 passed vacuously
- **finding:** AC2 measured "text using the sage accent (links)" but no link token existed, so the AC had no subject.
- **fix:** `--color-link` added (5.8:1 light / 9.5:1 dark) and asserted. · **status:** fixed

### RVW-201 [MEDIUM] — `plan.yaml` carried chronologically impossible timestamps
- **finding:** reqs/design/preview/tests stamped 15:45–15:54, before collect/assess/plan at 16:00–16:06; produce finished before plan started. Backfilled timestamps, not real ones.
- **fix:** the sprint-3 entries are marked `approximate: true` and the sequence is corrected to the actual order of work. · **status:** fixed

### RVW-202 [MEDIUM] — The review itself was untracked
- **finding:** `review.md` was not on `main`; delivery would have tagged the code without the artefact that justifies it.
- **fix:** committed and merged before delivery. · **status:** fixed

### RVW-203 [LOW] — The sprint's docs were committed directly on the main line
- **finding:** `a2c01ff` is a direct commit on `main` (AGENTS.md rule 3 allows only plan/labels/merges). The review rationalised it as ordering.
- **fix:** recorded as a process deviation in **DEC-022**. · **status:** fixed

### RVW-204 [LOW] — "six perspectives" were five
- **finding:** `architect` listed twice, no requirements-analyst findings — which is why three requirement-level defects (RVW-197/199/200) went unseen.
- **fix:** recorded; the next review lists one row per perspective with its finding IDs, including "no findings". · **status:** fixed

### RVW-205 [LOW] — Contrast ratios quoted without pair or theme
- **finding:** the `aria-current` pill is 1.07:1 **light** / 1.10:1 **dark**; "border 1.44:1" was border-vs-bg, not border-vs-surface (1.31:1).
- **fix:** noted; ratios below always state pair + theme. · **status:** fixed

### RVW-206 [LOW] — TST-064b covered only `/`
- **finding:** REQ-109 AC1 says "each page keeps exactly one `<h1>`"; `/add` was untested.
- **fix:** `it.each(['/', '/add'])`. · **status:** fixed

## Fix pass — 2026-12-04

| Finding | Resolution |
|---------|-----------|
| RVW-180 (HIGH) | `--color-link` + global `a` rule (error-page link 5.8:1 light / 9.5:1 dark) |
| RVW-181 (HIGH) | TST-063d compares every colour **value** mirror↔CSS (negative control TST-063e) |
| RVW-182 | dark surface `#202824`, border `#46534b`, white rim; TST-063f guards the edge |
| RVW-183 | `--font-step-*`, `h1` rule, page title "Dashboard", total `clamp()` |
| RVW-184 | quiet outlined Delete (error colour) |
| RVW-185 | `tests/deps.test.ts` pins the dependency set |
| RVW-186 | DES-014 + REQ-110 AC2 amended to the honest limit; manual TST-074 |
| RVW-187 | `TST-069` named; `test-reports/TST-074-075-manual.md` records both `pending` |
| RVW-188 | `aria-current` pill tinted with the info tokens |
| RVW-189 | scanner widened (hex/rgb/hsl/named) with per-form negative controls |
| RVW-190 | duplicate `.card--total`, `th` border, second media block, `.nav` class removed |
| RVW-191 | design token contract aligned; invariant restated for `--color-*` |
| RVW-192..206 | the devil's-advocate findings above |
