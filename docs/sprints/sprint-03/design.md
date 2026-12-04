---
gse:
  type: design
  sprint: 3
  branch: gse/sprint-03/integration
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-003, DEC-019]
    implements: [REQ-108, REQ-109, REQ-110, REQ-111, REQ-112, REQ-113]
    tested_by: []
    decided_by: [DEC-019]
---

# Design — Sprint 3 (UI refresh)

Covers all four tasks. The work is CSS-led; only two components change structurally (`App.tsx` layout, `Home.tsx` rows).

## Scope

| Component | Change | Requirements |
|-----------|--------|--------------|
| `src/App.css` | token layer + component styles + dark-theme overrides | REQ-108, 109, 110, 111, 112 |
| `src/App.tsx` (`Layout`) | header bar markup (name + nav) | REQ-109 |
| `src/pages/Home.tsx` | cards wrapper; row keeps `data-label` cells | REQ-109, REQ-110 |
| `src/pages/AddExpense.tsx` | form inside a card | REQ-109 |
| `src/theme.ts` *(new, small)* | token **mirror** for the contrast test — see DES-012 | REQ-112 |
| `tests/contrast.test.ts` *(new)* | WCAG contrast assertions over the tokens | REQ-112 |

No dependency is added (REQ-113).

## Component decomposition

```
              ┌────────────────────────────────────────┐
              │ App.css                                │
              │  :root { --color-*, --space-*, ... }   │  ← single source of truth
              │  @media (prefers-color-scheme: dark)   │
              │    :root { …overrides… }               │
              │  .header  .card  .button  .expenses    │
              └───────────▲──────────────▲─────────────┘
                          │ class names  │ same tokens
        ┌─────────────────┴───┐      ┌───┴──────────────┐
        │ App.tsx <Layout>    │      │ pages/*.tsx      │
        │  header bar + Outlet│      │  cards, rows     │
        └─────────────────────┘      └──────────────────┘
                          │
              ┌───────────┴────────────┐
              │ theme.ts  (token mirror)│──► tests/contrast.test.ts
              └────────────────────────┘
```

## Shared State

No shared state identified — the theme is **CSS-only**, driven by the OS preference. No React state, no context, no storage. (The category filter remains local to `Home`.)

## Interface contracts

```
Interface: src/App.css — the token layer (REQ-108)
──────────────────────────────────────────────────
  :root {
    --color-bg, --color-surface, --color-text, --color-text-muted,
    --color-accent, --color-accent-contrast, --color-border,
    --color-link, --color-border, --color-border-strong,
    --color-err-bg, --color-err-text, --color-info-bg, --color-info-text,
    --space-1 … --space-6,
    --font-body, --font-step-1 … --font-step-4,
    --radius, --radius-sm, --shadow-card, --target
  }
  @media (prefers-color-scheme: dark) { :root { …same names, dark values… } }

  - Invariant: components reference ONLY tokens, never raw hex (REQ-108 AC1).
  - Invariant: every `--color-*` token exists in BOTH blocks (light + dark); spacing/type/radius tokens are theme-independent and live in the light block only (RVW-191).

Interface: src/theme.ts (REQ-112)
────────────────────────────────
  export const lightTokens: TokenSet   // mirrors the :root block
  export const darkTokens:  TokenSet   // mirrors the dark block
  export function contrastRatio(a: string, b: string): number   // WCAG 2.1

  - Errors: none (pure functions)
  - Invariant: contrastRatio is symmetric and returns 1…21
```

## Architecture decisions

### DES-009 — Tokens as CSS custom properties; dark mode overrides the same names

- Light values on `:root`; dark values in `@media (prefers-color-scheme: dark) { :root { … } }`.
- **Why:** one vocabulary for both themes; a component written once works in both. No JS, no context, no flash of wrong theme.
- **Trace:** REQ-108, REQ-111 · decided_by: [DEC-019]

### DES-010 — The header bar lives in the existing `Layout` component

