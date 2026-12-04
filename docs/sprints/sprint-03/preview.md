---
gse:
  type: preview
  sprint: 3
  branch: gse/sprint-03/integration
  preview_variant: static
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003, DEC-019]
    implements: [REQ-108, REQ-109, REQ-110, REQ-111, REQ-112]
    decided_by: [DEC-019]
---

# Preview — Sprint 3 (UI refresh)

Static mockup: **`docs/sprints/sprint-03/preview.html`** (self-contained, no build). Shows the light theme, the dark theme, and the palette swatches.

**Approved 2026-12-04.**

## What was shown

- **Header bar**: `CalcApp.` wordmark (sage dot) + Dashboard / Add Expense links, 44px targets, current page marked with `aria-current`.
- **Total card**: uppercase muted label "Total this month" + large tabular number.
- **Expenses card**: table on desktop; stacked tappable cards at ≤600px; 44×44 delete control.
- **Messages**: info and error alerts with icon + bold text + colour.
- **Both themes** side by side, driven by the same token names.

## Measured contrast (from the token values)

| Pair | Light | Dark | Required |
|------|-------|------|----------|
| Body text on surface | 14.84:1 | 13.97:1 | 4.5 |
| Muted text on surface | 5.64:1 | 7.63:1 | 4.5 |
| Sage text on surface | 6.14:1 | 8.63:1 | 4.5 |
| Error text on error bg | 8.14:1 | 9.19:1 | 4.5 |
| Info text on info bg | 7.44:1 | 9.42:1 | 4.5 |
| Focus ring (sage) on surface | 6.14:1 | 8.63:1 | 3.0 |

## Out of scope

- A manual light/dark toggle (DEC-019: follows the OS).
- Any new screen, feature, or dependency.

## Inform-tier Decisions

- The header wordmark renders as `CalcApp.` with a sage full stop — a small identity cue, no logo asset.
- Delete uses a 🗑 glyph with an explicit `aria-label` (the accessible name stays the full sentence).
- The dark theme reuses the same token names with lighter sage, rather than a second accent.
