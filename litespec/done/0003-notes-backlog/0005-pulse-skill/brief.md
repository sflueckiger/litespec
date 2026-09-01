---
id: 0005-pulse-skill
title: '/ls:pulse recall skill'
type: feature
status: implemented
apps:
  - prompts
package: 0003-notes-backlog
order: 2
desc: >-
  A recall skill that shows where the project stands plus the backlog, so notes
  aren't write-only.
---
## Why
A backlog nobody reads is useless — the exact anti-pattern litespec fights. Recall
must be a deliberate, easy action, not buried.

## What
`prompts/ls-pulse.md` (installed as `/ls:pulse`): reads `scope/scopefile.md` +
`litespec/notes.md` (cheap, index-level) and reports, at a glance:
- what's in flight (works/packages + statuses),
- the top of the backlog (follow-ups/ideas/inputs/questions),
- a nudge toward the obvious next action (promote a note via `/ls:work`, or
  `/ls:next`).
Context budget: scopefile + notes.md only. No full specs, no code.
