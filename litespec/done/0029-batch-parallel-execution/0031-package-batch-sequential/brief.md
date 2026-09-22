---
id: 0031-package-batch-sequential
title: 'Two-phase batch backbone (sequential, DAG-ordered)'
type: feature
status: implemented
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
## Why
The only way to advance a package today is manual: `ls:next`, `ls:go`, `ls:done`
per child, one at a time — 21 interactive prompts for a 7-child package. The
user wants full package spec & implementation in one go. This work builds the
sequential backbone (parallel dispatch is layered on in 0035).

## What
Two automated entry points for package-level execution:

**`ls:next --auto <pkg>`** — design phase:
Runs brief → impact → todo → check for all children in DAG wave order. Stops
on hard failures. Records soft human tasks and continues. After all children
reach `checked`, pauses for a **human review gate** — presents a summary of all
impact.md / todo.md files and waits for user approval before handing off to
the implementation phase.

**`ls:go --auto <pkg>`** — implement phase:
Runs go → done for all children in DAG wave order (or from the first unchecked
child if resuming after a partial run). Same stop/continue rules as the design
phase.

Both commands work sequentially within each wave at this stage (0035 upgrades
multi-child waves to parallel). Both stop cleanly on `:check` failure and report
which child failed and why before halting.
