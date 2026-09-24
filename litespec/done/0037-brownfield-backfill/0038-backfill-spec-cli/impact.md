## How

### New command — `src/commands/backfill.ts`

`registerBackfillCommand(program)` adds a `backfill` subcommand:

```
litespec backfill <id> --title <title> --apps <a,b> [--desc <desc>] [--type <type>]
```

Behaviour:
1. Resolve project root via `requireRoot()`.
2. Validate: `id` must match `/^\d{4}-[a-z0-9-]+$/`; `--title` required; `--apps`
   required (comma-separated, split to array); `--type` defaults to `feature`.
3. Compute `specPath = root.projectDir + '/litespec/scope/<id>.spec.md'`. Error if
   the file already exists.
4. Build frontmatter object: `{ id, title, type, status: 'done', apps, desc: desc ?? '' }`.
5. Write via `writeFrontmatter(specPath, fm, body)` where `body` is:
   ```
   ## Summary
   <!-- backfilled: describe what this feature does and why it exists -->

   ## Key files
   <!-- backfilled: list the load-bearing files for this feature -->
   ```
6. Call `buildIndex(root)` (imported from `core/scopefile.ts`) to regenerate.
7. Emit via `emit(ctx, human, data)`:
   - human: `Backfilled: <id>\n  spec -> litespec/scope/<id>.spec.md`
   - json: `{ id, specPath: 'litespec/scope/<id>.spec.md' }`

### `src/cli/index.ts`

Add import + `registerBackfillCommand(program)` alongside the other registrations.

## How not

- **Don't reuse `litespec new work` + `litespec done`** — `litespec done` runs
  guardrails and archives wip/ artifacts; neither step is appropriate for code that
  already exists with no wip/ lifecycle.
- **Don't write the spec body via `writeFrontmatter` body param as a complex
  template string** — keep the skeleton minimal; the skill fills it in with Edit.

## Conventions followed

- `registerXCommand(program)` per command (cli conventions: Naming).
- Dual output: `emit(ctx, human, data)` + `ctxOf(cmd)` (cli conventions: Patterns).
- `requireRoot()` for path resolution; never hard-code paths (cli conventions: Patterns).
- `writeFrontmatter` owns all `.md` metadata I/O (cli conventions: Patterns).
- `buildIndex` (already used by `new` and `done`) for scopefile regeneration
  (architecture: Interactions — CLI writes files + regenerates scopefile).

## Files to touch

1. `src/commands/backfill.ts` — new file: the command
2. `src/cli/index.ts` — register `registerBackfillCommand`
3. `test/cli/backfill.test.ts` — new file: command tests
