---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-006, DEC-007]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
---

# Design Decisions — Sprint 1

## Architecture Overview

CalcApp is a local-first React SPA: two routes (`/` dashboard, `/add` form) over three
plain modules (`expense.ts`, `money.ts`, `storage.ts`) and one React component
(`ExpenseForm.tsx`). All state lives in the browser (`localStorage`), no server, no network.

Sprint 1 does **not** add features. It hardens four boundaries that are currently silent
on failure:

1. the **validation boundary** (`expense.ts`) — normalise and validate the date;
2. the **persistence boundary** (`storage.ts`) — never throw, always report;
3. **id generation** in the add flow — work without a secure context;
4. the **routing boundary** (`App.tsx`) — show an error page instead of a blank screen.

The guiding principle is the user's top priority: **an expense is never lost, and a failure
is never silent**. Every design decision below serves that.

## Design Decisions

### DES-001 — A storage failure is signalled by a return value, not an exception

- **Context:** `saveExpenses`/`loadExpenses` currently throw on storage errors, which aborts
  the add flow before navigation and loses the expense (the open review finding RVW-5).
- **Options Considered:**
  1. **Result value** — `saveExpenses` returns `{ ok: true } | { ok: false; message: string }`; `loadExpenses` never throws and returns a `LoadReport` (`{ expenses, skipped, unreadable, failed }`). Consistent with the existing `ValidationResult` used by `validateExpense`. — *Pro:* one failure style across the codebase; failure is in the type system. *Con:* callers must check the result.
  2. **Typed exception** — throw a `StorageError` and catch it in the component. — *Pro:* less signature change. *Con:* a second failure style; easy to forget the catch (that is the bug we are fixing).
  3. **Keep throwing** — rejected: this is the defect.
- **Decision:** Option 1 (Result value).
- **Rationale:** The codebase already expresses validation failure as a value (`ValidationResult`);
  reusing that shape for storage keeps one idiom and makes an unhandled failure a type error
  rather than a runtime surprise.
- **Trade-offs:** Slightly more verbose call sites; a small signature change to `saveExpenses`.
- **Implements:** REQ-002, REQ-101, REQ-103
- **Status:** proposed

### DES-002 — The date is normalised inside `validateExpense`

- **Context:** the date is checked trimmed but stored untrimmed, and only checked for emptiness,
  so a padded or malformed date is saved then silently dropped from the month total (RVW-3, RVW-4).
- **Options Considered:**
  1. **In `validateExpense`** — trim and ISO-check there, and return the *normalised* expense on success. — *Pro:* one validation boundary; every writer stores the clean value; the form and storage share one rule. *Con:* small signature change (the success variant carries the normalised expense).
  2. **In `saveExpenses`** — normalise at write time. — *Pro:* no validation change. *Con:* two rules to keep in sync; the form still receives a raw value.
  3. **In the form component** — trim before validation. — *Con:* the rule becomes UI-only; a non-form writer could bypass it.
- **Decision:** Option 1 (normalise in `validateExpense`) — **and apply the same ISO full-date rule in the read guard** (`isStoredExpense`), so both boundaries agree. This widens the original scope to close the security-auditor's RVW-014. A row that still fails is skipped **and the dashboard shows a one-line notice** with the count, so the skip is never silent (DEC-012).
- **Rationale:** a single, testable rule at the boundary that already owns validation; the
  normalised value flows out so no caller can store the raw one. Widening it to the read path keeps
  the write and read contracts identical, so a legacy or hand-edited bad date can no longer slip in
  and silently disappear from the totals — the same "silent loss" the sprint exists to remove.
- **Trade-offs:** `ValidationResult`'s success variant grows a `value` field, `loadExpenses`
  returns `{ expenses, skipped }`, and the dashboard gains a small notice line (a malformed stored
  row is skipped but never silently — see DEC-012 and RVW-017).
- **Implements:** REQ-001, REQ-101, REQ-103
- **Status:** proposed

### DES-003 — Expense ids use a local helper with a secure-context fallback

- **Context:** the add flow calls `crypto.randomUUID()` directly; over plain http or on older
  browsers it is undefined and submit throws (RVW-6).
- **Options Considered:**
  1. **`newExpenseId()` helper** — `crypto.randomUUID()` when available, else a fallback built from `Date.now()` + `Math.random()`. — *Pro:* no new dependency; fixes the crash. *Con:* fallback ids are not RFC-4122 UUIDs.
  2. **Add a UUID library** — a new dependency. — *Con:* the stack is pinned; a point of budget for a local list.
  3. **Require a secure context** — rejected: that is the defect.
