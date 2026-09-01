## Agent tasks
- [x] `src/core/templates.ts`: add `NOTES_MD` scaffold (title + 4 empty sections).
- [x] `src/core/paths.ts`: add `notes` to `Root` + `toRoot`.
- [x] `src/core/notes.ts` (new): `readNotes`, `addNote`, `resolveNote`, render; section+regex parser; id = max `#id`+1; create from `NOTES_MD` if missing.
- [x] `src/commands/note.ts` (new): `registerNoteCommand` with `add`/`list`/`resolve`, `--kind`, `--from`, `--json` via `emit`/`ctxOf`.
- [x] `src/commands/scaffold.ts`: create `notes.md` on scaffold.
- [x] `src/cli/index.ts`: register the note command.
- [x] Build (`npm run build`) clean.

## Coverage tasks (unit guardrail: vitest — per doc/testing.md)
- [x] `test/core/notes.test.ts` (new): add→list round-trip; id increments; `--kind` routes to correct section; resolve removes; resolve-missing errors; notes.md auto-created. Temp-dir root.
- [x] `test/core/frontmatter.test.ts` (new): round-trip + undefined-pruning cases.
- [x] `npm test` green (establishes the suite; retires the "no test suite" follow-up).

## Human tasks
- [ ] Review the notes.md structure + `litespec note` UX.
- [ ] Confirm you're happy resolved entries are removed (not kept as `- [x]`).
