---
id: 0041-reindex-after-brief
title: Re-run litespec index after brief desc is written
type: bug
status: implemented
apps:
  - prompts
desc: >-
  Fix new works showing 'no description' in the scopefile by reindexing after
  the agent writes the brief desc.
covers:
  - 6
---
## Why

`litespec new work` regenerates `scopefile.md` immediately on creation — before
the agent has a chance to fill in the `desc:` field in `brief.md`. As a result,
freshly created works always appear with an empty description in the index until
the agent or user manually runs `litespec index` again. This makes the scopefile
transiently misleading and the agent has to remember to reindex (it currently
doesn't).

## What

`ls:work` calls `litespec index` after writing the brief body and setting `desc:`
in the frontmatter, so the scopefile immediately reflects the correct description.
No surprises: the index is accurate as soon as the work is created.
