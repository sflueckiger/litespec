---
id: 0010-fix-package-archival-merge-move
title: 'Fix package archival: merge-move instead of dir rename'
type: bug
status: done
apps:
  - cli
desc: >-
  Finalising a package's last child fails with ENOTEMPTY — archive by
  merge-moving into the existing done/<pkg>/ instead of a bulk dir rename.
---
## Summary
Fixed the `ENOTEMPTY` failure when finalising a package's last child. Root cause:
`done/<pkg>/` is created in `done.ts` step 3 when the first child is archived, so the
step-4 bulk `fs.renameSync(wipParent, pkgTarget)` always targeted an existing dir.
Extracted the archival into `src/core/archive.ts` →
`archivePackageIfEmptied(root, childLocation)`, which **merge-moves** the package's
own files (e.g. `package.md`) into the existing `done/<pkg>/` and `rmdir`s the
emptied `wip/<pkg>/`, preserving already-archived children; returns the package
target path or `null`. `src/commands/done.ts` step 4 is now a one-line call (logic in
`core/`, thin command — cli convention). Regression + two negative cases in
`test/core/archive.test.ts` (17 tests green).

## Notes
- Single (non-package) work archival was untouched — still `done.ts` step 3.
- This bug was first hit finalising 0006; that package (0003) was recovered manually
  before the fix. Any future package now archives cleanly through this code path.
