---
id: 0009-scopefile-sections-by-status
title: 'Scopefile: all work split into Backlog / Ready / In progress / Done'
type: change
status: implemented
apps:
  - cli
desc: >-
  Scopefile lists every work in four lifecycle sections (Backlog / Ready / In
  progress / Done) by status, so nothing looks missing and the frontier is visible
  at the index level.
---
## Why
0008 made the scopefile implemented-only. That was a mistake: in-flight work
vanished from the index, so `/ls:next`, `/ls:work` (duplicate detection) and the
reader lose the frontier at a glance and have to crawl `wip/` to see what exists
(see backlog note #5). The index should show *all* work, organised by lifecycle,
without drifting from frontmatter.

## What
The generated `scope/scopefile.md` lists every work item, grouped into three
status-driven sections:

- **Implemented** — `done` work (the landed result).
- **Ready** — `checked` work (design passed the gate, ready for `/ls:go`).
- **Backlog** — every other state (ideating / briefed / designed / implemented).

Each entry shows enough to orient (id, title/desc, and its status where useful);
packages still render as first-class containers with their children (preserve the
0007 hierarchy behaviour). The `notes.md` parking lot is NOT inlined here — the
scopefile may carry a one-line pointer to it, but the notes backlog stays its own
surface (recalled via `/ls:pulse`).

This supersedes 0008's implemented-only rendering.
