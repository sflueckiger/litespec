# Debrief — 0017-impact-conventions-section

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T13:31:26.818Z

## Work
- **id:** 0017-impact-conventions-section
- **title:** Stamp 'Conventions followed' into the impact template
- **type:** change
- **apps:** _none_

## Guardrails
### unit — PASS (945ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/frontmatter.test.ts (5 tests) 10ms
 ✓ test/core/notes.test.ts (6 tests) 10ms
 ✓ test/core/scopefile.test.ts (4 tests) 25ms
 ✓ test/cli/json-output.test.ts (3 tests) 9ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 17ms
 ✓ test/core/guardrails.test.ts (4 tests) 114ms

 Test Files  9 passed (9)
      Tests  34 passed (34)
   Start at  15:31:26
   Duration  427ms (transform 157ms, setup 0ms, collect 550ms, tests 196ms, environment 1ms, prepare 779ms)
```

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->
New file `test/core/templates.test.ts` (+1 vitest case) — the first coverage of the
template constants: asserts `IMPACT_BODY` contains `## How`, `## How not`,
`## Conventions followed`, and `## Files to touch`. It's a drift guard so the impact
scaffold can't diverge from what `ls-next`/`ls-check` expect.

## Transition
- **promoted spec:** litespec/scope/0017-impact-conventions-section.spec.md
- **archived to:** litespec/done/0017-impact-conventions-section

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
A small but real friction fix: the workflow told authors to record a "Conventions
followed" note (`ls-next`) and then failed the impact at the gate if it was missing
(`ls-check` #2), but the impact scaffold never prompted for it — so it lived in
memory and every recent work hand-added the heading. Baking the section into
`IMPACT_BODY` closes the loop between what the prompts ask for and what the scaffold
provides; the `draft` command already emits the constant verbatim, so no code path
changed beyond the template string.

The 0002 follow-up had deferred this until there was a test suite to lock the shape —
now delivered as a one-line drift guard in a new `test/core/templates.test.ts`. The
durable reminder (recorded in the spec `## Notes`) is that the section name now lives
in three places — the constant, the two prompts, and the test — which must move
together if it's ever renamed.
