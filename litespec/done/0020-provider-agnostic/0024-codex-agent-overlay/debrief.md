# Debrief — 0024-codex-agent-overlay

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T12:57:37.491Z

## Work
- **id:** 0024-codex-agent-overlay
- **title:** Codex agent overlay (2nd reference)
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (867ms)
- command: `npm test`

```
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/agents.test.ts (8 tests) 2ms
 ✓ test/core/archive.test.ts (3 tests) 10ms
 ✓ test/core/config.test.ts (4 tests) 14ms
 ✓ test/core/notes.test.ts (6 tests) 11ms
 ✓ test/core/frontmatter.test.ts (5 tests) 21ms
 ✓ test/core/scopefile.test.ts (4 tests) 48ms
 ✓ test/cli/json-output.test.ts (3 tests) 11ms
 ✓ test/core/guardrails.test.ts (4 tests) 130ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 29ms
 ✓ test/cli/new-covers.test.ts (3 tests) 34ms
 ✓ test/cli/install.test.ts (6 tests) 42ms

 Test Files  13 passed (13)
      Tests  55 passed (55)
   Start at  14:57:36
   Duration  429ms (transform 422ms, setup 0ms, collect 1.41s, tests 355ms, environment 1ms, prepare 878ms)
```

## New coverage added by this work
- Registry tests for Codex lookup, prompt directory, identity filename mapping,
  invocation rewriting, and preservation of unrelated content.
- CLI integration coverage for installing Claude and Codex together into their
  distinct project-local directories, including verification of rendered Codex
  prompt content.

## Transition
- **promoted spec:** litespec/scope/0024-codex-agent-overlay.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0024-codex-agent-overlay

## Recap
Codex shipped as the second concrete agent implementation. Its support consists
of one registry entry and a narrow invocation-syntax transform; the installer
needed no Codex-specific branch. That validates the provider abstraction against
a real second target and establishes the extension pattern that the remaining
provider-agnostic work can document and build on. The generated project-local
commands were also exercised successfully in an actual Codex session.
