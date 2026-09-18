# Debrief — 0028-cli-build-freshness

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-18T11:38:54.245Z

## Work
- **id:** 0028-cli-build-freshness
- **title:** Keep the on-PATH CLI fresh (no stale dist/)
- **type:** change
- **apps:** cli

## Guardrails
### unit — PASS (989ms)
- command: `npm test`

```
RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/config.test.ts (4 tests) 11ms
 ✓ test/core/notes.test.ts (6 tests) 14ms
 ✓ test/core/frontmatter.test.ts (5 tests) 23ms
 ✓ test/core/scopefile.test.ts (4 tests) 39ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 7ms
 ✓ test/core/guardrails.test.ts (4 tests) 151ms
 ✓ test/cli/json-output.test.ts (3 tests) 16ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 23ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/agents.test.ts (12 tests) 7ms
 ✓ test/cli/scaffold.test.ts (2 tests) 29ms
 ✓ test/cli/new-covers.test.ts (3 tests) 34ms
 ✓ test/cli/install.test.ts (6 tests) 49ms
 ✓ test/bin/launcher.test.ts (1 test) 284ms

 Test Files  16 passed (16)
      Tests  64 passed (64)
   Start at  13:38:53
   Duration  549ms (transform 327ms, setup 0ms, collect 1.71s, tests 698ms, environment 3ms, prepare 1.37s)
```

## New coverage added by this work
`test/bin/launcher.test.ts` (1 case): spawns `node bin/litespec.js --help` in the
repo and asserts exit 0 + usage output. In a dev checkout (src + tsx present) this
exercises the launcher's source branch, proving the CLI runs without a prebuilt
`dist/` — the freshness guarantee, end to end.

## Transition
- **promoted spec:** litespec/scope/0028-cli-build-freshness.spec.md
- **archived to:** litespec/done/0028-cli-build-freshness

## Recap
Closed backlog #5 — the stale-`dist/` footgun that had bitten twice (0017/0018 and
the Codex verify). The diagnosis mattered more than the code: the obvious fix ("build
before guardrails") was a non-fix, because vitest already imports `src/`; only the
on-PATH binary lagged. So the change lives in `bin/litespec.js` (prefer source in
dev, dist when published) plus `prepublishOnly` for the publish side.

Two process notes worth keeping: (1) `:go` caught that the design assumed
`tsx src/cli/index.ts` was runnable when `index.ts` had no self-run block — the work
went back to `:designed`, gained the entry-point guard, and re-passed `:check` rather
than being patched silently. (2) Editing `bin` made the on-PATH CLI briefly a no-op
until the guard landed (the tool editing itself) — a good reminder that dev-tooling
changes to the running CLI are self-affecting. Net: `src/` edits are now live
immediately, and `npm run dev` works for the first time. Guardrails green (64 tests).
