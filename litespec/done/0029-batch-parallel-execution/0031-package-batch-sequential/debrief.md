# Debrief — 0031-package-batch-sequential

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:21:06.440Z

## Work
- **id:** 0031-package-batch-sequential
- **title:** Two-phase batch backbone (sequential, DAG-ordered)
- **type:** feature
- **apps:** cli, prompts

## Guardrails
### unit — PASS (1061ms)
- command: `npm test`

```
✓ test/core/frontmatter.test.ts (5 tests) 20ms
 ✓ test/core/scopefile.test.ts (4 tests) 40ms
 ✓ test/core/guardrails.test.ts (4 tests) 148ms
 ✓ test/cli/json-output.test.ts (3 tests) 24ms
 ✓ test/cli/scaffold.test.ts (2 tests) 31ms
 ✓ test/cli/package-status.test.ts (3 tests) 33ms
 ✓ test/core/notes.test.ts (6 tests) 35ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 39ms
 ✓ test/cli/new-covers.test.ts (3 tests) 43ms
 ✓ test/core/agents.test.ts (12 tests) 7ms
 ✓ test/core/wave-groups.test.ts (5 tests) 5ms
 ✓ test/cli/new-deps.test.ts (3 tests) 68ms
 ✓ test/cli/install.test.ts (6 tests) 80ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 8ms
 ✓ test/bin/launcher.test.ts (1 test) 322ms
   ✓ bin/litespec.js launcher > runs the CLI from source in a dev checkout (no prebuilt dist/ required)  322ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms

 Test Files  19 passed (19)
      Tests  75 passed (75)
   Start at  16:21:05
   Duration  687ms (transform 310ms, setup 0ms, collect 2.24s, tests 928ms, environment 2ms, prepare 1.32s)
```

## New coverage added by this work
`test/cli/package-status.test.ts` (3 cases): package with 3 children → correct
ids/statuses; unknown package → throws; `--json` → parses as `{ children: [...] }`.
Prompt changes not unit-tested per `doc/testing.md`.

## Transition
- **promoted spec:** litespec/scope/0031-package-batch-sequential.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0031-package-batch-sequential

## Recap
The backbone that makes batch execution user-facing. Before this work, running a
package was 3N manual steps. Now a single `/ls:next --auto <pkg>` drives the full
design phase, and `/ls:go --auto <pkg>` drives the full implementation phase. The
review gate (print all impact+todo inline, then stop) is the right compromise: the
user gets to read every design decision before any code is written. The wave
dispatch step in `ls-go.md` was written as a single clean paragraph so 0035 can
swap in parallel dispatch without touching the surrounding structure.
