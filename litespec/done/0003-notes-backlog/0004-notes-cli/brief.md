---
id: 0004-notes-cli
title: notes.md + litespec note add/list/resolve (+ vitest suite)
type: feature
status: implemented
apps:
  - cli
package: 0003-notes-backlog
order: 1
desc: >-
  The notes.md parking lot and the CLI to manage it, with the first vitest
  tests.
---
## Why
The backlog needs a structured, committed home and deterministic mechanics to
add/list/resolve entries (litespec keeps mechanics in the CLI). And because the
`cli` unit guardrail is on with no suite yet, this work must also stand up the
first vitest tests — so it doubly earns its place.

## What
- `litespec/notes.md` with fixed sections: Follow-ups, Ideas, Inputs, Questions.
- `litespec note add "<text>" [--kind <k>] [--from <origin>]`, `litespec note list
  [--kind <k>]` (+ `--json`), `litespec note resolve <id>`.
- Entries carry a stable `#id` and provenance `(from: <work-id|discussion>)`.
- `litespec scaffold` also creates an empty `notes.md`.
- A `test/` vitest suite covering the note commands (and a little core), so the
  unit guardrail is satisfied for real — retiring the "no test suite" follow-up.
