## Agent tasks
- [x] `src/core/discover.ts`: add `PackageManifest` interface + `listPackageManifests(root)` scanning `wip/` and `done/` for `<dir>/package.md`.
- [x] `src/core/scopefile.ts`: add `PackageGroup` + `buildPackageGroups(root, d)` (union wip children + scope specs by package id; sort by order; done = layer scope).
- [x] `src/core/scopefile.ts`: rewrite `renderScopefile` to four buckets — Implemented (standalone specs), In flight (standalone wip), Packages (container + `n/m done` + per-child marker/link), Archived count.
- [x] Build clean; regenerate the repo scopefile (`litespec index`) and eyeball it.

## Coverage tasks (unit guardrail: vitest — per doc/testing.md)
- [x] `test/core/scopefile.test.ts` (new): temp root with a standalone spec, a package having one done child (spec) + one in-flight child (wip); assert output shows the package container, `1/2 done`, the done child under the package (not orphaned in Implemented), and the standalone spec in Implemented.
- [x] `npm test` green.

## Human tasks
- [ ] Eyeball the regenerated scopefile and confirm the "missing 0003" feeling is gone.
