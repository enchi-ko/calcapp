---
gse:
  type: requirement
  sprint: 3
  branch: gse/sprint-03/integration
  elicitation_summary: >-
    Direction already elicited in the UI-planning session of 2026-12-04 (DEC-019):
    feeling "calm & focused"; sage-green accent on soft neutrals; a slim header bar
    with the app name and nav, content in soft rounded cards; mobile = bigger top bar
    plus full-row tappable expense cards (>=44px targets); one deliberate look for
    buttons/inputs/headings plus a dark mode that follows the OS. Agent reformulation:
    turn that direction into measurable requirements (contrast, target sizes, no
    colour-alone status, both themes, no new dependency) so the look can be verified,
    not just admired.
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003, DEC-019]
    decided_by: [DEC-019]
---

# Requirements — Sprint 3 (UI refresh)

Sprint goal: *give CalcApp its "calm & focused" look — sage accent, header bar + cards, phone-friendly targets, dark mode.*

## Scope

| Task | Requirements |
|------|--------------|
| TASK-015 — design foundation | REQ-108, REQ-112 |
| TASK-016 — header bar + cards | REQ-109 |
| TASK-017 — mobile touches | REQ-110 |
| TASK-018 — dark mode | REQ-111, REQ-112 |

**Out of scope (explicit):** a CSS framework or design-system dependency (the stack is pinned — AGENTS.md); a manual light/dark toggle (DEC-019: follows the OS only); new screens or features.

## Functional requirements

### REQ-108 — One style foundation drives every surface

- **Type:** functional · **Priority:** must
- **Description:** As the app user, I want every screen to look like the same app, so that it feels intentional rather than assembled.
- **Acceptance criteria:**
  - **AC1 (Given):** the stylesheet, **when** inspected, **then** colours are defined **once per theme** as custom properties (tokens) and every colour declaration outside the two token blocks is a `var(--token)` — no raw hex in component rules (verified by a CSS scan with a negative control).
  - **AC2:** the tokens include a **sage-green accent**, soft neutral surfaces and a text colour, per DEC-019.
  - **AC3:** spacing and type follow a small fixed scale (a defined set of steps), applied to headings, cards, and form controls.
  - **AC4:** buttons, inputs, and headings each have **one** defined look used everywhere they appear (no per-page variants).
  - **AC5:** the existing `:focus-visible` ring remains visible on every interactive control in both themes.
- **Traces:** derives_from: [TASK-015, DEC-019]

### REQ-109 — Header bar and cards give the pages structure

- **Type:** functional · **Priority:** must
- **Description:** As the app user, I want a clear top bar and grouped content, so that I can tell where I am and what I'm looking at.
- **Acceptance criteria:**
  - **AC1:** both pages (Dashboard and Add Expense) render a **`<header>` banner** (role `banner`) carrying the app name and the Dashboard / Add Expense links; the banner is rendered once by the shared layout, and the app name in the banner is **not** an `<h1>` (each page keeps exactly one `<h1>`).
  - **AC2:** the header bar appears **identically** on both pages (same position, same content order).
  - **AC3:** the dashboard groups its content into at least two **cards** (a total card and an expenses card); the add page groups its form in a card. A card is a **named region** (`<section>` with `aria-labelledby`, or `data-card`) so its presence is assertable in the DOM.
  - **AC4:** the nav links still navigate to `/` and `/add` and keep their accessible names ("Dashboard", "Add Expense").
  - **AC5:** no horizontal scrolling and no clipped text at a **375px** viewport.
- **Traces:** derives_from: [TASK-016, DEC-019, REQ-105]

### REQ-110 — Phone ergonomics: big targets, tappable rows

- **Type:** functional · **Priority:** must
- **Description:** As the app user on a phone, I want to hit controls with my thumb without aiming, so that I don't mis-tap — especially Delete.
- **Acceptance criteria:**
  - **AC1:** every interactive control (nav links, form fields, buttons, the category filter) declares a hit area of at least **44 × 44 CSS px** — verified by a CSS-declaration scan; the rendered size at 375px is a recorded manual check. "Phone" means the existing **≤600px** breakpoint.
  - **AC2:** on a phone viewport, each expense row is **the existing table row displayed as a block card** — the same `<table>`/`<tr>`/`<td>` elements are used (REQ-105 AC3 holds for the elements; the ARIA roles are dropped by `display: block` — a recorded limit, checked manually); Delete stays inside the row and is ≥44px. Tapping the row body performs **no action** (delete is only the explicit button).
  - **AC3:** deleting still asks for confirmation and still removes exactly one expense (REQ-101 unchanged).
  - **AC4:** keyboard focus order stays logical (header → filter → list) and the focus ring is visible.
- **Traces:** derives_from: [TASK-017, DEC-019, REQ-106]

### REQ-111 — Dark mode follows the operating system

