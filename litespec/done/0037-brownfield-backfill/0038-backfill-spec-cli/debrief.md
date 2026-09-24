# Debrief — 0038-backfill-spec-cli

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-24T14:11:26.857Z

## Work
- **id:** 0038-backfill-spec-cli
- **title:** `litespec backfill` CLI command
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (1086ms)
- command: `npm test`

```
✓ test/cli/package-status.test.ts (3 tests) 28ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 30ms
 ✓ test/cli/scaffold.test.ts (2 tests) 31ms
 ✓ test/cli/new-covers.test.ts (3 tests) 37ms
 ✓ test/cli/backfill.test.ts (4 tests) 33ms
 ✓ test/core/wave-engine.test.ts (5 tests) 15ms
 ✓ test/core/config.test.ts (4 tests) 15ms
 ✓ test/bin/launcher.test.ts (1 test) 269ms
 ✓ test/cli/new-deps.test.ts (3 tests) 50ms
 ✓ test/cli/install.test.ts (6 tests) 90ms
 ✓ test/cli/json-output.test.ts (3 tests) 24ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 8ms
 ✓ test/core/agents.test.ts (14 tests) 6ms
 ✓ test/core/wave-groups.test.ts (5 tests) 2ms
 ✓ test/core/coordinator.test.ts (4 tests) 2ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  23 passed (23)
      Tests  93 passed (93)
   Start at  16:11:26
   Duration  726ms (transform 280ms, setup 0ms, collect 2.43s, tests 856ms, environment 2ms, prepare 1.49s)
```

## New coverage added by this work
`test/cli/backfill.test.ts` (4 cases): creates spec with correct frontmatter;
regenerates scopefile with id in Done section; errors on duplicate id; `--json`
returns `{ id, specPath }`.

## Transition
- **promoted spec:** litespec/scope/0038-backfill-spec-cli.spec.md
- **archived to:** litespec/done/0037-brownfield-backfill/0038-backfill-spec-cli

## Recap
The one missing primitive for brownfield onboarding. The existing `litespec done`
command runs guardrails and archives wip/ artifacts — neither appropriate for
code that already exists. `litespec backfill` skips all of that and writes the
spec directly to `scope/` as `status: done`. The key design choice is keeping it
minimal: the command creates a spec shell; the skill fills the prose. This keeps
the CLI dumb and the judgement in the prompt — matching the architecture's
deterministic-core / judgement-in-prompts split.
