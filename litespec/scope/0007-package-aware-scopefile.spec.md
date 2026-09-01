---
id: 0007-package-aware-scopefile
title: Package-aware scopefile rendering
type: feature
status: done
apps:
  - cli
desc: >-
  Render packages as first-class containers so the index shows the hierarchy and
  no ids look "missing".
---
## Summary
The scopefile now renders packages as first-class containers, fixing the "missing
id" feeling:
- `discover.ts`: added `PackageManifest` + `listPackageManifests(root)` (scans wip/
  and done/ for `package.md`). `discover()`'s shape left unchanged.
- `scopefile.ts`: `buildPackageGroups(root, d)` unions wip children + scope specs
  (by `package` frontmatter) per package; `renderScopefile` rewritten to four
  buckets — Implemented (standalone specs), In flight (standalone wip), Packages
  (`📦 <title> (<id>) — n/m done` + per-child `✓`/`· status` + link), Archived count.
- `test/core/scopefile.test.ts`: covers the container, progress, done-child-nested,
  and empty-project cases.

Result: every id appears where it belongs; a package shows all children (done +
in-flight) with progress, and done children are no longer orphaned in the flat list.

## Notes
- Deliberately additive: `discover()` unchanged so `new`/`status`/`done`/`index`
  keep working; grouping lives in a sibling helper.
- A fully-completed package still shows in `## Packages` (as `m/m done`) — packages
  have no spec of their own, so this is now their only home in the index (by design).
- Fixed a stale code comment (`ls index` → `litespec index`) in scopefile.ts.
