## How

### Core — `src/core/agents.ts`
Add `headlessRun` to the `AgentTarget` interface:

```typescript
/** Return the argv array to spawn this agent headlessly with a prompt string. */
headlessRun: (prompt: string) => string[];
```

Implementations in `AGENTS`:
- **claude**: `(prompt) => ['claude', '-p', prompt]`
- **codex**: `(prompt) => ['codex', 'exec', prompt]`

### Command — `src/commands/run-headless.ts` (new)
`litespec run-headless <agent-id> <prompt>` — looks up the agent via
`getAgent(agentId)`, calls `agent.headlessRun(prompt)` to get the argv,
spawns it with `spawnSync` (stdio inherited), and exits with the child's status
code. On unknown agent id → throws via `getAgent`.

Registers as `registerRunHeadlessCommand(program)`.

This command is a **plumbing** command — used by the wave engine as a subprocess
target, not by users directly. It keeps spawn logic in one place and makes
headless invocation testable without a live agent binary.

### CLI — `src/cli/index.ts`
Import and register `registerRunHeadlessCommand`.

## How not

- **Don't spawn the agent binary directly in the wave engine** — keeping spawn
  logic behind `litespec run-headless` means each agent's invocation pattern is
  in one place (the registry) rather than scattered across callers. It also lets
  tests exercise the command without needing a real agent binary installed.
- **Don't use `SpawnArgs` as a named type** — `string[]` is clear enough and
  matches the existing Node.js `spawnSync` signature directly.
- **Don't add a `cwd` param to `headlessRun`** — `run-headless` inherits its cwd
  from the shell; the worktree engine (0033) changes cwd via spawn options, not
  via `headlessRun`.

## Conventions followed

- **Agent registry as single source of truth** (architecture.md: "Adding an agent
  = adding an entry here") — `headlessRun` added to the `AgentTarget` interface
  and both existing entries, keeping all per-agent knowledge in `src/core/agents.ts`.
- **`registerXCommand(program)` per command** (cli conventions) — `registerRunHeadlessCommand`.
- **Pure function in `core/`** (cli conventions) — `headlessRun` is a pure
  method on the registry entry; the spawn side effect lives in the command.
- **Dual output** (cli conventions) — `run-headless` streams the child's
  stdio directly (inherited), so the normal `emit` pattern doesn't apply; the
  command exits with the child's status code instead.

## Files to touch

1. `src/core/agents.ts` — add `headlessRun: (prompt: string) => string[]` to
   `AgentTarget` interface and both `AGENTS` entries
2. `src/commands/run-headless.ts` — new file: `registerRunHeadlessCommand`
3. `src/cli/index.ts` — register `registerRunHeadlessCommand`
4. `test/core/agents.test.ts` — extend existing tests: assert `headlessRun`
   returns correct argv for claude and codex
5. `test/cli/run-headless.test.ts` — new file: vitest — unknown agent throws,
   valid agent builds correct argv (mock spawnSync to avoid needing a real binary)
