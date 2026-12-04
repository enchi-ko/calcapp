---
gse:
  type: learning
  id: LRN-004
  sprint: 2
  status: done
  created: "2026-12-04"
  traces:
    derives_from: [RVW-162, RVW-164, RVW-166]
---

# LRN-004 — Layered review: why a devil's advocate catches what experts miss

**When it came up:** Sprint 2's review ran **six independent perspectives** (code, security, requirements, design, tests, UX) plus a **devil's advocate**. All six agreed the sprint's biggest defect was the accessibility region — but only the devil's advocate caught that the *review itself* was wrong about three things.

## The idea

One reviewer looks at the work. A **layered** review looks at the work *and* at the review:

- **Six perspectives, fresh contexts** — each reviewer sees only the diff and the artefacts, not the long conversation that produced them. That independence is the point: no shared rationalisation.
- **The devil's advocate** — a *seventh* pass that assumes the review was too kind. It checks the review's claims against reality.

## What it caught in Sprint 2

| The issue | Who caught it |
|-----------|---------------|
| The a11y region was not truly "permanently mounted" (a `must` requirement unmet) | Five reviewers (independent agreement = high signal) |
| A task was marked **done** with **skipped** evidence — a state file lying | **Only** the devil's advocate |
| The guard test **could not fail** (empty module, wrong tooling cited) | **Only** the devil's advocate |
| The review's own **totals were miscounted** and its devil's-advocate **section was empty** while cited | **Only** the devil's advocate |

## The lesson

1. **Independent perspectives beat one careful reader.** Five reviewers reaching the same conclusion without conferring is stronger evidence than one reviewer being confident.
2. **Audit the audit.** A review can be confidently wrong — a miscount, an empty section, a green-but-hollow test. A separate adversarial pass, in its own context, is what catches the *review's* mistakes.
3. **"Green" is not "proven".** A test that passes because the thing it checks is empty proves nothing. Ask: *"Would this test fail if the thing were broken?"* — if you can't answer yes, it's theatre.

## Practice

- Before trusting a test, ask what would make it **fail**.
- Before trusting a review, ask what it might have **assumed**.
- Keep the adversarial pass in a **fresh context** — it must not inherit the reasoning it is meant to challenge.
