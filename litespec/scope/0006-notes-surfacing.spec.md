---
id: 0006-notes-surfacing
title: 'auto-capture in :done + surface in :next/:ideate'
type: feature
status: done
apps:
  - prompts
package: 0003-notes-backlog
order: 3
desc: >-
  Wire the backlog into the loop so it captures and recalls automatically at the
  right moments.
---
## Summary
Wired the `notes.md` backlog into the workflow loop via two prompt edits (no code,
no CLI changes — relies on `litespec note` from 0004):
- `prompts/ls-done.md` — new **step 4** "Capture deferred follow-ups to the
  backlog": after finalising, offer to record *actionable, deferred* items
  (follow-ups/findings/ideas) via `litespec note add … --from <id>` instead of
  burying them in the spec's `## Notes`.
- `prompts/ls-next.md` — **step 2** now handles the empty frontier: when nothing is
  in flight, surface the backlog (`litespec note list`) and offer to promote an item
  into a work via `/ls:work` (pointer to `/ls:pulse`).
Both carry a `/ls:ideate` future marker; `/ls:ideate` itself is not built (tracked
as backlog idea #4). Convention recorded in architecture.md (Persistence):
actionable-deferred → backlog; spec `## Notes` → durable area-knowledge.

## Notes
- Frontier *detection* in `ls-next` was deliberately left untouched — it still reads
  the (post-0008, implemented-only) scopefile. **0009-scopefile-sections-by-status**
  owns fixing that source. The empty-frontier branch added here will start firing
  correctly once 0009 restores in-flight work to the index.
- Finalising this work surfaced a real CLI bug in package archival (dir `rename`
  fails with ENOTEMPTY when children were `done` individually); recovered manually
  and captured as a backlog follow-up. See notes.md.
