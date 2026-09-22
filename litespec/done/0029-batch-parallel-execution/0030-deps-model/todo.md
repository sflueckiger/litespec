## Agent tasks

- [ ] `src/core/schemas.ts` — add `deps: z.array(z.string()).optional()` to
      `WorkFrontmatter` (after `order`, before `desc`)
- [ ] `src/core/wave-groups.ts` — new file: export `waveGroups(children:
      WorkEntry[]): string[][]` using Kahn's BFS; throw on cycle with message
      `Dependency cycle detected: <ids>`
- [ ] `src/commands/wave-groups.ts` — new file: `registerWaveGroupsCommand(program)`:
      `litespec wave-groups <pkg>` — discovers package children, calls
      `waveGroups`, emits `{ waves: string[][] }` via `emit(ctx, ...)`
- [ ] `src/commands/new.ts` — add `--deps <ids>` to `new work` subcommand:
      parse comma-separated ids, validate each is a sibling id in the package dir,
      write `deps` field to frontmatter (omit if empty)
- [ ] `src/cli/index.ts` — import and register `registerWaveGroupsCommand`
- [ ] `test/core/wave-groups.test.ts` — new file, vitest:
      - linear chain (A→B→C) → 3 waves, one each
      - independent children → all in wave 0
      - diamond (A→B, A→C, B→D, C→D) → 3 waves: [A], [B,C], [D]
      - cycle → throws "Dependency cycle detected"
      - empty children list → returns `[]`
- [ ] `test/cli/new-deps.test.ts` — new file, vitest:
      - `--deps` without `--package` → throws error
      - `--deps` with unknown sibling id → throws error
      - `--deps` with valid sibling → writes `deps:` field to brief.md frontmatter
- [ ] Run `npm test` — all pass

## Human tasks

- [ ] Verify `litespec new work "foo" --package <pkg> --deps <existing-child-id>`
      writes correct frontmatter (check with `cat wip/<pkg>/<id>/brief.md`)

## Test coverage note
`guardrails.unit` is on — tests added in `test/core/wave-groups.test.ts` and
`test/cli/new-deps.test.ts` (vitest, matching the framework in `doc/testing.md`).
