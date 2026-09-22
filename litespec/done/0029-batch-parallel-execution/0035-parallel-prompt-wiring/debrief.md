# Debrief — 0035-parallel-prompt-wiring

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:28:30.573Z

## Work
- **id:** 0035-parallel-prompt-wiring
- **title:** Wire parallel waves + coordinator into ls:go --auto <pkg>
- **type:** feature
- **apps:** prompts

## Guardrails
### unit — PASS (1057ms)
- command: `npm test`

```
✓ test/core/guardrails.test.ts (4 tests) 139ms
 ✓ test/cli/json-output.test.ts (3 tests) 16ms
 ✓ test/cli/new-covers.test.ts (3 tests) 33ms
 ✓ test/cli/scaffold.test.ts (2 tests) 33ms
 ✓ test/cli/package-status.test.ts (3 tests) 33ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 41ms
 ✓ test/core/config.test.ts (4 tests) 15ms
 ✓ test/core/archive.test.ts (3 tests) 22ms
 ✓ test/cli/install.test.ts (6 tests) 64ms
 ✓ test/bin/launcher.test.ts (1 test) 262ms
 ✓ test/core/agents.test.ts (14 tests) 11ms
 ✓ test/cli/new-deps.test.ts (3 tests) 65ms
 ✓ test/core/coordinator.test.ts (4 tests) 2ms
 ✓ test/core/wave-groups.test.ts (5 tests) 2ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 6ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  22 passed (22)
      Tests  89 passed (89)
   Start at  16:28:29
   Duration  707ms (transform 303ms, setup 0ms, collect 2.25s, tests 823ms, environment 2ms, prepare 1.36s)
```

## New coverage added by this work
None — prompt-only work, exempt per `doc/testing.md`. Validated by review.

## Transition
- **promoted spec:** litespec/scope/0035-parallel-prompt-wiring.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0035-parallel-prompt-wiring

## Recap
The capstone wiring that activates the parallel engine for real use. 0031 wrote
the sequential dispatch; 0035 replaced that single paragraph with the full wave
dispatch block: detect agent, single-child fast-path inline, multi-child via
`wave-run` + `coordinator-merge`, halt on failures. The careful staging meant
0035's diff was surgical — the rest of the prompt was already correct. The result
is that `ls:go --auto <pkg>` now drives packages all the way through with full
parallelism, human escalation gates on failures, and no silent auto-proceed on
ambiguous states.
