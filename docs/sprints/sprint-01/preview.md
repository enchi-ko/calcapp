---
gse:
  type: preview
  sprint: 1
  branch: gse/sprint-01/integration
  preview_variant: static
  scaffold_path: ""
  traces:
    derives_from: [REQ-001, REQ-002, REQ-004, REQ-101, REQ-103, REQ-105, DES-001, DES-002, DES-004, DES-005]
    implements: [REQ-001, REQ-002, REQ-004, REQ-101, REQ-103, REQ-105]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
---

# Preview — Sprint 1

> Three small user-visible surfaces change in this hardening sprint. Everything else is
> behind the scenes (storage handling, date rule, ids, tests).

## Preview Variant

- **Variant:** static
- **Rationale:** the app already exists and runs; this sprint only tweaks three small visible
  surfaces. A fresh scaffold would be wasted work — light wireframes are enough to approve the look.
- **Scaffold path:** (empty — static)

## UI Previews

### TASK-002 / REQ-002, REQ-103 — Failed-save message on the add form

```
Add Expense

  Amount     [ 42.5          ]
  Category   [ Food        ▾ ]
  Date       [ 2026-12-03    ]

  ┌──────────────────────────────────────────────────────────────┐
  │ ⚠  Your browser couldn't save this right now. Your entry is   │
  │    still here — try Save again.                               │
  └──────────────────────────────────────────────────────────────┘
     (the message carries role="alert"; the ⚠ glyph is aria-hidden)

  [ Save ]                     [ ← Dashboard ]
```

Interactions:
- On a failed save: the form **stays**, every typed field keeps its value, and the message appears just above the Save button.
- **Focus moves to the message** (it is announced); when the user retries, focus returns to a sensible spot.
- Pressing **Save** again retries; if it succeeds, the app navigates to the dashboard and the message clears.
- Plain wording — no jargon about "storage".

### TASK-001 / REQ-001, REQ-103 — Invalid date message on the add form

```
Add Expense

  Amount     [ 42.5          ]
  Category   [ Food        ▾ ]
  Date       [ 10/11/2026    ]   ← invalid, marked aria-invalid="true",
                                     aria-describedby points at this message

  ┌──────────────────────────────────────────────────────────────┐
  │ ⚠  Please enter the date as YYYY-MM-DD (for example 2026-12-03).│
  └──────────────────────────────────────────────────────────────┘
     (the message carries role="alert" and a stable id)

  [ Save ]                     [ ← Dashboard ]
```

Interactions:
- A malformed or empty date is refused **before** anything is stored.
- **Focus moves to the offending field**, and the message stays linked to it (`aria-describedby`), so re-tabbing back to the field still explains what is wrong.
- Correcting the date and submitting clears the message.

### REQ-101, REQ-103 (from DEC-012) — Skipped-entries notice on the dashboard

```
Dashboard

  This month:   42.50 €

  ⓘ  Some saved entries couldn't be read (2 skipped).
     They're still in your browser — nothing was deleted.
     (informational, role="status"; the ⓘ glyph is aria-hidden;
      shown only when the count is above zero)

  Expenses
    42.50 € — Food      — 2026-12-03   [ Delete ]
    7.50 €  — Transport — 2026-11-28   [ Delete ]
```

Interactions:
- The notice appears **only** when one or more saved rows could not be read; otherwise it is absent.
- Calm, informational wording (not an error) and it **states that nothing was deleted**.
- The condition is expected to be transient (it reflects data that could not be parsed); no dismiss control in this round — noted for review.
- The valid expenses still load and the month total stays correct.

### TASK-004 / REQ-004 — Friendly error page

```
        ┌──────────────────────────────────────────────┐
        │  <main>                                       │
        │            Hmm, something went wrong         │   ← focus moves here
        │                                              │      on entry (h1, tabIndex -1)
        │   We couldn't find that page, or something    │
        │   broke while loading it.                     │
        │                                              │
        │        [ ← Back to the dashboard ]            │
        │  </main>                                      │
        └──────────────────────────────────────────────┘
        (no technical details, no stack trace, no raw error)
        (document title set to "Page not found — CalcApp")
```

