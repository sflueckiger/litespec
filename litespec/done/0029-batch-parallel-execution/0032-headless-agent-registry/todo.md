## Agent tasks

- [ ] `src/core/agents.ts` — add `headlessRun: (prompt: string) => string[]` to
      `AgentTarget` interface; add implementations to both registry entries:
      `claude: (prompt) => ['claude', '-p', prompt]`,
      `codex: (prompt) => ['codex', 'exec', prompt]`
- [ ] `src/commands/run-headless.ts` — new file: `registerRunHeadlessCommand(program)`:
      `litespec run-headless <agent-id> <prompt>` — calls `getAgent(agentId)`,
      then `agent.headlessRun(prompt)`, then `spawnSync` with stdio inherited,
      exits with child's status code
- [ ] `src/cli/index.ts` — import and register `registerRunHeadlessCommand`
- [ ] `test/core/agents.test.ts` — add 2 new tests: assert
      `AGENTS.claude.headlessRun('hello')` → `['claude', '-p', 'hello']`
      and `AGENTS.codex.headlessRun('hello')` → `['codex', 'exec', 'hello']`
- [ ] `test/cli/run-headless.test.ts` — new file, vitest:
      - unknown agent id → process exits with non-zero or throws
      - valid agent id → mock spawnSync; assert it was called with the correct
        argv array from `headlessRun`
- [ ] Run `npm test` — all pass

## Human tasks

- [ ] Verify `litespec run-headless claude "test prompt"` spawns the claude
      binary (or fails cleanly if claude CLI is not installed)

## Test coverage note
`guardrails.unit` is on; apps: cli. New tests in `test/core/agents.test.ts`
(extending existing) and `test/cli/run-headless.test.ts` (new file). Prompt-only
exemption does not apply — this work has src/ changes.
