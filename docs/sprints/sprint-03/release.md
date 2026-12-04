---
gse:
  type: release
  sprint: 3
  version: "0.4.0"
  tag: v0.4
  commit: afabec6
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003, DEC-019]
    implements: [TASK-015, TASK-016, TASK-017, TASK-018]
---

# Release v0.4 — Sprint 3 (calm & focused UI)

## Overview

Sprint 3 gave CalcApp its **"calm & focused"** look, chosen by the user in the UI-planning session (DEC-019): a sage accent on soft neutrals, a slim header bar with the app name and nav, content grouped into cards, thumb-sized targets on phones, and a dark theme that follows the operating system. The sprint ran the full lifecycle including a six-perspective review and a devil's advocate, which caught two HIGH defects before delivery.

## What's New

**Features**
- **Design tokens** (TASK-015) — one colour/spacing/type vocabulary; components reference tokens only.
- **Header bar + cards** (TASK-016) — a shared `<header>` banner on every page; the dashboard groups its total and list into named cards; the add form sits in a card.
- **Phone ergonomics** (TASK-017) — every control ≥44px; each expense row is a card with a full-width Delete.
- **Dark mode** (TASK-018) — `prefers-color-scheme` with the same token names, plus `color-scheme` so the date input and category select follow the theme.

**Improvements**
- The page title is now "Dashboard" (it used to repeat the app name), and the month total is the visual focal point.
- Delete is a quiet outlined control, not the primary button style.
- Links are readable everywhere, including the error page in dark mode.

## Quality Summary

| Metric | Value |
|--------|-------|
| Tests passing | **173 / 173** |
| Test levels | unit · integration · policy |
| Acceptance tests | TST-061…077 (contrast computed, CSS scans with negative controls) |
| Contrast | body 14.8:1 light / 12.8:1 dark · link 5.8 / 9.5 · control border 3.6 / 3.4 · card edge 1.87 dark |
| Review findings | 13 (2 HIGH · 6 MEDIUM · 5 LOW) + 15 AI-integrity; **all HIGH and MEDIUM fixed** |
| Security findings | 0 |
| Health score | 8.8 / 10 (at sprint 2 close; refreshed at delivery) |

## Known Issues

- **Manual checks not yet performed:** TST-074 (375px phone view) and TST-075 (dark mode on a real OS) are recorded as `pending` in `test-reports/TST-074-075-manual.md`. The CSS-intent tests pin that the rules exist; only a device can confirm the render.
- **Phone table semantics:** `display: block` on the table at ≤600px preserves the elements but drops the implicit ARIA table/row/cell roles (DES-014, RVW-186). Column labels come from `::before` text.
- **Mirror gap:** a colour token declared in `App.css` but missing from `src/theme.ts` is not detected (the reverse is, by TST-063d) — RVW-193.
- LOW review findings tracked; none blocking.

## Sprint History

- **Sprint 1** — Harden v0.1 (v0.2). 6 tasks.
- **Sprint 2** — Category filter + tooling (v0.3). 3 delivered, 1 deferred.
- **Sprint 3** — Calm & focused UI + dark mode (v0.4). 4 tasks.