- **Decision:** Option 1 (`newExpenseId()` helper, no dependency).
- **Rationale:** respects the pinned stack (P10 budget) and the value only needs to be unique
  within one local list, not globally. **Invariant:** `newExpenseId` is a uniqueness aid, not a
  security token — it must never be used as a credential or authorization subject (security RVW-016).
- **Trade-offs:** fallback ids are shorter/less standard — acceptable for a single-user local app.
- **Implements:** REQ-003, REQ-102
- **Status:** proposed

### DES-004 — The friendly error page is a router `errorElement`

- **Context:** no error boundary exists, so unknown paths and render errors show a default or
  blank page (RVW-11).
- **Options Considered:**
  1. **`errorElement` on the root route** — React Router renders it for unknown paths *and* render errors. — *Pro:* one mechanism covers both acceptance criteria. *Con:* none material.
  2. **Catch-all `path: "*"` route** — covers unknown paths only, not render errors.
  3. **Leave as-is** — rejected: that is the defect.
- **Decision:** Option 1 (`errorElement`).
- **Rationale:** one mechanism satisfies REQ-004 AC1 and AC2; idiomatic for React Router 7.
- **Trade-offs:** none material for this scope.
- **Implements:** REQ-004
- **Status:** proposed

### DES-005 — Responsive styling with plain CSS, no framework

- **Context:** the user asked (during PREVIEW feedback) for a styled, responsive UI — the expense list as a table, coloured alerts with icons and bold text, readable on mobile. A CSS framework would be a new dependency (an always-Gate category).
- **Options Considered:**
  1. **Plain CSS in the existing `App.css`** — no dependency; the needed styling is small (a table, alert/notice blocks, wrapping). *Pro:* respects the pinned stack (P10). *Con:* hand-written CSS.
  2. **Add a CSS framework** (e.g. Tailwind) — richer styling. *Con:* a new dependency + build config for a tiny app.
  3. **Inline styles** — *Con:* unmaintainable and hard to make responsive.
- **Decision:** Option 1 (plain CSS in `App.css`).
- **Rationale:** no new dependency; the styling surface is a table plus two message blocks — plain CSS is enough, and it keeps the pinned stack intact.
- **Trade-offs:** a future design system would need a migration; acceptable for v0.2.
- **Implements:** REQ-105
- **Status:** proposed

## Component Diagram

```
                 ExpenseForm ──validate──▶ expense.ts (validateExpense → normalised Expense)
                      │
   AddExpense ──newExpenseId──▶ ids helper ──┐
        │                                    │
        └──saveExpenses──▶ storage.ts ───────┴──▶ localStorage ("calcapp.expenses")
                              ▲
        Home ──loadExpenses───┘
                              ▲
   App (routes + errorElement) ──▶ ErrorPage  (unknown path / render error)
```

## Interface Contracts

### Interface: `validateExpense`

- **Provider:** `expense.ts`
- **Consumer:** `ExpenseForm.tsx`
- **Contract:**
  - Input: an `ExpenseDraft` (amount, category, date)
  - Output: `{ ok: true; value: ExpenseDraft }` (date trimmed, category known) | `{ ok: false; field; message }`
  - Errors: returned as the failure variant — never thrown
  - Invariants: a success carries an ISO date equal to the trimmed input, and a category in `CATEGORIES`

### Interface: `storage`

- **Provider:** `storage.ts`
- **Consumer:** `Home.tsx`, `AddExpense.tsx`
- **Contract:**
  - `loadExpenses(): LoadReport`, `LoadReport = { expenses: Expense[]; skipped: number; unreadable: unknown[]; failed: boolean }` — never throws; `expenses` is `[]` when the key is missing, `skipped`/`unreadable` capture rows the guard rejected (surfaced as a one-line notice — never a silent drop; DEC-012 / DEC-017), and `failed: true` distinguishes a read error or a corrupt/non-array document from an empty store (callers MUST NOT write then; DEC-017)
  - `saveExpenses(expenses: readonly Expense[], keep: readonly unknown[] = []): { ok: true } | { ok: false; message: string }` — never throws; `keep` carries forward rows a previous read could not understand (DEC-017). Accepts stored rows (with an id) and bare drafts alike
  - Invariants: a successful save round-trips; rows the guard rejects are set aside and carried forward on the next write (never destroyed); a failed read is never mistaken for an empty store