Interactions:
- Opening an **unknown path** shows this page (instead of the browser's blank/default screen).
- A **render error** inside a page shows the same page (instead of a blank screen).
- On entry, **keyboard focus moves to the heading** and the **page title** is set, so assistive tech knows the view changed.
- The button links to `/`.

### TASK-006 / REQ-105, DES-005 — Responsive, styled screens

Wide view — expenses as a table, messages as styled blocks:

```
Dashboard (wide)
┌──────────────────────────────────────────────┐
│  This month:  42.50 €                          │
│  ⓘ Some entries couldn't be read (2 skipped)   │  ← notice: icon + bold lead + colour
│  ┌────────┬───────────┬────────────┬─────────┐ │
│  │ Amount │ Category  │ Date       │         │ │  ← bold header, zebra rows
│  ├────────┼───────────┼────────────┼─────────┤ │
│  │ 42.50 €│ Food      │ 2026-12-03 │ Delete  │ │
│  │  7.50 €│ Transport │ 2026-11-28 │ Delete  │ │
│  └────────┴───────────┴────────────┴─────────┘ │
└──────────────────────────────────────────────┘
```

Narrow view (≈375px) — the table **stacks**, nothing clipped, no sideways scroll:

```
Dashboard (mobile)
┌───────────────────────┐
│ This month:           │
│   42.50 €             │
│ ⓘ Some entries         │
│   couldn't be read     │
│   (2 skipped)          │
│ ┌───────────────────┐ │
│ │ 42.50 €           │ │
│ │ Food · 2026-12-03 │ │
│ │ [ Delete ]        │ │
│ └───────────────────┘ │
│ ┌───────────────────┐ │
│ │ 7.50 €            │ │
│ │ Transport · 11-28 │ │
│ │ [ Delete ]        │ │
│ └───────────────────┘ │
└───────────────────────┘
```

Style rules:
- **Alerts** (failed save / invalid date): ⚠ icon + **bold lead sentence** + colour (amber/red), `role="alert"`.
- **Notice** (skipped entries): ⓘ icon + **bold lead** + calm colour (blue/grey), `role="status"`.
- Status is never colour-only — the icon and bold text carry the meaning too.
- No fixed heights; text wraps; the table stacks below ~600px. Plain CSS in `App.css` (DES-005 — no framework).

Interactions:
- Deleting still asks for confirmation; on mobile the Delete button stays reachable.
- Keyboard focus is visible on every control (button, delete, table rows).

## Feature Walkthroughs

### REQ-002 + REQ-101 — "The save fails, but I don't lose my expense"

1. I fill the add form: `42.5`, Food, `2026-12-03`.
2. I press Save. The browser can't save right now.
3. The form stays open, my values are all still there, and a message tells me the save failed — and my keyboard focus lands on that message.
4. I fix the cause, press Save again.
5. It saves, I land on the dashboard, and the expense is in the list and in the month total.

### REQ-001 — "A bad date never disappears into thin air"

1. I type `10/11/2026` in the date field and press Save.
2. Nothing is stored; focus jumps to the date field and a message asks for `YYYY-MM-DD`.
3. I fix it to `2026-11-10`, press Save.
4. It stores trimmed, and the expense counts in **November 2026** — the right month.

## UX Notes

> Advisory-only observations from the UX/accessibility pass. The reviewer's HIGH and MEDIUM
> findings have been folded into the previews above; the LOW notes are kept here for PRODUCE and
> REVIEW visibility. Tags: `[UX-HEURISTIC]`.

- [UX-HEURISTIC] Decorative glyphs (⚠, ⓘ) are `aria-hidden="true"` so screen readers don't read "warning sign" before the text.
- [UX-HEURISTIC] The alert box and the notice use no fixed height and wrap on narrow widths (survives 200% zoom / mobile — WCAG 1.4.4 / 1.4.10).
- [UX-HEURISTIC] The skipped-entries notice has no dismiss affordance; the condition is expected to be transient. Revisit at REVIEW if a permanently unreadable row can make it reappear every visit.
- [UX-HEURISTIC] Text contrast for the alert / notice / error surfaces must be checked at implementation (≥ 4.5:1, WCAG AA 1.4.3). Status is signalled by icon **and** text, never colour alone.

## Inform-tier Decisions

> Low-risk autonomous decisions made during preview (Step 4 closure).
> Each was individually below the Gate threshold (P7). Reviewed as a batch
> at activity closure — the user can promote any to a Gate decision.

- The skipped-entries notice uses a **calm/informational** style (`role="status"`), separate from the failure message (`role="alert"`) — skipped rows are recoverable, not an error.
- The error page shows **no** technical detail (satisfies security RVW-015).
- The failed-save copy was simplified to plain language after the UX pass (no "storage" jargon).
- Mock data uses the sprint's example values (`42.5`, Food, `2026-12-03`) so the preview matches the existing tests.
- **Post-implementation note (2026-12-04, RVW-073):** the error page's browser title ships as **"Something went wrong — CalcApp"** rather than "Page not found — CalcApp", because the page also covers render errors, not only unknown paths. The title is restored to "CalcApp" when the page unmounts.