- **Type:** functional · **Priority:** should
- **Description:** As the app user, I want the app to match my phone's light/dark setting, so that it doesn't glare at night.
- **Acceptance criteria:**
  - **AC1:** with the OS in **dark** mode, the app renders a dark theme (dark surface, light text) built from the same tokens.
  - **AC2:** with the OS in **light** mode, the app renders the light theme (unchanged direction from DEC-019).
  - **AC3:** no element keeps a light-only colour that becomes unreadable in dark mode (surfaces, text, borders, cards, form fields).
  - **AC4:** the three message surfaces covered by TST-018 (the failed-save alert, the skipped-rows notice, the delete error) keep **icon + bold text + colour** in both themes — never colour alone. (The filter's plain status text is governed by REQ-112, not widened here.)
  - **AC5:** the stylesheet sets `color-scheme` (light / dark) so native widgets — the date input and the category `<select>` — follow the theme instead of staying light in dark mode.
- **Traces:** derives_from: [TASK-018, DEC-019, REQ-105]

## Non-functional requirements

### REQ-112 — Readable in both themes (contrast)

- **Type:** non-functional · **Category:** accessibility · **Priority:** must
- **Description:** Text and meaningful UI must meet WCAG 2.1 **AA** contrast in light **and** dark themes.
- **Measurement:** computed contrast ratios of the token pairs used for body text, secondary text, links/accent-on-surface, and alert text on its background.
- **Acceptance criteria:**
  - **AC1:** body text vs its surface ≥ **4.5:1** in both themes.
  - **AC2:** text that uses the sage accent (links, emphasis) vs its surface ≥ **4.5:1** in both themes — the palette is chosen to meet this (no decoration-only fallback).
  - **AC3:** alert/notice text vs its alert background ≥ **4.5:1** in both themes.
  - **AC4:** the focus ring vs its adjacent background ≥ **3:1** in both themes.
  - **AC5:** form-control boundaries (input/select border vs the adjacent surface) ≥ **3:1** in both themes (WCAG 2.1 AA 1.4.11).
- **Traces:** derives_from: [TASK-015, TASK-018, REQ-105]

### REQ-113 — No new dependency; behaviour unchanged

- **Type:** non-functional · **Category:** maintainability · **Priority:** must
- **Description:** the refresh is a styling change: no package is added (pinned stack) and no user-facing behaviour changes.
- **Acceptance criteria:**
  - **AC1:** `package.json` dependencies and devDependencies are unchanged by this sprint.
  - **AC2:** the full test suite passes with the same behavioural assertions (only selectors/labels may be updated where the markup legitimately changes, never weakened).
  - **AC3:** the app still builds (`npm run build`) and lints clean.
- **Traces:** derives_from: [TASK-015..018, AGENTS.md]

## User stories (validation)

```
Story: REQ-109 — a structured dashboard
  As the app user,
  I want a header bar and grouped content,
  so that the page reads at a glance.

  Scenario 1: header everywhere
    Given I open the dashboard or the add page
    Then I see the same header bar with the app name and both links

  Scenario 2: grouped content
    Given the dashboard has expenses
    Then the total sits in its own card and the list in another

Story: REQ-110 — thumb-friendly on a phone
  As the app user on a phone,
  I want big targets,
  so that I don't mis-tap Delete.

  Scenario 3: targets
    Given a 375px viewport
    Then every control is at least 44x44 px
    And each expense row is a single card

Story: REQ-111 — dark mode
  As the app user at night,
  I want the app to follow my phone's setting,
  so that it doesn't glare.

  Scenario 4: dark
    Given my OS is in dark mode
    Then the app renders dark surfaces with light text
    And alerts still show icon + bold text + colour
```

## Requirements validation

| Check | Result |
|-------|--------|
| Completeness | TASK-015..018 each covered by ≥1 REQ |
| Traceability | every REQ derives from a TASK and DEC-019 |
| Ambiguity | contrast, sizes and the phone breakpoint are numeric |
| Duplicates | focus ring defined once (REQ-112 AC4); 375px check owned by REQ-105 AC1 |

**Verification paths (honest):** contrast → computed test over the token mirror · token/colour rules → CSS scan with a negative control · header/cards/nav → DOM tests · 44px targets, dark-mode render, 375px layout → CSS-declaration scan **plus a recorded manual check**. jsdom has no layout engine and no `prefers-color-scheme`, so those three are never claimed as automated.

```Requirements Validation — Sprint 3
──────────────────────────────────
  ✓ Completeness: TASK-015..018 each covered by ≥1 REQ
  ✓ Testability: every REQ has measurable acceptance criteria
  ✓ Consistency: no contradiction with REQ-105 / REQ-106 (they are extended, not replaced)
  ✓ Traceability: every REQ derives from a TASK and DEC-019
  ✓ Ambiguity: contrast, sizes and viewport are numeric
  ✓ Duplicates: none
```

## Quality checklist (ISO 25010, Full mode)

| Dimension | Covered? | Reference | Note |
|-----------|----------|-----------|------|
| Usability | Yes | REQ-109, REQ-110 | structure + thumb targets |
| Accessibility | Yes | REQ-112, REQ-110 AC4, REQ-111 AC4 | contrast in both themes; focus ring; no colour-alone |
| Maintainability | Yes | REQ-108, REQ-113 | one token source; no new dependency |
| Compatibility | Yes | REQ-109 AC5 | 375px, no horizontal scroll |
| Reliability | Acknowledge | REQ-101 | delete behaviour unchanged; covered by existing tests |
| Performance | Acknowledge | — | CSS-only; no new runtime cost |
| Security | Acknowledge | — | no new surface; no network, no data change |

## Open Questions

- **OQ-004** — Should the app name in the header bar be a link back to the dashboard (a common convention), or plain text?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: pending
  - raised_at: REQ-109
