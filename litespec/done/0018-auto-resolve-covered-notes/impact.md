## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

Give `litespec new work` a `--covers <ids>` option that resolves the listed backlog
notes as the work is created, and records the linkage on the work's frontmatter for
provenance. `/ls:work` supplies the ids (the judgement of what the work covers).

**`src/core/schemas.ts`** — add an optional field to `WorkFrontmatter`:
`covers: z.array(z.number().int()).optional()`. Backward-compatible (optional;
`writeFrontmatter` prunes `undefined`, so existing works are unaffected). It rides
along into the promoted spec on `:done`, giving a durable "born to cover #N" record.

**`src/commands/new.ts`** (the `work` subcommand action):
- Add `.option('--covers <ids>', 'comma-separated backlog note #ids this work covers (resolved now)', '')`.
- Parse to numbers: `const covers = opts.covers.split(',').map((s) => parseInt(s.trim(), 10)).filter((n) => !Number.isNaN(n))`.
- **Validate up front** (before any filesystem mutation): if `covers.length`, read
  `readNotes(root)` and throw `No note(s) found: <ids>` naming any id not present —
  so a bad id fails cleanly without half-creating.
- Pass `covers: covers.length ? covers : undefined` into `WorkFrontmatter.parse({...})`.
- After the brief is written and `writeScopefile(root)` runs, resolve each:
  `const resolved = covers.map((id) => resolveNote(root, id))` (import `readNotes`,
  `resolveNote` from `../core/notes.js`).
- Extend the `emit(...)` payload: human line appends `\n  resolved notes: #a, #b`
  when any; JSON object gains `covers: covers` (the resolved ids). Unchanged when
  `--covers` is absent.

**`prompts/ls-work.md`** — in step 3 (and note it applies to the package flow too),
add a short instruction: when the work is promoted from / addresses open backlog
notes, pass `--covers <ids>` so those notes are **resolved immediately** as the work
is created (identify them from `litespec note list`); mention this replaces the manual
`/ls:pulse --resolve` reconciliation for the promote case. Keep the context-budget
note intact.

**Build note:** `litespec` runs from `dist/`, so `:go` must `npm run build` for the
option to be live (same as any CLI change); guardrail `npm test` covers behaviour via
`src`.

## Conventions followed
<!-- cite which doc/conventions/<app> + architecture.md rules each design choice
     honours (":check" #2 verifies this is present and accurate) -->
- **cli/conventions.md → Structure**: logic stays in `core/` — reuse
  `notes.ts` (`readNotes`/`resolveNote`) and the `schemas.ts` zod source of truth;
  `new.ts` stays a thin arg-parse-then-call-core wrapper.
- **cli/conventions.md → Patterns (Zod schemas / Dual output)**: `covers` is added to
  the `WorkFrontmatter` zod schema (single source of truth); the command keeps the
  `emit`/`ctxOf` dual-output contract (human + JSON both report resolved ids).
- **cli/conventions.md → Frontmatter helpers**: metadata I/O stays via
  `writeFrontmatter` (which prunes `undefined`, keeping `covers` absent when unused).
- **architecture.md → Interactions / deterministic-core-vs-judgement**: the CLI does
  the deterministic mechanic (resolve + record); `prompts/ls-work.md` carries the
  judgement (which notes are covered) — the load-bearing split.
- **testing.md → What to test where (`src/cli/*`, `src/commands/*`)**: command
  behaviour tested against a temp root via `runCli`; prompts are validated by review
  (not unit-tested).

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **Don't resolve at `:done`.** Decided with the user: resolution is immediate at
  brief conclusion (work-creation), accepting that an abandoned work leaves its notes
  resolved. So no change to `commands/done.ts`.
- **Don't infer coverage in the CLI.** "Which notes does this work cover?" is
  judgement — it lives in `prompts/ls-work.md`, which passes explicit ids. The CLI
  never guesses.
- **Don't add a `note resolve --from-work` or a separate command** — folding it into
  `new work --covers` keeps promote-and-clear a single act (the whole point).
- **Don't half-create on a bad id** — validate all ids exist before writing anything.
- **Don't render `covers` in the scopefile** — it's provenance metadata, not index
  material; `scopefile.ts` is untouched.

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- **EDIT** `src/core/schemas.ts` — add optional `covers: z.array(z.number().int())`
  to `WorkFrontmatter`.
- **EDIT** `src/commands/new.ts` — `--covers` option on `work`: parse, validate,
  record on frontmatter, resolve notes, report resolved ids. Import `readNotes`,
  `resolveNote` from `../core/notes.js`.
- **EDIT** `prompts/ls-work.md` — instruct passing `--covers <ids>` for covered
  notes (immediate resolution).
- **ADD** `test/cli/new-covers.test.ts` — command-level tests (drive `runCli`).
