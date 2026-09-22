---
id: 0031-package-batch-sequential
title: 'Two-phase batch backbone (sequential, DAG-ordered)'
type: feature
status: done
apps:
  - cli
  - prompts
package: 0029-batch-parallel-execution
order: 2
desc: >-
  ls:next --auto <pkg> and ls:go --auto <pkg> drive a full package lifecycle
  automatically — design-all first, then implement-all — with a human review
  gate between the two phases.
---
## Summary
Added `litespec package-status <pkg>` CLI command (`src/commands/package-status.ts`,
registered in `cli/index.ts`) — discovers a package's children, sorts by `order`,
emits `{ children: [{id, title, status, order}] }`. Added `## --auto <pkg>`
sections to both `prompts/ls-next.md` (design phase: wave-by-wave brief→check,
review gate with inline impact/todo, halt before `:go`) and `prompts/ls-go.md`
(impl phase: wave-by-wave go→done, single atomic dispatch step for 0035 to
upgrade to parallel). 3 new tests in `test/cli/package-status.test.ts`.

## Notes
- The wave dispatch step in `ls-go.md` was written as a single atomic paragraph
  specifically so 0035 can swap in `wave-run` + `coordinator-merge` for multi-child
  waves without restructuring the surrounding text.
- `ls-next --auto <pkg>` is design-phase only (never triggers `:go`) — same rule
  as single-work `--auto`.
