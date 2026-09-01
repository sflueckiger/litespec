---
id: 0007-package-aware-scopefile
title: Package-aware scopefile rendering
type: feature
status: implemented
apps:
  - cli
desc: >-
  Render packages as first-class containers so the index shows the hierarchy and
  no ids look "missing".
---
## Why
The scopefile flattens the package hierarchy: a done package-child's spec is
promoted to the flat Implemented list, while its package sits in In-flight — so
they're divorced, and the package id looks "missing" between done works (we have
0001, 0002, 0004 done; 0003 is a package that appears nowhere in Implemented, and
0004 appears orphaned from it). Once a package fully completes it vanishes entirely
(packages have no spec). The index is losing the package relationship.

## What
The scopefile represents packages as first-class containers, so every id appears
where it belongs and nothing looks missing:
- standalone works go to Implemented / In-flight as today;
- **packages render once, self-describing**, listing *all* their children (done +
  in-flight) with per-child status and an `n/m done` progress indicator;
- done children appear under their package (via each spec's `package` frontmatter),
  not orphaned in the flat list.
No renumbering; purely a rendering/discovery change. Covered by new vitest tests.