### Interface: `newExpenseId`

- **Provider:** ids helper (`expense.ts` or `storage.ts`)
- **Consumer:** `AddExpense.tsx`
- **Contract:**
  - Output: a non-empty string id
  - Invariants: unique within the current list; does not require a secure context

## Data Model

| Entity        | Key Fields                                   | Relationships                          |
|---------------|----------------------------------------------|----------------------------------------|
| `Expense`     | `id` (string), `amount` (number), `category` (CATEGORIES), `date` (ISO string) | stored as `Expense[]` under `calcapp.expenses` |
| `ExpenseDraft`| `amount`, `category`, `date` (pre-validation) | validated into an `Expense`            |

## Shared State

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| expense store (`calcapp.expenses`) | Home (read), AddExpense (write) | `localStorage` | Both pages must agree on one persisted list; the add flow must never desynchronise it | REQ-002, REQ-101 |

## Technology Choices

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| storage failure | Result value | consistent with `ValidationResult` | typed exception |
| date rule | normalise in `validateExpense` | one validation boundary | normalise in storage / form |
| id generation | `crypto.randomUUID()` + local fallback | no new dependency (pinned stack) | UUID library |
| error page | React Router `errorElement` | one mechanism for unknown paths + render errors | catch-all route |

## Open Questions

_No open design questions this sprint — OQ-001 was resolved during REQS (see DEC-006)._

## Inform-tier Decisions

> Low-risk autonomous decisions made during design (Step 7 closure).
> Each was individually below the Gate threshold (P7). Reviewed as a batch
> at activity closure — the user can promote any to a Gate decision.

- The component diagram is written as ASCII rather than Mermaid (matches the existing `README.md` style).
- `DES-003`'s helper is placed in `expense.ts` (no new module) to keep the file count stable.
- The error page links to the dashboard with the same `<Link>` used elsewhere (no new UI component).

## Security Notes

> Design-layer security pass (threat model) — `perspective: security-auditor`, tag `[DESIGN-SECURITY]`.
> Reviewed: DES-001..DES-004, the interface contracts, the data model and the shared-state table.
> ID sequence continues `docs/review.md` (RVW-1..RVW-13); these are RVW-014..RVW-019.
> Verdict: the security surface is genuinely minimal — no server, no network, no authentication,
> no accounts, no secrets. Most OWASP Top 10 categories are Not Applicable (below).

- **RVW-014 [MEDIUM] — read guard did not enforce the date shape added on the write path.**
  Resolved in DES-002: the same ISO full-date rule now applies in `isStoredExpense`, closing the
  "expense silently disappears from the total" case on the read path.
- **RVW-015 [LOW] — error surfaces render generic text, never a raw exception/stack.** Constrain
  `storage`'s failure `message` to a fixed human string; the error page renders static text plus the
  home link, never `error.message` / stack. (CWE-209.)
- **RVW-016 [LOW] — the weak-PRNG fallback id is acceptable only because no security property
  depends on it.** Recorded as an invariant in DES-003. (CWE-338.)
- **RVW-017 [LOW] — silently dropping malformed stored rows sits uneasily with "a failure is never
  silent".** Documented as a deliberate quiet drop in DES-001 / REQ-101; revisit if a non-blocking
  warning is wanted. (OWASP A04.)
- **RVW-018 [LOW] — expense data lives in `localStorage`, readable by any same-origin script.**
  Not sensitive; keep zero third-party runtime scripts; consider a restrictive CSP + nosniff in the
  nginx template as defence in depth. (CWE-922.)
- **RVW-019 [LOW] — supply chain: no new dependency (good).** Keep the dependency set frozen and run
  `npm audit`; treat `vite preview --host 0.0.0.0` as intentional for container/demo use. (OWASP A06/A08.)

### Not Applicable — stated explicitly

Broken Access Control / Authentication (no auth/server), Injection (no DB/shell/dynamic query),
SSRF (no outbound requests), CSRF (no cookies/endpoints), rate limiting (no login), file upload
(none), secrets handling (none in the app; `.env*` gitignored), TLS/CORS (no cross-origin comms),
XSS (React escaping, no `dangerouslySetInnerHTML`; guarded defensively by RVW-018).
