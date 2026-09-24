# Debrief — 0040-ls-ask-skill

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-24T14:20:35.004Z

## Work
- **id:** 0040-ls-ask-skill
- **title:** /ls:ask skill
- **type:** feature
- **apps:** prompts

## Guardrails
### unit — PASS (1176ms)
- command: `npm test`

```
✓ test/cli/json-output.test.ts (3 tests) 31ms
 ✓ test/cli/package-status.test.ts (3 tests) 32ms
 ✓ test/cli/scaffold.test.ts (2 tests) 34ms
 ✓ test/core/frontmatter.test.ts (5 tests) 27ms
 ✓ test/bin/launcher.test.ts (1 test) 275ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 52ms
 ✓ test/cli/backfill.test.ts (4 tests) 50ms
 ✓ test/cli/new-covers.test.ts (3 tests) 54ms
 ✓ test/cli/new-deps.test.ts (3 tests) 71ms
 ✓ test/cli/install.test.ts (6 tests) 98ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 19ms
 ✓ test/core/archive.test.ts (3 tests) 19ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/wave-groups.test.ts (5 tests) 3ms
 ✓ test/core/coordinator.test.ts (4 tests) 3ms
 ✓ test/core/agents.test.ts (14 tests) 7ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/run-headless.test.ts (3 tests) 4ms

 Test Files  23 passed (23)
      Tests  93 passed (93)
   Start at  16:20:34
   Duration  817ms (transform 324ms, setup 0ms, collect 2.69s, tests 1.04s, environment 3ms, prepare 1.63s)
```

## New coverage added by this work
None — prompt-only work, exempt per `doc/testing.md`. Validated by review.

## Transition
- **promoted spec:** litespec/scope/0040-ls-ask-skill.spec.md
- **archived to:** litespec/done/0040-ls-ask-skill

## Recap
The payoff for having a well-populated scopefile. Once `/ls:backfill` has run,
the scopefile has enough coverage that most "what does X do?" and "where is Y
implemented?" questions can be answered without opening a single source file.
`/ls:ask` makes that property explicit and durable: it formalises the free tier,
enforces the one-file-at-a-time gate, and names the misuse patterns so they don't
silently creep back in. The skill is intentionally minimal — three steps, one
constraint — because the escalation ladder pattern is already well-established in
the codebase; this just surfaces it as a standalone entry point.
