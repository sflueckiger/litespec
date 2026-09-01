## How
Follow the cli conventions: pure logic in `core/`, thin command wrapper in
`commands/`, `registerXCommand`, dual `--json` output, root resolution via `paths`.

**Data model — `src/core/notes.ts` (new).**
- `notes.md` layout: `# notes …` + fixed sections `## Follow-ups`, `## Ideas`,
  `## Inputs`, `## Questions`. Entries: `- [ ] #<id> <text> _(from: <origin>)_`.
- `KIND` map: `followup→Follow-ups`, `idea→Ideas`, `input→Inputs`, `question→Questions`.
- Functions (all take `root`): `readNotes()` → parse into `{kind,id,text,from}[]`;
  `addNote(kind,text,from)` → next id = max existing `#id`+1, append under the
  kind's section, create `notes.md` from template if missing; `resolveNote(id)` →
  remove that entry (git holds history); `renderNote(entry)` for output.
- Parsing: read the file, track current `## Section` heading, match entry lines
  with a regex capturing id/text/from. Keep it string-based (no new deps).

**Command — `src/commands/note.ts` (new).** `registerNoteCommand(program)` with:
- `note add <text> [--kind followup|idea|input|question] [--from <origin>]`
  (default kind `followup`, from `discussion`).
- `note list [--kind <k>]` — prints entries (grouped), `--json` = the array.
- `note resolve <id>` — removes entry `#id`; error if not found.
All emit via `emit`/`ctxOf`.

**Wiring & scaffolding.**
- `src/core/paths.ts`: add `notes: path.join(dir, 'notes.md')` to `Root`/`toRoot`.
- `src/core/templates.ts`: add `NOTES_MD` (the empty scaffold).
- `src/commands/scaffold.ts`: `writeIfMissing(root.notes, NOTES_MD, created)`.
- `src/cli/index.ts`: `registerNoteCommand(program)`.

**Tests — establish `test/` (vitest already configured).**
- `test/core/notes.test.ts`: add→list round-trip, id increments, `--kind`
  routing to sections, resolve removes, resolve-missing errors, notes.md created
  when absent. Use a temp dir (`fs.mkdtempSync`) as the root.
- `test/core/frontmatter.test.ts`: a couple of round-trip + undefined-pruning cases
  (cheap coverage of an existing core module).

## How not
- Do NOT use frontmatter/zod for entries — notes are freeform lines, not specs;
  a section+regex parser is simpler and keeps notes.md hand-editable.
- Do NOT keep resolved entries as `- [x]` (avoid cruft); remove them, git has history.
- Do NOT add a separate id counter file — derive next id from max `#id` in the file
  (same approach as work-id sequencing in `new`).
- Do NOT touch `scopefile`/`discover` — notes are independent of the spec index.

## Files to touch
- `src/core/notes.ts` — NEW (model + parse/add/list/resolve/render).
- `src/commands/note.ts` — NEW (`registerNoteCommand`).
- `src/core/paths.ts` — add `notes` to `Root` + `toRoot`.
- `src/core/templates.ts` — add `NOTES_MD`.
- `src/commands/scaffold.ts` — create `notes.md` on scaffold.
- `src/cli/index.ts` — register the command.
- `test/core/notes.test.ts` — NEW.
- `test/core/frontmatter.test.ts` — NEW.

## Conventions followed
- cli/Structure: logic in `core/notes.ts`, thin `commands/note.ts`. cli/Patterns:
  `registerNoteCommand`, `--json` via `emit`/`ctxOf`, paths via `paths.ts`, no
  shelling out. cli/Testing: vitest in `test/**` mirroring `src/`, temp-dir based
  (per doc/testing.md). architecture/Persistence: plain files, no new deps.
