# TST-024 — narrow-viewport manual check (REQ-105 AC1)

- **Type:** manual check (see `test-strategy.md` §TST-024)
- **Sprint:** 1
- **Created:** 2026-12-04

## What the check verifies
At a 375px-wide viewport the dashboard and the messages wrap with **no horizontal
scroll and no clipped text**; the expense list is readable (REQ-105 AC1).

## Status: NOT PERFORMED (pending a manual browser check)

The implementation addresses the approved preview: at ≤600px the expense table
**stacks into per-expense cards** (`src/App.css`, `@media (max-width: 600px)`), the
columns are labelled per cell via `data-label`, and there are no fixed heights.

However, jsdom has no layout engine, so the never-clips / never-scrolls property
**cannot be automated here**, and it was **not yet checked by hand** in a real
browser. Per P15 (agent fallibility) this is recorded honestly rather than reported
as passing.

## How to perform it
1. `npm run build && npm start`, open the app.
2. In DevTools, set the viewport to **375 × 812** (and check 200% zoom).
3. Confirm: no horizontal scrollbar; text wraps; cards stack; the total and the
   alerts/notice are fully visible.

Record the result (pass/fail + screenshot) below or in the sprint tracking sheet,
then update this file and the coverage map.
