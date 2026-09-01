---
id: 0005-pulse-skill
title: '/ls:pulse recall skill'
type: feature
status: done
apps:
  - prompts
package: 0003-notes-backlog
order: 2
desc: >-
  A recall skill that shows where the project stands plus the backlog, so notes
  aren't write-only.
---
## Summary
Added `prompts/ls-pulse.md`, installed as `/ls:pulse` — a read-only recall skill.
It reports where the project stands at a glance: **in-flight** work (id/title/status,
packages showing their next unfinished child by `order`) read from
`litespec/wip/**/brief.md` frontmatter, plus the top of the **backlog** from
`litespec note list --json`, then nudges one obvious next action (`/ls:work` to
promote a note, or `/ls:next`). Mirrors existing prompt house style (frontmatter +
`## Context budget` + numbered `## Steps`); mechanics via the CLI, judgement in the
prompt. Prompts-only — no code, no CLI changes; validated by review + dogfooding.

## Notes
- In-flight is read from `wip/` because the scopefile is currently implemented-only
  (0008). **0009-scopefile-sections-by-status** reverses that — once it lands, the
  scopefile will show in-flight work again, so `ls-pulse.md` step 1 should be
  updated to read in-flight from the scopefile (single source) instead of crawling
  `wip/`. Backlog note #5 tracks the same in-flight-source question; 0009 should own
  the pulse update.
- The notes parking lot is deliberately NOT inlined by design elsewhere; pulse only
  surfaces the *top* of each section to keep recall cheap.
