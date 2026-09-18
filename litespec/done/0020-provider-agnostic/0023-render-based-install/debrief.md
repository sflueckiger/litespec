# Debrief — 0023-render-based-install

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T12:20:00.432Z

## Work
- **id:** 0023-render-based-install
- **title:** install renders per configured agent
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (806ms)
- command: `npm test`

```
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/agents.test.ts (5 tests) 2ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/frontmatter.test.ts (5 tests) 19ms
 ✓ test/core/config.test.ts (4 tests) 14ms
 ✓ test/core/archive.test.ts (3 tests) 10ms
 ✓ test/core/notes.test.ts (6 tests) 36ms
 ✓ test/core/scopefile.test.ts (4 tests) 45ms
 ✓ test/cli/json-output.test.ts (3 tests) 17ms
 ✓ test/core/guardrails.test.ts (4 tests) 133ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 41ms
 ✓ test/cli/new-covers.test.ts (3 tests) 43ms
 ✓ test/cli/install.test.ts (5 tests) 52ms

 Test Files  13 passed (13)
      Tests  51 passed (51)
   Start at  14:19:59
   Duration  444ms (transform 380ms, setup 0ms, collect 1.33s, tests 413ms, environment 1ms, prepare 843ms)
```

## New coverage added by this work
3 new cases in `test/cli/install.test.ts` (now 5 total): install with no `--agent`
reads `agents: [claude]` from a temp `litespec.yaml` and renders into
`.claude/commands/ls/`; an empty `agents: []` throws `/No agents to install for/`
and writes nothing; `--agent claude,nope` fails fast on the unknown id
(`/Unknown agent "nope"/`) writing no `.claude/`. The existing identity-render and
unknown-single-agent cases still guard the render path + validation.

## Transition
- **promoted spec:** litespec/scope/0023-render-based-install.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0023-render-based-install

## Recap
Turned the registry (0022) and config field (0021) into working multi-agent
install: `install` now renders for every agent in `litespec.yaml` `agents:`, with
`--agent` as an override. The whole change is a thin `resolveAgents` helper plus
wrapping the existing render loop — the abstraction from 0022 paid off, so this was
small.

The judgement calls were about selection semantics, all settled in impact and
pinned in the spec Notes: `--agent` overrides rather than unions; validation is
fail-fast (nothing written on a bad id); and a missing litespec project falls back
to `['claude']` so standalone install keeps working. The one honest gap — asserting
fan-out to two *distinct* command dirs — is deferred to 0024, because only `claude`
exists in the registry today; the selection/validation/loop paths are otherwise
fully covered. Docs (architecture Interactions) updated. Guardrails green (51 tests).
