# Debrief — 0032-headless-agent-registry

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-22T14:22:45.922Z

## Work
- **id:** 0032-headless-agent-registry
- **title:** Headless-run capability per agent registry entry
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (1063ms)
- command: `npm test`

```
✓ test/core/notes.test.ts (6 tests) 34ms
 ✓ test/core/scopefile.test.ts (4 tests) 34ms
 ✓ test/core/guardrails.test.ts (4 tests) 144ms
 ✓ test/core/archive.test.ts (3 tests) 16ms
 ✓ test/cli/json-output.test.ts (3 tests) 25ms
 ✓ test/cli/scaffold.test.ts (2 tests) 31ms
 ✓ test/cli/package-status.test.ts (3 tests) 32ms
 ✓ test/core/agents.test.ts (14 tests) 7ms
 ✓ test/cli/new-covers.test.ts (3 tests) 44ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 52ms
 ✓ test/core/wave-groups.test.ts (5 tests) 3ms
 ✓ test/bin/launcher.test.ts (1 test) 267ms
 ✓ test/cli/new-deps.test.ts (3 tests) 82ms
 ✓ test/cli/install.test.ts (6 tests) 83ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 6ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 2ms
 ✓ test/cli/run-headless.test.ts (3 tests) 5ms

 Test Files  20 passed (20)
      Tests  80 passed (80)
   Start at  16:22:45
   Duration  693ms (transform 304ms, setup 0ms, collect 2.26s, tests 909ms, environment 2ms, prepare 1.26s)
```

## New coverage added by this work
`test/core/agents.test.ts` +2: `claude.headlessRun('x')` → `['claude','-p','x']`;
`codex.headlessRun('x')` → `['codex','exec','x']`. `test/cli/run-headless.test.ts`
(3 cases): unknown agent throws; claude argv correct; codex argv correct.

## Transition
- **promoted spec:** litespec/scope/0032-headless-agent-registry.spec.md
- **archived to:** litespec/done/0029-batch-parallel-execution/0032-headless-agent-registry

## Recap
The plumbing that lets the wave engine remain agent-agnostic. Each `AgentTarget`
now knows how to invoke itself headlessly — that knowledge lives exactly where it
should (the registry), not scattered in callers. The `run-headless` command is the
stable subprocess target the wave engine will call: one interface, all agents.
This also makes headless invocation testable without a live agent binary, which
matters for CI.
