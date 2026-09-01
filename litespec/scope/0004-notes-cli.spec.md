---
id: 0004-notes-cli
title: notes.md + litespec note add/list/resolve (+ vitest suite)
type: feature
status: done
apps:
  - cli
package: 0003-notes-backlog
order: 1
desc: >-
  The notes.md parking lot and the CLI to manage it, with the first vitest
  tests.
---
## Summary
Added the notes backlog and its CLI:
- `litespec/notes.md` (sections: Follow-ups / Ideas / Inputs / Questions),
  scaffolded by `litespec scaffold`.
- `src/core/notes.ts` — parse/add/resolve with stable `#id`s (max+1) and a
  section+regex parser; creates notes.md from template if absent.
- `src/commands/note.ts` — `litespec note add|list|resolve` with `--kind`,
  `--from`, `--json`.
- **Established `test/`** — `test/core/notes.test.ts` + `test/core/frontmatter.test.ts`
  (11 tests, temp-dir based). The unit guardrail now has a real suite. **This
  retires the "establish CLI vitest suite" follow-up.**

## Notes
- **Two bugs caught by the tests / by using it** (dogfood value):
  1. `addNote` didn't create the `litespec/` dir → ENOENT (fixed with a dir-safe
     `write()`).
  2. **Pre-existing CLI bug**: global `--json` errored *after* a subcommand
     (`note list --json`). Fixed globally — `ctxOf` now reads `--json` from argv
     (position-independent) and `--json` is registered on every command via
     `addJsonEverywhere`. Slight scope expansion beyond the impact's file list,
     justified because `note list --json` was a specified deliverable.
- Follow-up: a CLI-integration test for `--json`-everywhere would be worthwhile
  (current tests cover core, not commander wiring).
