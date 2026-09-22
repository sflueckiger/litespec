---
id: 0036-batch-parallel-docs
title: User-facing batch/parallel execution guide
type: feature
status: done
apps:
  - shared
package: 0029-batch-parallel-execution
order: 7
desc: >-
  A user-facing guide explaining the batch/parallel execution feature — deps:
  model, wave execution, coordinator merge — plus architecture.md updates.
---
## Summary
Created `litespec/doc/batch-execution.md` (6 sections: What it does, The deps:
model with ASCII wave diagram, Running a batch — design phase, Running a batch —
implementation phase, Coordinator merge, Worked example). Updated
`litespec/doc/architecture.md`: extended the `src/commands/*` description to
include the 5 batch plumbing commands, and added a "## Batch execution subsystem"
paragraph linking to `batch-execution.md`.

## Notes
- The worked example uses placeholder ids (0099-0102) — these are illustrative;
  real ids are assigned by `litespec new`. This is fine for a guide.
- The `-X ours` auto-resolve caveat (silently drops a worker change on true
  overlap) is called out explicitly — readers need to know when manual review
  is the safer path.
