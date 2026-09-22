---
id: 0033-worktree-parallel-engine
title: git worktree per independent child + wave dispatcher
type: feature
status: implemented
apps:
  - cli
package: 0029-batch-parallel-execution
order: 4
desc: >-
  Core engine that creates a git worktree per child, spawns headless agent
  workers concurrently within a wave, streams prefixed output, and tears down
  worktrees on completion.
---
## Why
Independent children in the same wave share the same working tree — concurrent
edits would collide. True parallel execution requires isolation: each child needs
its own file state. git worktrees provide lightweight checkouts of the same repo
into separate directories, each on its own branch, without full clones.

## What
A `runWave(workIds: string[], agentId: string): WaveResult` core function
(`src/core/wave-engine.ts`) that:
1. Creates `git worktree add <tmp-dir> -b <child-branch>` per child.
2. Spawns `litespec run-headless <agentId> <prompt>` per worktree, all
   concurrently.
3. Streams each worker's stdout/stderr prefixed with the child id
   (e.g. `[0033] ...`).
4. Waits for all workers; collects exit codes + outputs.
5. Cleans up worktrees (`git worktree remove --force`), leaving the per-child
   branches for the coordinator to merge.
6. Returns `{ succeeded: string[], failed: string[], branches: Record<string, string> }`.

Runs one wave at a time; within a wave all workers run concurrently. Single-child
waves skip the worktree setup entirely and run inline (no overhead for sequential
children). The function is agent-agnostic — the caller passes the agent id.
