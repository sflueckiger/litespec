---
id: 0008-scopefile-implemented-only-flat-list
title: 'Scopefile: flat, implemented-only list'
type: feature
status: done
apps:
  - cli
desc: >-
  Scopefile becomes one flat, id-sorted list of implemented work only — packages
  inline (partial/complete), children annotated.
---
## Summary
Reworked the scopefile into a single flat, id-sorted list of **implemented work
only** (supersedes 0007's sectioned/progress rendering):
- standalone finished works: `- **<id>** <title> — <desc> ([spec])`;
- a package appears once it has ≥1 finished child, marked `partial implementation`
  or `complete` (links to package.md);
- finished children listed inline, annotated `part of <package-id>`.
Removed the In-flight and Archived sections and `n/m` progress. `scopefile.ts`:
added `location` to `PackageGroup`; rewrote `renderScopefile` around a flat
`Entry[]` sorted by id. Tests rewritten (14 total, green).

## Notes
- Philosophy sharpened: **scopefile = "what's implemented"; `/ls:pulse` = live
  state** (in-flight + backlog). The two no longer overlap.
- Follow-up captured in notes (#5): `:work` in-flight-duplicate detection now needs
  `/ls:pulse`/wip, since in-flight no longer appears in the index.
- `buildPackageGroups` retained (still computes done/total + children); only the
  rendering changed.
- brief-v2 (local design doc) still describes the old "scopefile refs wip/done" —
  outdated; not committed, low priority.
