# TST-025 — http-build manual check (REQ-102 AC2)

- **Type:** manual check (see `test-strategy.md` §TST-025)
- **Sprint:** 1
- **Created:** 2026-12-04

## What the check verifies
The production build served over plain http lets an expense be added with no error
thrown end-to-end (REQ-102 AC2) — the `newExpenseId` fallback covers the case where
`crypto.randomUUID` is absent outside a secure context.

## Status: NOT PERFORMED (pending a manual browser check)

Automated coverage exists for the non-secure path at unit level (TST-009) and in the
full add flow in jsdom (TST-016); the **served-over-http** end-to-end check was not yet
performed in a real browser. Recorded honestly per P15.

## How to perform it
1. `npm run build && npm start` (serves on http on the given port).
2. Add an expense; confirm it is stored and the dashboard shows it, with no console error.
3. Record pass/fail below.
