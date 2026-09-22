## How

### Schema — `src/core/schemas.ts`
Add `deps: z.array(z.string()).optional()` to `WorkFrontmatter`. This records
the sibling work ids this work depends on (e.g. `['0030-deps-model']`). Field is
optional; absent = no deps = can run in wave 0.

### CLI — `src/commands/new.ts` (`litespec new work`)
Add `--deps <ids>` option (comma-separated). In the action:
1. If `--deps` is given without `--package`, throw `--deps requires --package`.
2. Parse the ids, strip whitespace.
3. After the package directory is verified to exist, scan the package dir for
   existing sibling brief.md files and collect their `id` fields.
4. Any dep id not found in that sibling set → throw
   `Unknown dep(s): <ids> — must be sibling works in package <pkg>`.
5. Write `deps` into the frontmatter alongside the other fields.

### Core — `src/core/wave-groups.ts` (new file)
Export `waveGroups(children: WorkEntry[]): string[][]`:
- Input: ordered `WorkEntry[]` for a package (from `discover`).
- Output: `string[][]` — each inner array is one wave (ids that can run
  concurrently). Wave 0 = children with no deps (or deps all resolved). Wave N =
  children whose deps are all in waves 0..N-1.
- Algorithm: Kahn's algorithm on the dep graph (BFS level-by-level).
- Cycle detection: if after BFS some nodes remain unscheduled, throw
  `Dependency cycle detected in package <pkg>: <ids>`.
- Children with no `deps` field are treated as having an empty dep list.

The function takes `WorkEntry[]` not a package id — caller does the discover. A
thin CLI wrapper `litespec wave-groups <pkg>` in `src/commands/wave-groups.ts`
calls `discover` → finds the package → calls `waveGroups` → emits JSON (for
the wave dispatcher to consume).

## How not

- **Don't encode wave logic in the schema validator** — `waveGroups` runs at
  execution time; the schema just persists the declared deps. Cycle detection
  is a runtime concern, not a parse concern.
- **Don't accept cross-package deps** — `deps:` is package-scoped. Cross-package
  ordering is expressed via `order:` which already exists.
- **Don't add deps validation to `discover`** — `discover` reads raw frontmatter;
  validation is the caller's job.

## Conventions followed

- **Zod schema as single source of truth** (cli conventions: "Zod schemas are the
  single source of truth for frontmatter/config types + validation") — `deps:`
  field added to `WorkFrontmatter` with `z.array(z.string()).optional()`.
- **Pure function in `core/`** (cli conventions: "prefer pure functions in
  `core/` and thin command wrappers in `commands/`") — `waveGroups` takes
  `WorkEntry[]` and returns `string[][]`; no FS I/O.
- **`registerXCommand` per command** (cli conventions) — new `wave-groups`
  command follows `registerWaveGroupsCommand(program)` pattern.
- **Dual output** (cli conventions) — `wave-groups` command uses `emit(ctx, ...)`.
- **Frontmatter helpers** (cli conventions) — `deps` written via `writeFrontmatter`.

## Files to touch

1. `src/core/schemas.ts` — add `deps` field to `WorkFrontmatter`
2. `src/commands/new.ts` — add `--deps` option + validation + write to frontmatter
3. `src/core/wave-groups.ts` — new file: `waveGroups(children: WorkEntry[]): string[][]`
4. `src/commands/wave-groups.ts` — new file: `registerWaveGroupsCommand(program)`
5. `src/cli/index.ts` — register `registerWaveGroupsCommand`
6. `test/core/wave-groups.test.ts` — new file: unit tests for `waveGroups`
7. `test/cli/new-deps.test.ts` — new file: `litespec new work --deps` validation tests
