---
id: 0014-json-everywhere-cli-test
title: CLI-integration test for --json-everywhere
type: change
status: done
apps: []
desc: CLI-integration test asserting --json output across commander-wired commands
---
## Summary
<!-- what was actually implemented (the result) -->
Added `test/cli/json-output.test.ts` — the first command-level (integration) test,
covering the commander `--json` wiring that agents depend on. Two layers:
- **Wiring introspection:** `buildProgram()` is walked recursively; the root program
  and every (nested) subcommand must expose a `--json` option. This is a direct
  guard on `addJsonEverywhere` in `src/cli/index.ts` — a future command registered
  without `--json` fails the test.
- **Behaviour end-to-end:** `runCli` is driven against a temp litespec root for
  `note list`, with `--json` placed *after* the subcommand. With the flag, stdout
  `JSON.parse`s to the seeded-notes array (proving it's accepted, not "unknown
  option", and reaches `ctxOf`→`emit`); without it, stdout is human text that isn't
  JSON (the dual-output contract).

No `src/` changes — the feature already existed; this closes the coverage gap
(follow-up from 0004). Suite: 27/27 pass; `guardrails.unit` green.

## Notes
<!-- anything worth knowing for future work touching this area -->
- `ctxOf` reads the **global `process.argv`**, not commander's parsed argv (so
  `--json` works after a subcommand). In-process tests must therefore set
  `process.argv` per invocation and restore it; root resolution walks up from
  `process.cwd()`, so the test `chdir`s into a temp root with a `litespec/litespec.yaml`
  marker. The pattern is now documented in `doc/testing.md` under `src/cli/*`.
- The behaviour layer exercises one representative command (`note list`); the
  "everywhere" guarantee is carried by the cheap introspection layer, so new
  commands don't each need an end-to-end case.