- `App.tsx` already renders a `Layout` around every route (nav + `<Outlet />`). The header bar replaces the bare `<nav>` — one change covers both pages (REQ-109 AC1/AC2).
- The app name is plain text, not a link (OQ-004 resolved: the nav already offers "Dashboard"; a second home link adds noise to a two-page app).
- **Trace:** REQ-109 · resolves: OQ-004

### DES-011 — Mobile: reuse the existing stacked-table treatment, make rows tappable

- `App.css` already stacks the table into per-expense cards at ≤600px using `data-label`. Keep that mechanism; add full-row card styling and ensure the Delete control is ≥44px.
- Nav links and form controls get a minimum 44px block size (padding, not font-size).
- **Why:** no markup rewrite, no JS; the accessible table semantics survive on desktop and the stacked view survives on phones.
- **Trace:** REQ-110

### DES-012 — Contrast is verified by a token mirror + a computed test (not by eye)

- jsdom cannot compute CSS. So the tokens are mirrored in `src/theme.ts` and `tests/contrast.test.ts` computes **WCAG 2.1 contrast ratios** from those hex values and asserts REQ-112's thresholds for **both** themes.
- The mirror is the price of an automated check. Drift is guarded by **TST-063d**, which parses both token blocks in `App.css` and asserts every colour **value** equals the mirror (negative control TST-063e) — RVW-181.
- **Why:** "it looks fine" is not a test. This makes contrast a red/green check.
- **Trace:** REQ-112 · honest limit: the CSS values are read from a mirror, not parsed from the stylesheet — the name-sync assertion is what keeps them honest.

### DES-013 — `color-scheme` follows the theme (native widgets)

- `:root { color-scheme: light }` and, in the dark block, `color-scheme: dark`.
- **Why:** the date input and the category `<select>` are UA widgets; without `color-scheme` they stay light in dark mode (RVW/RQ-16).
- **Trace:** REQ-111 AC5

### DES-014 — The mobile card is the table row, displayed as a block

- The existing `data-label` stacked treatment is kept; the row is styled as a card. **No markup rewrite** — the same `<table>`, `<tr>` and `<td>` elements are used.
- **Honest limit (RVW-186):** `display: block` on table elements drops the implicit table/row/cell **ARIA roles**, and the hidden `thead` removes the header cells. The *elements* survive; the *semantics* do not. Inherited from Sprint 1; TST-068b now asserts only that the table elements are still targeted, and the real check is the manual 375px pass with a screen reader (TST-074).
- Tapping the row body does nothing; only the explicit ≥44px Delete button acts (RQ-17 — a whole-row delete would be dangerous).
- **Trace:** REQ-110 AC2

### DES-015 — The error page is out of scope for the header/card layout

- `ErrorPage` renders outside `Layout`; it inherits the tokens (so it is readable in both themes) but gets no header bar or card. Recorded explicitly rather than left ambiguous (RQ-18).
- **Trace:** REQ-108 AC1 (tokens) · exclusion noted for REQ-109

## Design validation

```
Design validation — Sprint 3
────────────────────────────
  ✓ Coverage: REQ-108..113 each addressed
  ✓ Circular dependencies: none (theme.ts is a leaf; App.css is inert)
  ✓ Interface completeness: token names + theme.ts API defined
  ✓ Error handling: pure functions, no error cases
  ✓ Decision records: DES-009..012 (DEC-019 for the direction)
  ✓ Consistency: extends REQ-105/106 rather than replacing them
```

## Security Notes

> Design-layer security pass — `perspective: security-auditor`, tag `[DESIGN-SECURITY]`.
> (Populated by Step 5.5.)

No new trust boundary: CSS and class names only. No new dependency, no network, no storage write, no user input reaches the theme layer.

## Inform-tier Decisions

> (Populated by Step 7.)

- Token names use a `--color-` / `--space-` prefix rather than a naming system (e.g. Tailwind-like `--sage-500`).
- Card shadow is a single token, not a scale.
- The dark theme keeps the sage accent and lightens it one step for contrast, rather than introducing a second accent.
