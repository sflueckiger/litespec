# Debrief — 0036-batch-parallel-docs

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:32:13.300Z

## Work
- **id:** 0036-batch-parallel-docs
- **title:** User-facing batch/parallel execution guide
- **type:** feature
- **apps:** shared

## Guardrails
### unit — PASS (1141ms)
- command: `npm test`

```
✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/config.test.ts (4 tests) 11ms
 ✓ test/cli/json-output.test.ts (3 tests) 21ms
 ✓ test/cli/package-status.test.ts (3 tests) 25ms
 ✓ test/cli/scaffold.test.ts (2 tests) 23ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 26ms
 ✓ test/cli/new-covers.test.ts (3 tests) 40ms
 ✓ test/cli/install.test.ts (6 tests) 52ms
 ✓ test/cli/new-deps.test.ts (3 tests) 56ms
 ✓ test/bin/launcher.test.ts (1 test) 308ms
   ✓ bin/litespec.js launcher > runs the CLI from source in a dev checkout (no prebuilt dist/ required)  307ms
 ✓ test/core/agents.test.ts (14 tests) 12ms
 ✓ test/core/wave-groups.test.ts (5 tests) 2ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 12ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/coordinator.test.ts (4 tests) 3ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  22 passed (22)
      Tests  89 passed (89)
   Start at  16:32:12
   Duration  790ms (transform 388ms, setup 0ms, collect 2.75s, tests 848ms, environment 2ms, prepare 1.89s)
```

## New coverage added by this work
None — doc-only work (`apps: shared`, no `src/` or `prompts/` changes). Exempt
per `doc/testing.md`. Validated by review.

## Transition
- **promoted spec:** litespec/scope/0036-batch-parallel-docs.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0036-batch-parallel-docs

## Recap
The documentation capstone for the entire batch execution package. By the time
this shipped, 0030–0035 had built every moving part (deps model, wave engine,
coordinator, prompt wiring) but none of it had a discoverable entry point. This
work adds that: a user-facing guide that explains the mental model (waves, the
review gate, optimistic merge) and a concrete worked example that shows the exact
commands from package creation to the coordinator step. The architecture.md
additions ensure the five new plumbing commands are not invisible to future
readers of the architecture — they appear alongside the other commands and link
to the full guide.
