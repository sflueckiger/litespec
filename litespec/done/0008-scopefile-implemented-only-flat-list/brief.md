---
id: 0008-scopefile-implemented-only-flat-list
title: 'Scopefile: flat, implemented-only list'
type: feature
status: implemented
apps:
  - cli
desc: >-
  Scopefile becomes one flat, id-sorted list of implemented work only — packages
  inline (partial/complete), children annotated.
---
## Why
The current scopefile (0007) splits into Implemented / In-flight / Packages
sections and shows progress fractions. That's more structure than wanted, and it
mixes unfinished work into the index. The scopefile should be one thing: the index
of what's actually implemented. Live state (in-flight + backlog) belongs to
`/ls:pulse`, not here.

## What
A single flat, id-sorted list containing only implemented items:
- standalone finished works: `- <id> <title> — <desc> (→ spec)`;
- a package appears once it has ≥1 finished child, marked `partial implementation`
  until all children are done, then `complete` (→ package.md);
- finished child works listed inline, annotated `part of <package-id>` (→ spec).
No In-flight section, no Archived section, no `n/m` progress. Nothing unfinished
appears. Covered by updated vitest tests.
