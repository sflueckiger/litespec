---
id: 0030-deps-model
title: 'deps: frontmatter + wave enumeration'
type: feature
status: implemented
apps:
  - cli
package: 0029-batch-parallel-execution
order: 1
desc: >-
  Add a deps: frontmatter field to work specs and a waveGroups() core function
  that topologically sorts package children into parallel execution waves.
---
## Why
Works in a package have no machine-readable dependency ordering beyond a loose
`order:` integer. To run children in parallel waves, the batch engine needs to
know which works can run concurrently and which must wait for predecessors.
Without explicit `deps:`, every child must be serialised even when independent —
defeating the whole point of parallel execution.

## What
A `deps:` frontmatter field (list of sibling work ids) on work specs, a
`--deps <ids>` flag on `litespec new work`, validation that all referenced deps
are siblings in the same package, and a `waveGroups(packageId): string[][]` core
function that topologically sorts children into ordered waves. Wave N contains
exactly the children whose deps are all in waves 0..N-1 — children with no deps
land in wave 0 and run fully in parallel. The function detects cycles and throws
a clear error. This is the dependency model the rest of the package builds on.
