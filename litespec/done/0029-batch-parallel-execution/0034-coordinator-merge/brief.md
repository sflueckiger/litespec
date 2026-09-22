---
id: 0034-coordinator-merge
title: Optimistic coordinator merge with halt+escalate
type: feature
status: implemented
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
## Why
After parallel children each implement in their own worktree branch, those
branches must be merged back. Without a coordinator, parallel execution produces N
isolated branches with no reconciliation step. Auto-merging everything blindly
risks silent corruption; always asking the user to merge defeats the automation
goal. The balance: optimistic auto-merge where safe, halt+ask when genuinely
ambiguous or risky.

## What
A `coordinatorMerge(branches: string[]): MergeResult` core function
(`src/core/coordinator.ts`) that sequentially merges worktree branches:

**Auto-resolve (continue):**
- Non-overlapping file changes → `git merge --no-edit`
- Same file, different non-adjacent hunks → accept both via diff3

**Halt+escalate (stop and report):**
- Overlapping logic (same function / same lines) → display both sides,
  wait for user guidance before continuing
- Guardrail regression after merge → revert the merge, report which check
  failed and the conflicting diff, wait for user decision
- Worker left a `TODO(coordinator-review):` marker → halt before merging
  that branch and surface the note

A `prompts/ls-coordinator.md` skill guides an agent-driven coordinator through
the merge loop — describing the escalation rules and output format. The core
function is also directly callable from the CLI engine so the wave dispatcher
can invoke it programmatically.
