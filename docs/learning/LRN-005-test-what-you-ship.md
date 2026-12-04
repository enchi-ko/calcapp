---
gse:
  type: learning
  id: LRN-005
  sprint: 3
  status: done
  created: "2026-12-04"
  traces:
    derives_from: [RVW-181, RVW-193]
---

# LRN-005 — Test what you ship, not a copy of it

**When it came up:** Sprint 3 added a dark theme and a contrast requirement ("text must be readable, ≥ 4.5:1, in both themes"). I wrote 173 tests, all green — and the dark mode was still wrong in ways the tests could not see.

## The trap

The colours live in the stylesheet (`App.css`). But a test can't read CSS values, so I copied them into a TypeScript file (`theme.ts`) and wrote the contrast tests against **the copy**.

```
App.css  ──(copy)──►  theme.ts  ──►  contrast tests  ✅ green
   │
   └── what the browser actually uses  ──►  the user's screen
```

The tests proved the **copy** was readable. Nothing proved the copy still matched the stylesheet. Change one hex value in `App.css` and the suite stays green while the app fails accessibility.

The design document even claimed "drift is guarded by a test" — it wasn't. **A comment claiming a guard is not a guard.**

## The fix

One test that reads the real file and compares:

```ts
// parse App.css → { '--color-text': '#1f2a24', … }
// compare to theme.ts → mismatches() must be []
expect(mismatches(lightTokens, lightBlock(css()))).toEqual([])
```

Plus a **negative control**: tamper one character and assert the check *fails*. Without that, a broken parser silently passes everything.

## The general rule

> Whenever you duplicate a truth for convenience, write the test that compares the duplicate to the original — and prove that test can fail.

Duplicates of the truth are everywhere: a config copy, a mock, a fixture, a cached value, a summary in a document. Each one is a place where reality can move on without anyone noticing.

## The two questions to ask

1. **"What is the real artefact here?"** — the stylesheet, the database, the API response, the deployed build.
2. **"What would make this test fail?"** — if you can't answer, it isn't a test yet.

## Also worth remembering

Sprint 3 had a second version of the same mistake: the **approved preview** was a real specification, but the review only read the written requirements and re-derived the preview's promises as opinions. Same shape — *the artefact carrying the truth wasn't the one being checked.*
