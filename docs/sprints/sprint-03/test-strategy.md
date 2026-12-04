---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-03/integration
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003]
    implements: [REQ-108, REQ-109, REQ-110, REQ-111, REQ-112, REQ-113]
    decided_by: [DEC-019]
---

# Test Strategy — Sprint 3 (UI refresh)

Carries over Sprint 2's approach (Vitest + Testing Library + jsdom, ATDD for behaviour). **What changes:** this sprint is mostly CSS, which jsdom cannot compute — so the strategy is explicit about **what is automated and what is honestly manual**.

## The honest split

| Layer | Automated? | How |
|-------|:--:|-----|
| Contrast (REQ-112) | ✅ | `contrastRatio()` in `src/theme.ts` over the token mirror; asserted in `tests/contrast.test.ts` |
| Token single-source (REQ-108 AC1) | ✅ | static scan of `App.css`: component rules contain no raw hex |
| Token name parity light↔dark (REQ-111) | ✅ | static scan: every `--color-*` in `:root` exists in the dark block |
| Header bar + cards present (REQ-109) | ✅ | Testing Library: role/label queries on both pages |
| Nav still works (REQ-109 AC4) | ✅ | existing tests (`App.test.tsx`) |
| ≥44px targets (REQ-110 AC1) | ⚠️ partial | static assertion that the target rules declare `min-height: 44px`; the *rendered* size is a manual check |
| Tappable rows on phone (REQ-110 AC2) | ⚠️ partial | static assertion of the `data-label` stacked-card rule; visual check at 375px |
| Dark theme renders (REQ-111) | ⚠️ partial | static assertion that the dark block overrides the same tokens; visual check in a dark OS |
| Alerts keep icon + bold + colour (REQ-111 AC4) | ✅ | existing TST-018 extended to assert in both theme blocks |
| No new dependency (REQ-113) | ✅ | `package.json` snapshot assertion |

**Why not pretend:** jsdom has no layout engine, so "44px tall" and "dark surface" cannot be measured in a unit test. The static assertions pin the *intent* (the rule exists, with the right value); the human check confirms the *render*. Both are recorded.

## Test pyramid (web, unchanged)

Unit 50 % · Integration 35 % · E2E 10 % · Policy 5 %. Coverage target 80 % on changed code.

## Validation tests (REQ acceptance criteria)

| TST | Traces | Checks |
|-----|--------|--------|
| TST-061 | REQ-108 AC1 | `App.css` component rules reference tokens, not raw hex |
| TST-062 | REQ-108 AC2/AC3 | the sage accent, spacing and type tokens exist |
| TST-063 | REQ-112 AC1–AC4 | contrast ratios ≥ thresholds (light) |
| TST-064 | REQ-109 AC1/AC2 | both pages render the header bar with the app name and both links |
| TST-065 | REQ-109 AC3 | the dashboard renders a total card and an expenses card; the add page renders a card |
| TST-066 | REQ-109 AC4 | nav links keep their names and targets (`/`, `/add`) |
| TST-067 | REQ-110 AC1 | nav/control rules declare a ≥44px minimum |
| TST-068 | REQ-110 AC2 | the stacked-card rule is present; the table **elements** are still targeted (roles not preserved — see TST-074) |
| TST-069 | REQ-110 AC3 | delete still confirms and removes exactly one expense (existing suite) |
| TST-070 | REQ-111 AC1/AC2 | the dark block overrides every light token |
| TST-071 | REQ-111 AC4 | alerts keep icon + bold in both themes |
| TST-072 | REQ-112 (dark) | contrast ratios ≥ thresholds (dark) |
| TST-073 | REQ-113 AC1 | the dependency set equals the pinned list (with a negative control) |
| TST-076 | REQ-112 AC5 | input/select border vs adjacent surface ≥ 3:1 in both themes |
| TST-077 | REQ-111 AC5 | `color-scheme` is declared for both themes |

## Manual checks (recorded, not automated)

- **TST-074** — 375px phone view: no horizontal scroll, rows are tappable cards, controls ≥44px (real device).
- **TST-075** — dark mode on a real OS: every surface/text pair readable.

## Test data management

Existing builders and `tests/setup.ts`; the contrast test is data-only (no DOM).

## Rationale

ATDD for the behaviour that exists (header, cards, nav), static assertions for the CSS intent, computed contrast for the numbers, and two honest manual checks for what a headless DOM cannot see. **Alternative considered:** adding Playwright for real layout assertions — excluded this sprint: a new dependency (violates REQ-113 / pinned stack). *Now:* two manual checks. *3 months:* revisit if visual regressions recur. *1 year:* a browser-level tool would pay for itself only with a design system.

**Revisit when:** a third UI sprint lands, or a visual regression escapes to delivery.

## CI

Unchanged: `npm run lint`, `npm run test:coverage`, `npm run build`.
