---
id: 0032-headless-agent-registry
title: Headless-run capability per agent registry entry
type: feature
status: done
apps:
  - cli
package: 0029-batch-parallel-execution
order: 3
desc: >-
  Add a headlessRun field to each AgentTarget in the registry so the parallel
  engine can spawn each agent as a headless subprocess, plus a litespec
  run-headless plumbing command.
---
## Summary
Added `headlessRun: (prompt: string) => string[]` to the `AgentTarget` interface
and both registry entries: `claude → ['claude', '-p', prompt]`, `codex → ['codex',
'exec', prompt]`. Added `src/commands/run-headless.ts` (`registerRunHeadlessCommand`)
— `litespec run-headless <agent-id> <prompt>` looks up the agent, calls
`headlessRun`, spawns with `spawnSync(stdio: 'inherit')`, exits with child's status
code. Registered in `cli/index.ts`. 2 new tests in `test/core/agents.test.ts`, 3
new tests in `test/cli/run-headless.test.ts`.

## Notes
- `run-headless` is a **plumbing command** — meant for the wave engine, not users.
  It's deliberately simple: no `emit`, just pass-through stdio + exit code.
- The wave engine (0033) will spawn `litespec run-headless <agent> <prompt>` with
  `cwd` set to the worktree dir, not via `headlessRun` directly. This keeps the
  spawn cwd concern out of the registry.
