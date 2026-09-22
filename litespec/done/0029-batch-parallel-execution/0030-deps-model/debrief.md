# Debrief — 0030-deps-model

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:19:18.815Z

## Work
- **id:** 0030-deps-model
- **title:** deps: frontmatter + wave enumeration
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (996ms)
- command: `npm test`

```
✓ test/core/config.test.ts (4 tests) 16ms
 ✓ test/core/notes.test.ts (6 tests) 24ms
 ✓ test/core/scopefile.test.ts (4 tests) 41ms
 ✓ test/core/guardrails.test.ts (4 tests) 143ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 10ms
 ✓ test/core/agents.test.ts (12 tests) 5ms
 ✓ test/cli/new-covers.test.ts (3 tests) 21ms
 ✓ test/cli/json-output.test.ts (3 tests) 27ms
 ✓ test/cli/scaffold.test.ts (2 tests) 28ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 30ms
 ✓ test/cli/install.test.ts (6 tests) 52ms
 ✓ test/cli/new-deps.test.ts (3 tests) 59ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/bin/launcher.test.ts (1 test) 302ms
   ✓ bin/litespec.js launcher > runs the CLI from source in a dev checkout (no prebuilt dist/ required)  301ms
 ✓ test/core/wave-groups.test.ts (5 tests) 3ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms

 Test Files  18 passed (18)
      Tests  72 passed (72)
   Start at  16:19:18
   Duration  632ms (transform 318ms, setup 0ms, collect 2.21s, tests 795ms, environment 2ms, prepare 1.14s)
```

## New coverage added by this work
`test/core/wave-groups.test.ts` (5 cases): empty list → `[]`; independent
children → wave 0; linear chain A→B→C → 3 waves; diamond → [A],[B,C],[D];
cycle → throws. `test/cli/new-deps.test.ts` (3 cases): `--deps` without
`--package`; unknown sibling id; valid dep → written to frontmatter.

## Transition
- **promoted spec:** litespec/scope/0030-deps-model.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0030-deps-model

## Recap
The foundational data model for the whole batch/parallel package. Without `deps:`
and `waveGroups`, every work in a package looks independent and must run
sequentially. Now the wave engine (0033) has a stable, typed input: ask
`waveGroups` for the wave list, get back `string[][]`, dispatch. The Kahn BFS
is small (< 50 lines), pure, and thoroughly tested — cycle detection throws
early with the guilty ids named. The `litespec wave-groups <pkg>` CLI command
is the bridge prompts use to consume this from the skills layer.
