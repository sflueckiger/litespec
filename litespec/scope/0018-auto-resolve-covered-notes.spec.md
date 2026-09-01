---
id: 0018-auto-resolve-covered-notes
title: Auto-resolve covered notes at brief conclusion
type: feature
status: done
apps:
  - cli
  - prompts
desc: >-
  litespec new work --covers <ids> resolves those backlog notes as the work is
  created
---
## Summary
<!-- what was actually implemented (the result) -->
`litespec new work` gained a `--covers <ids>` option: it parses comma-separated
backlog note `#id`s, validates they all exist (`readNotes`) before writing anything,
records them on the work's `covers:` frontmatter (new optional field on
`WorkFrontmatter`), and resolves each note (`resolveNote`) as the work is created —
so promoting a note and clearing it are a single act. Both human and JSON output
report the resolved ids. `prompts/ls-work.md` now instructs the agent to pass
`--covers` for notes a work covers (immediate resolution, replacing the manual
`/ls:pulse --resolve` for the promote case), including the package flow.

Files: `src/core/schemas.ts`, `src/commands/new.ts`, `prompts/ls-work.md`, and new
`test/cli/new-covers.test.ts` (3 cases). `architecture.md` updated (the `covers`
field + the new loop touchpoint). `tsc` clean; suite 37/37.

## Notes
<!-- anything worth knowing for future work touching this area -->
- **Resolution is immediate at work creation**, not at `:done` (decided with the
  user). Trade-off: a later-abandoned work leaves its covered notes already resolved
  — re-add them with `litespec note add` if needed.
- Coverage judgement lives in the prompt (`ls-work.md`), never in the CLI — the CLI
  only resolves the explicit ids it's handed (deterministic-core-vs-judgement).
- `covers` rides into the promoted spec frontmatter on `:done`, so "this work was
  born to cover #N" survives even though the note itself is gone.
- Reminder: `litespec` runs from `dist/`, so a `src` CLI change isn't live until
  `npm run build`. `:go` builds; the vitest suite tests `src` directly.
