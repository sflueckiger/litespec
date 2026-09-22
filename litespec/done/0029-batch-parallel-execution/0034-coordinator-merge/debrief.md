# Debrief — 0034-coordinator-merge

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:27:14.140Z

## Work
- **id:** 0034-coordinator-merge
- **title:** Optimistic coordinator merge with halt+escalate
- **type:** feature
- **apps:** cli, prompts

## Guardrails
### unit — PASS (1101ms)
- command: `npm test`

```
✓ test/core/guardrails.test.ts (4 tests) 136ms
 ✓ test/core/agents.test.ts (14 tests) 5ms
 ✓ test/core/wave-engine.test.ts (5 tests) 23ms
 ✓ test/cli/scaffold.test.ts (2 tests) 26ms
 ✓ test/cli/json-output.test.ts (3 tests) 27ms
 ✓ test/bin/launcher.test.ts (1 test) 257ms
 ✓ test/cli/package-status.test.ts (3 tests) 47ms
 ✓ test/cli/new-covers.test.ts (3 tests) 49ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 62ms
 ✓ test/cli/new-deps.test.ts (3 tests) 82ms
 ✓ test/core/archive.test.ts (3 tests) 11ms
 ✓ test/cli/install.test.ts (6 tests) 97ms
 ✓ test/core/wave-groups.test.ts (5 tests) 3ms
 ✓ test/core/coordinator.test.ts (4 tests) 2ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 7ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  22 passed (22)
      Tests  89 passed (89)
   Start at  16:27:13
   Duration  734ms (transform 323ms, setup 0ms, collect 2.51s, tests 943ms, environment 2ms, prepare 1.52s)
```

## New coverage added by this work
`test/core/coordinator.test.ts` (4 cases): all merge cleanly; guardrail
regression on 2nd branch → halted; overlapping conflict → halted; empty branch →
skipped. Prompt `ls-coordinator.md` exempt per `doc/testing.md`.

## Transition
- **promoted spec:** litespec/scope/0034-coordinator-merge.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0034-coordinator-merge

## Recap
The reconciliation step that makes parallel execution safe. Workers run in
isolation and produce separate branches; the coordinator is what turns N branches
back into one coherent main. The optimistic strategy (try `--no-edit`, fall back
to `-X ours`, then halt) matches the user's stated preference: auto-resolve simple
conflicts, stop only on ambiguous or regressing ones. The guardrail re-run after
every merge is the safety net — if a merge produces something that breaks existing
tests, the regression is caught before it lands.
