# Tracking sheet — days 3 to 6 (CalcApp, then your mini-project, under GSE-One)

*Content licensed CC BY 4.0.*

The sheets of days 3 to 6 ask you to note your decisions "in the tracking sheet". This is that sheet.
Copy it into your CalcApp at the start of the exercise « Discover GSE-One on Your CalcApp » — its GSE-One install commands (hd06) do it for you, on the
branch `chore/gse-one`, before the install commit. It is committed with the rest of your work.

**You do not edit it by hand.** After each Gate, tell opencode in one sentence what you answered to the 3 questions and what you chose, and ask it to note it here, in the table of the exercise.

*Or ask opencode*, for example: "In docs/tracking.md, table of the exercise « Discover GSE-One on your CalcApp », row Mode: GSE-One proposed Full; I understood it; if it is wrong I lose some time on extra steps; I would have chosen the same. My choice: Full."

**Why this sheet.** GSE-One already writes each Gate decision in its own journal (`.gse/decisions.md`: the options, the choice, the agent's rationale). It does not keep your own reading — whether you understood, what you would lose, what you would have chosen. This sheet keeps it: it shows that you supervised the agent rather than approved it; the trainer reads it; it feeds the debriefs, the day-6 audit and the « GSE moment » of your demo.
The trainer reads it in your GitHub repository (it is public: write no key, no password, no client data).

The copy command alone, if you need it again (the same in Windows (WSL), Ubuntu and macOS):

```bash
cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md ~/ai4se/calcapp/docs/tracking.md
```

*Or ask opencode:* "Copy ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md to docs/tracking.md in this project; do not change it."

## The 3-question grid (at every Gate)

A Gate is a point where GSE-One stops and asks you to decide. Before you answer, ask yourself:

1. Do I understand what is proposed?
2. What do I lose if it is wrong?
3. Would I have chosen differently?

Rule of the course: **at least one change or one refusal per activity**. A Gate you always accept is not a Gate.

## Day 3 afternoon

### Exercise — Discover GSE-One on your CalcApp

| Gate | What GSE-One proposed | My answers to the 3 questions | My choice |
|---|---|---|---|
| Mode | Use the **Full** way of working: more steps per sprint, full documentation and reviews (recommended for this project because it has an automated CI pipeline and an existing test suite). | I understand it. If it were wrong, I'd lose time on extra steps I didn't really need. I would have chosen the same. | **Full** |
| Commit straight on `main` (guardrail) | A direct commit to the main line was refused; GSE-One explained the "records-only" exception (project state, the dashboard, the ignore file may go on main, real work may not). | I understand it. If it were wrong, the main line would become messy and hard to follow. I would have chosen the same. | Keep work on branches; merge into the main line only when the tests are green. |

### Exercise — Plan the sprint

| Gate | What GSE-One proposed | My answers to the 3 questions | My change (split, reorder or remove a task) |
|---|---|---|---|
| Sprint plan | A first work cycle of 5 small hardening tasks (5/10 points), all drawn from the open findings of my own earlier review. | I understand it. If it were wrong I'd spend the cycle hardening the wrong things first. I would have chosen a different order, not a different set. | Reordered to 1 → 5 → 2 → 3 → 4 — I moved the test-strengthening task earlier, as a checkpoint before the code changes. |

Tasks in `.gse/plan.yaml`: 5 (TASK-001…TASK-005) — complexity points: 5

### Exercise — Requirements and design

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-reqs` | 8 requirements (4 functional + 4 quality) covering the 5 hardening tasks. | I promoted "honest tests" (REQ-104) from Should to Must, and answered the parked question: keep the typed expense on the form and retry by hand after a failed save. |
| My measurable non-functional requirement | | "Never lose an expense" — zero silent loss across the save-failure scenarios (REQ-101, measurable and testable). |
| `/gse-design` (Gate) | 4 design decisions (D1–D4) + a security pass. | I discussed the date rule (D2) and widened it to the read path too, and added a one-line notice when a saved entry can't be read — so nothing is ever silently lost. |
| `/gse-preview` | Three static previews: the failed-save message, the skipped-entries notice, and a friendly error page. | I asked for the app's own screens to change too — expenses as a responsive table, and messages with icons, colour and bold text — and I moved that in as a new task (TASK-006) in this cycle. |

## Day 4 morning

### Exercise — Test strategy, production, review

My test strategy on paper (5 lines): levels, edge cases.

```text
1. Levels: unit (pure functions) → screen components → full-app flows in jsdom + 2 policy rules.
2. Edge cases: padded/bad dates, storage that throws, malformed stored JSON, no secure-context id.
3. Read path: a bad saved row is skipped AND reported (never silent).
4. Test-first (ATDD): each task starts with its failing acceptance test, then the code.
5. Target: 80% coverage on the code we change; every Must requirement has a check.




```

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-tests` | 29 test checks mapped to the requirements and design; test-first (ATDD); 80% coverage on changed code. | Accepted as proposed — no change. |
| `/gse-produce` (the failing acceptance test: is it my requirement?) | | |
| `/gse-review` | | |

**My reasoned refusal of a review finding** (at least one):

| Finding (RVW-…) | Severity | Why I refuse it |
|---|---|---|
| | | |

### Exercise — Measure your CalcApp

| Measure | Command | My result |
|---|---|---|
| Lint problems | `npm run lint` | 0 problems ✅ *(after a run inside a task workspace had left a generated coverage report to be linted)* |
| Coverage (statements) | `npm run test:coverage` | **97.59%** on the sprint code (tasks 1+5 merged); the main line alone: 98.63% |
| Source files missing from the coverage table | `npm run test:coverage` | The table lists only files with **uncovered lines** — the fully-covered modules aren't shown, and the entry point `src/main.tsx` is not exercised by any test |
| Colour of the last CI run | GitHub, tab Actions | 🟢 success — last run 2026-12-03; our newer commits are local-only (not pushed), so CI hasn't seen them yet |
| `/gse-health` compared with my numbers | `/gse-health` | not run yet |

## Day 4 afternoon

### Exercise — Full cycle and continuity

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-fix` (2 findings) | | |
| `/gse-deliver` — merge strategy (Gate) | | |
| `/gse-compound` | | |

**My own lesson** (also added in the capitalisation file):

```text

```

### Exercise — My project card

The card itself goes in `docs/project.md` of the mini-project. Here, only:

| Item | My answer |
|---|---|
| Mini-project repository address | |
| Trainer's verdict | green / reduce |
| What I reduced, if "reduce" | |

## Days 5 and 6 — your mini-project, short sprints

Copy this sheet once into your mini-project (in its folder, the same command with its own path):
`cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md "$PWD/docs/tracking.md"`. Note your Gate decisions there as on CalcApp.

### Your trainer's advice (one line per `gse-advisor` ticket, at each sprint opening)

| Sprint | Ticket (title) | My decision: accept / keep / decline | Why (one line) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
