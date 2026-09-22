---
id: 0035-parallel-prompt-wiring
title: 'Wire parallel waves + coordinator into ls:go --auto <pkg>'
type: feature
status: implemented
apps:
  - prompts
package: 0029-batch-parallel-execution
order: 6
desc: >-
  Extend ls:go --auto <pkg> to dispatch multi-child waves via the worktree
  engine and invoke the coordinator after each wave instead of running
  sequentially.
---
## Why
Works 0033 and 0034 provide the parallel engine and coordinator merge as callable
CLI primitives, but nothing connects them to the `ls:go --auto` skill loop.
Without this wiring, parallel execution exists in code but is unreachable from
the workflow a user actually runs. The prompt is the entry point — it must
explicitly choose the parallel path when a wave has >1 independent child.

## What
Update `prompts/ls-go.md` (`ls:go --auto <pkg>` section):
1. Enumerate waves via `waveGroups(<pkg>)`.
2. Single-child wave → run inline sequentially (no worktree overhead).
3. Multi-child wave → dispatch via `litespec wave-run <workIds> --agent <id>`
   (the worktree engine), streaming prefixed worker output.
4. After each multi-child wave → invoke the coordinator
   (`litespec coordinator-merge <branches>`) to merge worker branches.
5. On coordinator `halt` → surface the conflict report, wait for user guidance,
   then `resume` or `abort`.
6. Continue to next wave once current wave's merge is clean.

Also update `prompts/ls-next.md` to document the `--auto <pkg>` entry point and
its two-phase structure (design-all → review gate → implement-all).

Prompt-only work — no new `src/` files; wires existing CLI primitives through
skill instructions.
