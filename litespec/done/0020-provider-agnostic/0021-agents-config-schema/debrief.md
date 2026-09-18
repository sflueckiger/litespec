# Debrief — 0021-agents-config-schema

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T11:18:03.545Z

## Work
- **id:** 0021-agents-config-schema
- **title:** agents:[] config schema
- **type:** feature
- **apps:** cli

## Guardrails
### unit — PASS (796ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/archive.test.ts (3 tests) 9ms
 ✓ test/core/notes.test.ts (6 tests) 25ms
 ✓ test/core/config.test.ts (4 tests) 16ms
 ✓ test/core/frontmatter.test.ts (5 tests) 22ms
 ✓ test/core/scopefile.test.ts (4 tests) 38ms
 ✓ test/cli/json-output.test.ts (3 tests) 19ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 33ms
 ✓ test/cli/new-covers.test.ts (3 tests) 34ms
 ✓ test/core/guardrails.test.ts (4 tests) 109ms

 Test Files  11 passed (11)
      Tests  41 passed (41)
   Start at  13:18:03
   Duration  398ms (transform 199ms, setup 0ms, collect 1.08s, tests 306ms, environment 1ms, prepare 652ms)
```

## New coverage added by this work
New `test/core/config.test.ts` (4 `vitest` cases) exercising the `agents` field:
absent → `['claude']` (via both `Config.parse` and `readConfig` from a temp
`litespec.yaml`); explicit list preserved in order; explicit `[]` preserved;
invalid entries (non-array / non-string) throw. First unit coverage of
`core/config.ts`.

## Transition
- **promoted spec:** litespec/scope/0021-agents-config-schema.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0021-agents-config-schema

## Recap
First child of the provider-agnostic package (0020). Laid the foundation: a
validated `agents:` config key on the `Config` schema, so "which AI is this repo
optimised for" is durable, first-class state the rest of the package builds on
(install-render 0023, detection 0025, onboarding 0026). Deliberately minimal — one
schema field, no new loader — and backward compatible via `.default(['claude'])`,
so existing repos are untouched.

The one real judgement call: keep validation permissive rather than encoding a
`z.enum` of known agents. The registry (0022) owns the set of valid agents;
duplicating it in config would create drift. That decision is recorded in the
impact's HOW-NOT and the spec Notes so it isn't re-litigated when 0022/0023 add the
registry-backed validation. Guardrails green (41 tests); also gave `core/config.ts`
its first unit coverage.
