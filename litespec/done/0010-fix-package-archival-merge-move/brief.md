---
id: 0010-fix-package-archival-merge-move
title: 'Fix package archival: merge-move instead of dir rename'
type: bug
status: implemented
apps:
  - cli
desc: >-
  Finalising a package's last child fails with ENOTEMPTY — archive by
  merge-moving into the existing done/<pkg>/ instead of a bulk dir rename.
---
## Why
When the last child of a package is finalised, `litespec done` tries to archive the
package by renaming `wip/<pkg>/` → `done/<pkg>/`. But in the normal case the children
were each `done` individually, so `done/<pkg>/` already exists and is non-empty — the
rename fails with `ENOTEMPTY`, leaving the package half-archived (`package.md`
stranded in `wip/`, spec already promoted). Hit live finalising 0006 (backlog #6).

## What
Finalising a package's last child archives the package cleanly whether or not
`done/<pkg>/` already exists:
- the package's own file(s) (e.g. `package.md`) end up under `done/<pkg>/`,
- the emptied `wip/<pkg>/` directory is removed,
- existing already-archived children under `done/<pkg>/` are preserved,
- the scopefile regenerates showing the package `_complete_`.

Idempotent/robust to the individually-finalised-children case (the common path). No
change to how single (non-package) works archive. Covered by a vitest regression test
that finalises a package whose children were done one-by-one.
