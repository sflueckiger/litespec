---
id: 0039-ls-backfill-skill
title: '/ls:backfill skill'
type: feature
status: done
apps:
  - prompts
package: 0037-brownfield-backfill
order: 2
desc: >-
  /ls:backfill surveys the codebase, proposes a feature list for approval, then
  creates minimal done specs (summary prose + key files) via litespec backfill.
---
## Summary
Created `prompts/ls-backfill.md` — a 5-step skill: (1) survey codebase once,
(2) check existing scopefile coverage, (3) propose feature list with ids/titles/
apps/descs and wait for explicit approval, (4) for each approved feature call
`litespec backfill` + fill `## Summary` and `## Key files` in the spec, (5)
report coverage and suggest `/ls:pulse`. Includes a note clarifying that
backfilled specs are reference records, not delivery records.

## Notes
- The approval gate (step 3) is the key safety mechanism — the skill never starts
  creating specs until the user has trimmed the proposed list. This prevents
  over-backfilling (too fine granularity) or wrong categorisation.
