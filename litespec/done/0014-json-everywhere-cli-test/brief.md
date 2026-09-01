---
id: 0014-json-everywhere-cli-test
title: CLI-integration test for --json-everywhere
type: change
status: implemented
apps: []
desc: CLI-integration test asserting --json output across commander-wired commands
---
## Why
<!-- the problem / motivation -->
The `--json` machine-readable output is what agents depend on, yet the commander
wiring that produces it (flag parsing → command dispatch → JSON serialisation) has
no integration-level coverage. Unit tests exercise the underlying functions, but a
regression in the commander layer — a renamed flag, a command that forgets to honour
`--json`, a serialisation that drifts — would ship undetected. This follow-up
(from 0004) closes that gap.

## What
<!-- the result to achieve, in outcome terms -->
A CLI-integration test that invokes the actual commander entrypoint with `--json`
and asserts the emitted output is valid, machine-readable JSON of the expected shape,
covering the `--json`-bearing commands so the "json everywhere" contract is verified
end-to-end (not just per-function). A subsequent regression in the commander wiring
should make this test fail.
