# Debrief — 0015-done-debrief-write-test

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T12:02:14.968Z

## Work
- **id:** 0015-done-debrief-write-test
- **title:** Command-level test: done writes debrief.md
- **type:** change
- **apps:** _none_

## Guardrails
### unit — PASS (1099ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/archive.test.ts (3 tests) 7ms
 ✓ test/core/notes.test.ts (6 tests) 26ms
 ✓ test/core/frontmatter.test.ts (5 tests) 19ms
 ✓ test/core/scopefile.test.ts (4 tests) 34ms
 ✓ test/cli/json-output.test.ts (3 tests) 10ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 19ms

 Test Files  7 passed (7)
      Tests  29 passed (29)
   Start at  14:02:14
   Duration  499ms (transform 180ms, setup 0ms, collect 647ms, tests 117ms, environment 1ms, prepare 568ms)
```

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->
New file `test/cli/done-debrief.test.ts` (+2 vitest cases), command-level tests of
the `done` transition (complementing the pure-`renderDebrief` cases in
`test/core/debrief.test.ts`):
- **writes done/<id>/debrief.md with the audit record** — drives `litespec done <id>
  --skip-guardrails` via `runCli` against a temp root and asserts the file exists and
  contains the audit markers (`# Debrief — <id>`, `**Finalised:**`,
  `## Guardrails`/`## Transition`/`## Recap`, and the "Guardrails were **skipped**"
  line from the `run === null` branch).
- **promotes the spec and removes the work from wip/** — asserts `wip/<id>/` is gone
  and `scope/<id>.spec.md` was promoted, confirming the debrief write sits correctly
  within the full transition.

## Transition
- **promoted spec:** litespec/scope/0015-done-debrief-write-test.spec.md
- **archived to:** litespec/done/0015-done-debrief-write-test

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
0013 added the `debrief.md` audit record, and its renderer (`renderDebrief`) was
unit-tested — but the part that actually matters operationally, the `done` command
writing that rendered record to `done/<id>/debrief.md`, had no coverage. A regression
that dropped the write, mis-pathed it, or archived without it would have left no
audit trail and gone unnoticed. This work (the deferred follow-up from 0013) closes
that gap without touching `src/`.

The test is deliberately command-level rather than a unit test of the write call: it
drives the real `runCli(['done', …])` entrypoint end-to-end so it also catches
regressions in the ordering of the transition (promote → archive → reindex → write).
The one sharp edge — that any test invoking `litespec done` must pass
`--skip-guardrails` or it recurses by spawning `npm test` — is captured in the spec's
`## Notes`; the skip doubles as coverage of the renderer's skipped-guardrails branch.
Together with 0014, `test/cli/` now holds the CLI-integration layer the suite
previously lacked.
