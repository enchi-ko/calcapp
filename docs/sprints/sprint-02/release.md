---
gse:
  type: release
  sprint: 2
  version: "0.3.0"
  tag: v0.3
  commit: fccd7dc
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [TASK-007, TASK-010, TASK-012]
---

# Release v0.3 — Sprint 2 (category filter)

## Overview

Sprint 2 added the first **user-facing feature since v0.1**: a **category filter** on the dashboard. It also paid down two pieces of test-tooling debt. The sprint ran the full lifecycle (requirements → design → preview → tests → produce → review → fix → deliver) and was the first to exercise the **parallel six-perspective review + devil's advocate**, which caught five HIGH issues before delivery.

## What's New

**Features**
- **Category filter on the dashboard** (`TASK-012`, REQ-005/106/107) — a labelled dropdown ("All" by default) narrows the list and the month total to one category; an empty category shows a clear per-category message; the filter is hidden when nothing is stored; changes are announced to screen readers; the total is now labelled **"Total this month"**.

**Improvements**
- **Coverage & lint now see a task workspace** (`TASK-007`) — per-task code coverage was reported as 0 % inside a git worktree; it is now measured correctly (98 % on the tooling branch).

**Bug fixes (delivered as quick fixes this window)**
- GitHub Pages opened on the error page — the router now mounts under the build base (TASK-013, DEC unknown — quick task).
- Dashboard/Add-Expense nav links had no spacing (TASK-014).

**Testing**
- End-to-end **retry-after-failed-save** test (`TASK-010`, TST-021, REQ-002 AC1).

## Quality Summary

| Metric | Value |
|--------|-------|
| Tests passing | **121 / 121** (filter branch) · 101/101 (retry branch) · 100/100 (tooling branch) |
| Test levels | unit · integration · policy |
| Acceptance tests | TST-044…060 covering REQ-005 / REQ-106 / REQ-107 |
| Code coverage | 98 % on the tooling branch; filter-branch coverage re-measured on the integrated branch |
| Review findings | 32 raised (5 HIGH · 11 MEDIUM · 16 LOW); **all HIGH fixed**, MEDIUMs fixed or deferred with a record |
| Health score | 7.4 / 10 (at review) |
| Security findings | 0 MEDIUM/HIGH (design pass RVW-132..135; review RVW-142..144 — all LOW) |

## Known Issues

- **REQ-102 AC2 — served-build http check not performed.** The manual browser check (TST-025) is **deferred**: TASK-011 is `deferred`, its record reads `pending`, and no artefact claims it passed. The automated fallback path is covered by TST-016. *(Workaround: run TST-025 from a non-localhost http origin.)*
- **REQ-107 coverage re-measurement** is pending the tooling fix being on the integrated branch (done at this delivery — record on the next test run).
- LOW review findings tracked but not fixed: RVW-151, 154, 155, 156, 158, 159, 160, 169, 171, 173.
- **Scope disclosed:** the delivered tasks were reviewed under the full-mode review; no task was delivered unreviewed.

## Sprint History

- **Sprint 1** — Harden v0.1 (v0.2). 6 tasks.
- **Sprint 2** — Category filter + tooling (v0.3). 3 tasks delivered, 1 deferred. Budget 5/5.
