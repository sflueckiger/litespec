# Debrief — 0027-add-an-agent-docs

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-18T09:34:35.871Z

## Work
- **id:** 0027-add-an-agent-docs
- **title:** How to add an agent (extension-point docs)
- **type:** feature
- **apps:** shared

## Guardrails
### unit — PASS (928ms)
- command: `npm test`

```
RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/agents.test.ts (12 tests) 4ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/config.test.ts (4 tests) 15ms
 ✓ test/core/frontmatter.test.ts (5 tests) 14ms
 ✓ test/core/notes.test.ts (6 tests) 19ms
 ✓ test/core/scopefile.test.ts (4 tests) 32ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/guardrails.test.ts (4 tests) 133ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 7ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/json-output.test.ts (3 tests) 11ms
 ✓ test/cli/scaffold.test.ts (2 tests) 23ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 25ms
 ✓ test/cli/new-covers.test.ts (3 tests) 26ms
 ✓ test/cli/install.test.ts (6 tests) 45ms

 Test Files  15 passed (15)
      Tests  63 passed (63)
   Start at  11:34:35
   Duration  466ms (transform 344ms, setup 0ms, collect 1.63s, tests 365ms, environment 1ms, prepare 1.05s)
```

## New coverage added by this work
None — docs-only work (`apps: shared`, no `src/` change). Coverage-exempt per
testing.md's "where applicable" rule; validated by review.

## Transition
- **promoted spec:** litespec/scope/0027-add-an-agent-docs.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0027-add-an-agent-docs

## Recap
Closes out the provider-agnostic package by making its extension point teachable:
one page that turns "read the code to figure out how agents work" into "follow the
recipe, add one registry entry." Deliberately terse and linked from architecture
(progressive disclosure) rather than duplicating it. Codex is the worked example, so
the guide is grounded in a real second agent rather than a hypothetical. No code —
it documents what 0021–0026 already shipped. With this, package 0020 is complete:
config → registry → render-install → Codex → detection → onboarding → docs.
