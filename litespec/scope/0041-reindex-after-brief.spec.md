---
id: 0041-reindex-after-brief
title: Re-run litespec index after brief desc is written
type: bug
status: done
apps:
  - prompts
desc: >-
  Fix new works showing 'no description' in the scopefile by reindexing after
  the agent writes the brief desc.
covers:
  - 6
---
## Summary
Added `litespec index` calls to two places in `prompts/ls-work.md`: after
setting `desc:` in step 3 (single work), and after batch-writing all child
briefs in step 4 (package). Each addition is one inline sentence with a
parenthetical explaining why the second reindex is needed.

## Notes
- The root cause is in `src/commands/new.ts`: `writeScopefile` is called before
  the agent has written the brief. A CLI-side fix would require the agent to
  trigger reindexing regardless, so the prompt fix is the right layer.
- The same `litespec index` call at the end of `/ls:work` was already in use
  informally (e.g. when creating packages) — this makes it explicit and
  consistent.
