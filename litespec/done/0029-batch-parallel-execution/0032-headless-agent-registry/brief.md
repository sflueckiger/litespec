---
id: 0032-headless-agent-registry
title: Headless-run capability per agent registry entry
type: feature
status: implemented
apps:
  - cli
package: 0029-batch-parallel-execution
order: 3
desc: >-
  Add a headlessRun field to each AgentTarget in the registry so the parallel
  engine can spawn each agent as a headless subprocess, plus a litespec
  run-headless plumbing command.
---
## Why
Parallel execution requires spawning agent workers headlessly — no interactive
terminal, output piped back to the coordinator. The agent registry currently only
knows how to install prompts; it has no concept of how to invoke an agent
programmatically. Without this, the worktree engine (0033) has no portable,
registry-aware way to dispatch work to a specific agent type.

## What
Add a `headlessRun(prompt: string): SpawnArgs` field to the `AgentTarget`
interface in `src/core/agents.ts`, with implementations for both existing entries:
- **claude**: `['claude', '-p', prompt]`
- **codex**: `['codex', 'exec', prompt]`

Also add a `litespec run-headless <agent-id> <prompt>` plumbing command
(`src/commands/run-headless.ts`) that looks up the registry entry, calls
`headlessRun`, spawns the subprocess, and streams its stdout/stderr. This makes
headless invocation testable in isolation and gives the worktree engine a stable
subprocess target — it spawns `litespec run-headless` rather than calling the
agent binary directly, keeping spawn logic in one place and behind a CLI
contract.
