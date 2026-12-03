---
id: LRN-001
artefact_type: learning
title: "Why we take stock before planning (COLLECT before PLAN)"
topic: collect-before-planning
sprint: 0
status: done
mode: quick
trigger: proactive
related_activity: /gse:collect
author: agent
created: 2026-12-03
traces:
  triggered_by: []
  derives_from: [DEC-001]
---

# Why we take stock before planning (COLLECT before PLAN)

## One-sentence definition

Before deciding what to build, a good team first looks at **what already exists** — so the plan is built on facts, not guesses.

## Why it matters (in the context of this project)

CalcApp already has code, 41 passing tests, a CI pipeline and some notes. If we skipped the look-around and jumped straight to planning, the plan could "build" things that already exist — or miss a real gap. The inventory keeps the plan honest.

## One concrete example (from this project)

The COLLECT inventory found **9 code files + 8 test files, all passing**, but **zero labelled records** — nothing linking the code to what it is supposed to do. That single observation already points at the first gap: **no written requirements**.

## One common pitfall

Jumping straight to "let's add a feature":

- you risk rebuilding something that already exists;
- or you ship a gap nobody noticed.

## Connection to the wider process

The GSE lifecycle loop is **discover → build → look back** (LC01 → LC02 → LC03). COLLECT is the *discover* step. This mirrors how agile teams **groom the backlog**: review what is there before choosing what to do next — which is exactly the learner's **"Agile workflows"** goal.

## Go deeper

- The project progress page (`docs/dashboard.html`).
- The tracking sheet (`docs/tracking.md`) — the day-3 exercise.
- Next activities: ASSESS ("spot the gap") then PLAN ("decide what to pack first").
