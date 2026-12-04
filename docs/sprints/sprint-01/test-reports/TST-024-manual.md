# TST-024 — narrow-viewport manual check (REQ-105 AC1)

- **Type:** manual check (see `test-strategy.md` §TST-024)
- **Sprint:** 1
- **Created:** 2026-12-04

## What the check verifies
At a 375px-wide viewport the dashboard and the messages wrap with **no horizontal
scroll and no clipped text**; the expense list is readable (REQ-105 AC1).

## Status: ✅ PASS — performed manually in a browser (2026-12-04)

Reported by the learner after opening the dev server and setting the DevTools
responsive viewport to **375 × 812**:

- no horizontal scrollbar; the expense list **stacks into per-expense cards**;
- text wraps with nothing clipped (long categories like `Transport` stay intact);
- the icon + bold messages (failed save / invalid input) fit fully on screen;
- still readable at **200% zoom**.

The automated suite cannot verify this (jsdom has no layout engine), so this is the
human check the strategy (TST-024) requires — **now performed and passing**.

## How to perform it
1. `npm run build && npm start`, open the app.
2. In DevTools, set the viewport to **375 × 812** (and check 200% zoom).
3. Confirm: no horizontal scrollbar; text wraps; cards stack; the total and the
   alerts/notice are fully visible.

Record the result (pass/fail + screenshot) below or in the sprint tracking sheet,
then update this file and the coverage map.
