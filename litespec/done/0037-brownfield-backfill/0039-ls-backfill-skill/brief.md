---
id: 0039-ls-backfill-skill
title: '/ls:backfill skill'
type: feature
status: implemented
apps:
  - prompts
package: 0037-brownfield-backfill
order: 2
desc: >-
  /ls:backfill surveys the codebase, proposes a feature list for approval, then
  creates minimal done specs (summary prose + key files) via litespec backfill.
---
## Why

Brownfield projects have implemented features the scopefile doesn't know about.
The AI re-proposes things that exist or misses context when planning new work.
There is no current skill to systematically backfill scope from reality.

## What

A `/ls:backfill` prompt skill that: (1) surveys the codebase once to identify
discrete features at the right granularity, (2) proposes a trimmed list for the
user to approve, (3) for each approved feature calls `litespec backfill` to
create the spec shell, then fills `## Summary` (short prose: what it does and
why) and `## Key files` (the load-bearing files to read for a deep dive).
After all specs are created, runs `litespec index` and reports the new scopefile
coverage.
