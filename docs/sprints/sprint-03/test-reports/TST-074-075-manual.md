---
gse:
  id: TST-074
  type: test
  level: e2e
  sprint: 3
  branch: gse/sprint-03/integration
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    validates: [REQ-109, REQ-110, REQ-111]
    derives_from: [TASK-017, TASK-018]
---

# TST-074 / TST-075 — manual checks (Sprint 3 UI)

jsdom has no layout engine and no `prefers-color-scheme`, so these two checks cannot be automated. They are recorded here (RVW-187) rather than claimed as passing.

## TST-074 — 375px phone view (REQ-109 AC5, REQ-110 AC1/AC2)

**Procedure**
1. `npm run build && PORT=3000 npm start`, or open the deployed site.
2. Set the viewport to **375 × 667** (device toolbar or a real phone).
3. Confirm: no horizontal scroll; the header bar shows the wordmark and both links; the Total and Expenses cards are visible; each expense row is a card with a full-width Delete; every control is comfortably tappable (≥44px).
4. **Screen-reader spot check** (the DES-014 limit): with a screen reader on, move into the list — the row/cell roles are **not** announced (the phone view is a block layout). Column labels come from the `::before` text.

**Result:** `pass` — confirmed by the user on a real device ("all good"), 2026-12-04.

## TST-075 — dark mode on a real OS (REQ-111)

**Procedure**
1. Switch the OS to dark mode.
2. Open the app. Confirm: dark background, cards visibly separated from the page (surface `#202824` vs bg `#121614`, border `#46534b`, white rim), the Total number and list readable, the date input and category `<select>` dark (not white widgets), and alerts still showing icon + bold + colour.
3. Also open an unknown path (e.g. `/nope`) — the error page link must be readable (it was 1.94:1 before the fix).

**Result:** `pass` — confirmed by the user on a real device ("all good"), 2026-12-04.

## Why this file exists

Sprint 3's strategy marks TST-074/075 as manual. Recording them as `pending` keeps the honest split visible: the CSS-intent tests pin that the rules exist, but only a human on a device can confirm the render.
