---
id: 0034-coordinator-merge
title: Optimistic coordinator merge with halt+escalate
type: feature
status: done
apps:
  - cli
  - prompts
package: 0029-batch-parallel-execution
order: 5
desc: >-
  A coordinator that merges parallel-worker branches back to main,
  auto-resolving simple conflicts and halting with a human-readable report on
  ambiguous or critical ones.
---
## Summary
Added `src/core/coordinator.ts` with `MergeOutcome`, `BranchMergeResult`,
`CoordinatorResult` types and `coordinatorMerge(branches, repoRoot)`. Strategy:
attempt `git merge --no-edit` → run guardrails → on regression `git reset --hard
HEAD~1` + halt. On conflict: retry with `-X ours` → on failure `git merge --abort`
+ halt. Empty branches skipped. Added `src/commands/coordinator-merge.ts`
(`registerCoordinatorMergeCommand` — `litespec coordinator-merge <branches...>`)
with human-readable halt report and recovery instructions. Added
`prompts/ls-coordinator.md`. Registered in `cli/index.ts`. 4 tests in
`test/core/coordinator.test.ts`.

## Notes
- The `-X ours` auto-resolve strategy accepts our branch's changes on conflict.
  This is correct for non-overlapping hunks but could silently discard a worker's
  change if it genuinely overlaps. The guardrail re-run after auto-resolve catches
  regressions but not semantic disagreements. Users who need finer control should
  halt and resolve manually.
- `git reset --hard HEAD~1` is used to revert a merged+failing commit. This
  assumes the commit immediately before the merge is the correct rollback target
  (true for a clean single-branch merge, but brittle if the user has already made
  local commits on top of the merge).
