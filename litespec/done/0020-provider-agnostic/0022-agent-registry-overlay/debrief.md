# Debrief — 0022-agent-registry-overlay

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T11:26:10.023Z

## Work
- **id:** 0022-agent-registry-overlay
- **title:** Agent registry + overlay abstraction (Claude refactor)
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (767ms)
- command: `npm test`

```
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/agents.test.ts (5 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/config.test.ts (4 tests) 15ms
 ✓ test/core/notes.test.ts (6 tests) 30ms
 ✓ test/core/frontmatter.test.ts (5 tests) 28ms
 ✓ test/core/scopefile.test.ts (4 tests) 44ms
 ✓ test/cli/json-output.test.ts (3 tests) 11ms
 ✓ test/core/guardrails.test.ts (4 tests) 118ms
 ✓ test/cli/install.test.ts (2 tests) 17ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 26ms
 ✓ test/cli/new-covers.test.ts (3 tests) 31ms

 Test Files  13 passed (13)
      Tests  48 passed (48)
   Start at  13:26:09
   Duration  379ms (transform 258ms, setup 0ms, collect 1.16s, tests 333ms, environment 1ms, prepare 763ms)
```

## New coverage added by this work
- `test/core/agents.test.ts` (5 `vitest` cases): `claude` is a known agent;
  `getAgent('claude')` returns the entry with the right `commandDir`; `getAgent`
  throws `/Unknown agent "nope"/` on an unknown id; `installedName('ls-work.md')` →
  `work.md`; claude `render` is identity.
- `test/cli/install.test.ts` (2 cases, install's first coverage): `install` renders
  every `ls-*.md` into `.claude/commands/ls/` with content equal to the canonical
  prompt (identity), and count matches; `install --agent nope` throws and writes no
  `.claude/`.

## Transition
- **promoted spec:** litespec/scope/0022-agent-registry-overlay.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0022-agent-registry-overlay

## Recap
The spine of the provider-agnostic package. Moved all per-agent knowledge out of
`install.ts`'s inline `TARGETS` and into a first-class `core/agents` registry, and
gave each entry a `render` overlay — the single seam that makes litespec pluggable.
Crucially this shipped as a pure refactor: Claude's render is identity and the
install paths/filenames are unchanged, so behaviour is byte-for-byte the same,
now guarded by install's first-ever tests.

The load-bearing design call was keeping the overlay a plain
`(canonical) => string` function rather than inventing a substitution DSL or
tokenising the canonical prompts (which would have dragged the `prompts` app into
this work and made them non-Claude-native). That call, plus the deliberate
deferrals (multi-agent loop → 0023, detection → 0025), kept the work small and the
prompts untouched. Codex (0024) is now the real test of the abstraction. Docs
(architecture core-list + Interactions) updated to say install "renders". Guardrails
green (48 tests).
