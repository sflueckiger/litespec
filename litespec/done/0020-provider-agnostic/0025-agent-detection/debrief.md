# Debrief — 0025-agent-detection

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T13:08:04.260Z

## Work
- **id:** 0025-agent-detection
- **title:** Agent detection heuristic
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (925ms)
- command: `npm test`

```
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/agents.test.ts (12 tests) 5ms
 ✓ test/core/config.test.ts (4 tests) 13ms
 ✓ test/core/archive.test.ts (3 tests) 11ms
 ✓ test/core/frontmatter.test.ts (5 tests) 19ms
 ✓ test/core/notes.test.ts (6 tests) 30ms
 ✓ test/core/scopefile.test.ts (4 tests) 32ms
 ✓ test/cli/json-output.test.ts (3 tests) 16ms
 ✓ test/core/guardrails.test.ts (4 tests) 137ms
 ✓ test/cli/new-covers.test.ts (3 tests) 25ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 32ms
 ✓ test/cli/install.test.ts (6 tests) 53ms

 Test Files  13 passed (13)
      Tests  59 passed (59)
   Start at  15:08:03
   Duration  489ms (transform 468ms, setup 0ms, collect 1.52s, tests 375ms, environment 1ms, prepare 976ms)
```

## New coverage added by this work
4 new `detectAgents` cases in `test/core/agents.test.ts` (temp dirs): `.claude/`
signal → `['claude']`; `AGENTS.md` signal → `['codex']`; both `.claude/` and
`.codex/` → `['claude', 'codex']` (registry order); no signals → `[]`.

## Transition
- **promoted spec:** litespec/scope/0025-agent-detection.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0025-agent-detection

## Recap
Gave onboarding (0026) the primitive it needs: a read-only `detectAgents(projectDir)`
that reports which agents a repo looks like it already uses. The load-bearing choice
was to hang the detection signal off the registry entry (`detect`) rather than a
parallel detector map — so "add an agent" stays a single entry that carries install,
render, and detection together (the same single-source-of-truth discipline as the
0021 config/registry split). Kept it pure and `Root`-free so it works on a fresh
repo pre-init. Small: one field + one function + four tests. Docs (architecture core
list) updated. Guardrails green (59 tests).
