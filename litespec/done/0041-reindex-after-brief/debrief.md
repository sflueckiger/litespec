# Debrief — 0041-reindex-after-brief

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-24T14:31:48.955Z

## Work
- **id:** 0041-reindex-after-brief
- **title:** Re-run litespec index after brief desc is written
- **type:** bug
- **apps:** prompts

## Guardrails
### unit — PASS (1240ms)
- command: `npm test`

```
✓ test/core/frontmatter.test.ts (5 tests) 20ms
 ✓ test/cli/scaffold.test.ts (2 tests) 31ms
 ✓ test/cli/backfill.test.ts (4 tests) 36ms
 ✓ test/cli/package-status.test.ts (3 tests) 35ms
 ✓ test/cli/new-covers.test.ts (3 tests) 40ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 38ms
 ✓ test/core/config.test.ts (4 tests) 13ms
 ✓ test/bin/launcher.test.ts (1 test) 274ms
 ✓ test/cli/new-deps.test.ts (3 tests) 62ms
 ✓ test/cli/install.test.ts (6 tests) 83ms
 ✓ test/cli/json-output.test.ts (3 tests) 18ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 9ms
 ✓ test/core/agents.test.ts (14 tests) 11ms
 ✓ test/core/coordinator.test.ts (4 tests) 2ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/wave-groups.test.ts (5 tests) 2ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  23 passed (23)
      Tests  93 passed (93)
   Start at  16:31:48
   Duration  793ms (transform 407ms, setup 0ms, collect 2.62s, tests 904ms, environment 2ms, prepare 1.53s)
```

## New coverage added by this work
None — prompt-only work, exempt per `doc/testing.md`. Validated by review
(the fix was exercised during the `/ls:work` session that created this very work).

## Transition
- **promoted spec:** litespec/scope/0041-reindex-after-brief.spec.md
- **archived to:** litespec/done/0041-reindex-after-brief

## Recap
A two-line fix for a subtle UX gap: new works always appeared without a
description in the scopefile until something triggered a manual reindex. The
prompt is the right fix layer — the CLI reindexes at creation time because it
has to (to show the work in the index immediately), but the agent is the one
that knows when the desc has been filled. Adding `litespec index` to the two
relevant steps in `ls:work` closes the gap with minimal change.
