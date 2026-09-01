# Debrief — 0014-json-everywhere-cli-test

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T11:47:27.756Z

## Work
- **id:** 0014-json-everywhere-cli-test
- **title:** CLI-integration test for --json-everywhere
- **type:** change
- **apps:** _none_

## Guardrails
### unit — PASS (868ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/archive.test.ts (3 tests) 7ms
 ✓ test/core/notes.test.ts (6 tests) 10ms
 ✓ test/core/frontmatter.test.ts (5 tests) 9ms
 ✓ test/core/scopefile.test.ts (4 tests) 23ms
 ✓ test/cli/json-output.test.ts (3 tests) 8ms

 Test Files  6 passed (6)
      Tests  27 passed (27)
   Start at  13:47:27
   Duration  361ms (transform 176ms, setup 0ms, collect 365ms, tests 60ms, environment 1ms, prepare 441ms)
```

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->
New file `test/cli/json-output.test.ts` (+3 vitest cases), the suite's first
command-level/integration tests (all prior tests hit `src/core/*` directly):
- **registers --json on the root program and every (nested) subcommand** — walks
  `buildProgram()` recursively, asserting no command lacks `--json` (guards
  `addJsonEverywhere`).
- **accepts --json after a subcommand and emits parseable JSON** — `note list --json`
  via `runCli` against a temp root parses to the seeded-notes array.
- **emits human text (not JSON) when --json is absent** — `note list` yields human
  text that does not parse as JSON data (the `emit`/`ctxOf` dual-output contract).

## Transition
- **promoted spec:** litespec/scope/0014-json-everywhere-cli-test.spec.md
- **archived to:** litespec/done/0014-json-everywhere-cli-test

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
The `--json` output is the entire contract between the CLI and the agent prompts —
every `/ls:*` directive reads structured JSON — yet the commander layer that
produces it (`addJsonEverywhere` + `ctxOf`/`emit`) had only per-function unit tests.
A renamed flag, a command silently dropping `--json`, or a serialisation drift would
have shipped undetected. This work (the deferred follow-up from 0004) closes that
gap without touching `src/`.

The design leans on the "everywhere" property being structural: rather than an
end-to-end case per command (each needing bespoke fixtures), a cheap introspection
test walks the whole command tree and fails if any command lacks `--json`. One
representative command (`note list`) is driven through the real `runCli` entrypoint
to prove the flag actually reaches output in both modes. The one subtlety worth
remembering — that `ctxOf` reads the global `process.argv`, which is *why* `--json`
works after a subcommand — is now captured both in the test's harness and in
`doc/testing.md`'s new `src/cli/*` guidance, so the next CLI-integration test starts
from the pattern instead of rediscovering it.
