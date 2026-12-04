---
id: LRN-003
artefact_type: learning
title: "Test what you claim — hollow tests and declared-vs-delivered drift"
topic: review-driven-development
sprint: 1
status: done
mode: quick
trigger: proactive
related_activity: /gse:compound
author: agent
created: 2026-12-04
traces:
  triggered_by: [TASK-008, TASK-002]
  derives_from: [RVW-027, RVW-039, RVW-043]
---

# Test what you claim — hollow tests and declared-vs-delivered drift

## 1. Concept overview and motivation

A passing test suite is *evidence*, but only of what the tests would **fail** for. A test can be
green and prove nothing: it can re-check a path another test already covers, or assert something
so weak that a broken app would still pass. The review this sprint found two of those. The lesson:
**a test is only as good as the failure it would catch.**

## 2. Core theory — the "would it fail?" question

For every check, ask: *if this behaviour were missing or wrong, would this test turn red?* If not,
the test is decoration. Three ways a check goes hollow:

- 🔁 **Wrong path** — it exercises a branch that is already covered instead of the one it names.
- 🕳️ **Weak assertion** — it checks that *something* is present, not that it carries the meaning.
- 📢 **Declared, not delivered** — the plan/strategy says the test asserts X, but the test (and the
  code) never do X.

## 3. Worked example (this project)

- **RVW-027 — the screen test that wasn't.** A test named "refuses a bad date" set the date box to
  an impossible value (`2026-13-01`). But the browser's date box **blanks** an impossible value in
  jsdom, so the test really re-ran the *empty-date* path an earlier test already covered. It was
  green for the wrong reason. Fix: stop claiming the malformed path at screen level; prove format
  rejection where the raw string survives (the unit tests).
- **RVW-043 — focus that was never implemented.** The test strategy declared that the failed-save
  test asserts "focus is on the message". Neither the test nor the component moved focus. The suite
  was green while the promised behaviour was absent. Fix: implement the focus move *and* assert it,
  or change the declaration to match reality.

## 4. The mirror-image rule — don't over-claim, and don't hide a limit

Sometimes you genuinely can't drive the real path (jsdom has no layout engine; an input type blanks
a bad value). Then the honest move is to **record the limitation** and prove the behaviour where you
can — never to write a check that *looks* like it proves it. (We did this for the 375px layout: a
manual check, recorded as such.)

## 5. Practice

Pick any green test and answer in one sentence: *"This test would fail if ____ were broken."* If you
can't finish the sentence, the test needs strengthening — or removing.

## 6. Connections

- **Red→green (LRN-002)** — the red run is exactly the "would it fail?" question, made mechanical.
- **Code review / devil's advocate** — an independent reader catches hollow checks the author cannot see.
- **Test strategy as a contract** — the declared assertions (TST-… bullets) must equal the delivered
  ones, or the coverage claim is false.
- **Traceability** — a test that names its `TST-NNN` can be checked against the strategy.

## 7. Common pitfalls

- 🎭 **Green for the wrong reason** — the check passes via a different branch.
- 🕳️ **Weak assertion** — "the element exists" instead of "the element says the right thing".
- 📢 **Declared vs delivered** — the plan promises an assertion nobody wrote.
- 🧊 **Testing the mock** — asserting a spy was called rather than the user-visible outcome.
- 🙈 **Hiding a limit** — writing a check that pretends to cover a path it can't reach.

## 8. Further reading

- This project's `docs/sprints/sprint-01/review.md` — RVW-027 and RVW-043 in full.
- Kent Beck, *Test-Driven Development: By Example* — the red step as discipline.
- "Assertion roulette" / "the happy-path trap" — common test-quality anti-patterns.
