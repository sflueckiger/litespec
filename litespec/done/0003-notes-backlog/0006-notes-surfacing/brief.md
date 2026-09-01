---
id: 0006-notes-surfacing
title: 'auto-capture in :done + surface in :next/:ideate'
type: feature
status: implemented
apps:
  - prompts
package: 0003-notes-backlog
order: 3
desc: >-
  Wire the backlog into the loop so it captures and recalls automatically at the
  right moments.
---
## Why
Capture + recall only pay off if they happen at the natural decision points,
without the user having to remember. Otherwise the backlog rots.

## What
Wire the existing prompts to the backlog:
- `prompts/ls-done.md`: after finalising, offer to record any follow-ups/findings
  into `notes.md` (`litespec note add --from <id>`) instead of burying them in the
  spec's Notes.
- `prompts/ls-next.md`: when nothing is in flight, surface the backlog and offer to
  promote an item into a work via `/ls:work`.
- (When `/ls:ideate` exists) feed captured ideas in and out. For now, note the
  intended hook so it isn't forgotten.
Prompts-only; no CLI changes (relies on `litespec note` from 0004).
