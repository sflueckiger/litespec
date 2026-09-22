# Debrief — 0033-worktree-parallel-engine

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:25:15.965Z

## Work
- **id:** 0033-worktree-parallel-engine
- **title:** git worktree per independent child + wave dispatcher
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (1163ms)
- command: `npm test`

```
✓ test/core/guardrails.test.ts (4 tests) 143ms
 ✓ test/cli/json-output.test.ts (3 tests) 19ms
 ✓ test/core/config.test.ts (4 tests) 12ms
 ✓ test/core/notes.test.ts (6 tests) 36ms
 ✓ test/cli/package-status.test.ts (3 tests) 21ms
 ✓ test/cli/scaffold.test.ts (2 tests) 23ms
 ✓ test/cli/new-covers.test.ts (3 tests) 35ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 38ms
 ✓ test/cli/install.test.ts (6 tests) 49ms
 ✓ test/core/archive.test.ts (3 tests) 18ms
 ✓ test/cli/new-deps.test.ts (3 tests) 66ms
 ✓ test/bin/launcher.test.ts (1 test) 338ms
   ✓ bin/litespec.js launcher > runs the CLI from source in a dev checkout (no prebuilt dist/ required)  338ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 7ms
 ✓ test/core/debrief.test.ts (6 tests) 4ms
 ✓ test/core/wave-groups.test.ts (5 tests) 2ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  21 passed (21)
      Tests  85 passed (85)
   Start at  16:25:15
   Duration  770ms (transform 453ms, setup 0ms, collect 2.58s, tests 893ms, environment 2ms, prepare 1.46s)
```

## New coverage added by this work
`test/core/wave-engine.test.ts` (5 cases): empty workIds; single-child fast-path
(no git calls, branches[id]=''); single-child failure (exit 1 → failed); multi-child
branches + cleanup; multi-child output prefixed with `[<id>]`.

## Transition
- **promoted spec:** litespec/scope/0033-worktree-parallel-engine.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0033-worktree-parallel-engine

## Recap
The engine that makes parallelism real. Before this work, all children ran
sequentially sharing the same tree. Now the coordinator (0034) receives a set of
git branches, each representing a completed worker's output. The single-child
fast-path (skip worktree, run inline) is important: most packages have at least
one wave with a single work, and spinning up a worktree for solo workers would
add ~300ms+ overhead for no benefit. The `[<id>]` output prefix lets users tell
workers apart when multiple are streaming simultaneously.
