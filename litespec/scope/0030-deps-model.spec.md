---
id: 0030-deps-model
title: 'deps: frontmatter + wave enumeration'
type: feature
status: done
apps:
  - cli
package: 0029-batch-parallel-execution
order: 1
desc: >-
  Add a deps: frontmatter field to work specs and a waveGroups() core function
  that topologically sorts package children into parallel execution waves.
---
## Summary
Added `deps: z.array(z.string()).optional()` to `WorkFrontmatter` (schemas.ts).
Added `--deps <ids>` to `litespec new work` with validation: requires `--package`,
and each id must be an existing sibling directory in the package. Added
`src/core/wave-groups.ts` with `waveGroups(children: WorkEntry[]): string[][]`
(Kahn's BFS, cycle detection). Added `src/commands/wave-groups.ts` with
`registerWaveGroupsCommand` — `litespec wave-groups <pkg>` emits `{ waves }`.
Registered in `cli/index.ts`. 8 new tests (5 core, 3 cli).

## Notes
- `waveGroups` takes `WorkEntry[]` — caller discovers; the function is pure.
- Deps are package-scoped by convention; cross-package deps are silently skipped
  (no error) since the function only sees one package's children at a time.
- Sibling validation in `new.ts` compares directory names, not brief frontmatter
  ids — faster and works even before a brief is written.
