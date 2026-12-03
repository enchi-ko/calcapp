---
id: LRN-002
artefact_type: learning
title: "Red→green commits, and why we don't rewrite the past"
topic: red-green-commits
sprint: 1
status: done
mode: deep
trigger: proactive
related_activity: /gse:pause
author: agent
created: 2026-12-03
traces:
  triggered_by: [TASK-001]
  derives_from: []
---

# Red→green commits, and why we don't rewrite the past

## 1. Concept overview and motivation

A commit is not just a save point — it is a sentence in the story of the project. Reading a
branch's commits in order should reconstruct *what was done, why, and whether it was proven*.
When that story is honest, it can be trusted by a reviewer and by future-you.

## 2. Core theory — a task is a two-step story

For a code task with an acceptance criterion, record two commits:

- 🔴 **red** — `test: …` adds the failing check. It proves the check *can* fail (so it is not a
  rubber stamp).
- 🟢 **green** — `feat:` / `fix:` adds the code that makes it pass.

A test that was never seen failing proves nothing: if it would pass without the feature, it is
fake. Running it red first is the cheap way to catch that. Optional small `refactor:` commits can
follow. Every commit carries trailers tying it to the work:

```
gse(sprint-01/test): acceptance tests for REQ-001 …
Sprint: 1
Task: TASK-001
Traces: [REQ-001, REQ-101]
```

## 3. Worked example (this project — TASK-001, branch `gse/sprint-01/feat/date-validation`)

| Commit | Kind | Reads as |
|---|---|---|
| `b6e55e9` | 🔴 test | the date checks, failing |
| `2c29e7e` | 🧹 test | a test replaced by mistake, restored |
| `944decf` | 🟢 feat | one date rule on write and read — checks pass |
| `b8f43eb` | 📄 test | campaign TCP-001: 48/48 |

The third line is a **corrective commit**, not a rewrite: the slip and the fix both stay on the
record, so the branch stays trustworthy.

## 4. Edge case — when rewriting *is* acceptable

`amend` / `rebase` **replace** commits (new ids). That is fine only when the commit is **yours**,
**local**, and **nobody else has it**. Rewriting shared history breaks whoever built on it, and
`git push --force` can destroy other people's commits — an emergency guardrail in this project.

**Rule of thumb:** rewrite only what nobody but you has seen; otherwise add a corrective commit.

## 5. Practice

Read the real branch history (`git log --oneline gse/sprint-01/feat/date-validation`) and identify
the red commit and the green commit.

## 6. Connections

- **ATDD / TDD** — the method that produces red→green pairs (`testing.strategy: auto`).
- **Code review** — reviewers read the branch's commit story, not only the final diff.
- **Traceability** — the `Traces:` trailer links each commit to requirements/decisions.
- **`git bisect`** — honest, small commits let Git find the exact commit that introduced a bug.

## 7. Common pitfalls

- 🎭 Fake red — writing the test after the code and calling it "red".
- 🪤 Weak tests that pass without the feature; the red step exposes them.
- 🧨 Amending shared commits.
- 🍲 Mega-commits that mix unrelated changes.
- 🚫 Force-push — emergency guardrail; it can erase others' work.

## 8. Further reading

- *Pro Git* (free), Ch. 2–3: https://git-scm.com/book/en/v2
- This project's `AGENTS.md` → "Commits per task, on its branch"
- The `git rebase` chapter — then understand why it was avoided on a shared branch.
