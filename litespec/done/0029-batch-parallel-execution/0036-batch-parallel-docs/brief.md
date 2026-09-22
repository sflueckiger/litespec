---
id: 0036-batch-parallel-docs
title: User-facing batch/parallel execution guide
type: feature
status: implemented
apps:
  - shared
package: 0029-batch-parallel-execution
order: 7
desc: >-
  A user-facing guide explaining the batch/parallel execution feature — deps:
  model, wave execution, coordinator merge — plus architecture.md updates.
---
## Why
The batch/parallel feature introduces several new concepts (`deps:`, waves,
worktrees, coordinator, two-phase lifecycle) and two new entry points
(`ls:next --auto <pkg>`, `ls:go --auto <pkg>`). Without a guide, users can't
discover the feature or understand the mental model, especially the coordinator
halt behaviour (what it means, what to do when it fires).

## What
A new `litespec/doc/batch-execution.md` covering:
- **What it does** — one paragraph, the problem it solves
- **The deps: model** — frontmatter field, `--deps` flag, wave diagram
- **Running a batch** — `ls:next --auto <pkg>` for design, review gate,
  `ls:go --auto <pkg>` for implementation
- **Parallel execution** — how waves work, what worktrees are, worker output
  format (`[<id>] ...` prefix)
- **Coordinator merge** — optimistic auto-resolve, when it halts and why,
  what the user sees and what they do (`resume` / `abort`)
- **Worked example** — end-to-end run of a 3-child package with one dependency

Plus updates to `litespec/doc/architecture.md`:
- Batch execution subsystem section (wave engine, coordinator, headless registry)
- Updated ls:next / ls:go entries to mention `--auto <pkg>`
