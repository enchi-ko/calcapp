---
gse:
  type: review
  sprint: 3
  branch: gse/sprint-03/integration
  status: draft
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

> Populated by Step 3.
