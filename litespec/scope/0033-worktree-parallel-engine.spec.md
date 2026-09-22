---
id: 0033-worktree-parallel-engine
title: git worktree per independent child + wave dispatcher
type: feature
status: done
apps:
  - cli
package: 0029-batch-parallel-execution
order: 4
desc: >-
  Core engine that creates a git worktree per child, spawns headless agent
  workers concurrently within a wave, streams prefixed output, and tears down
  worktrees on completion.
---
## Summary
Added `src/core/wave-engine.ts` with `WaveResult` interface and `runWave(workIds,
agentId, repoRoot): Promise<WaveResult>`. Single-child fast-path uses `spawnSync`
inline (no worktree, `branches[id]=''`). Multi-child path: `mkdtempSync` + `git
worktree add` per child, concurrent `spawn` workers via `Promise.all`, `readline`
line-prefixing with `[<id>]`, `finally` cleanup via `git worktree remove --force`.
Added `src/commands/wave-run.ts` (`registerWaveRunCommand` — `litespec wave-run
--works <ids> --agent <id>`). Registered in `cli/index.ts`. 5 tests in
`test/core/wave-engine.test.ts` (mocking child_process + fs.mkdtempSync).

## Notes
- Branches created by `runWave` persist after the function returns — the
  coordinator (0034) merges them. Worktree dirs are removed; branches are not.
- The test mocks `node:child_process` and `node:fs` with `vi.mock`. The mock
  needs to use `importOriginal` for `node:fs` to preserve all other fs functions.
