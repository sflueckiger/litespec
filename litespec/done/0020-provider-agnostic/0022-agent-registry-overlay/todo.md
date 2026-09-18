## Agent tasks
- [x] Create `src/core/agents.ts`:
  - [x] `AgentTarget` interface: `id`, `commandDir` (relative), `installedName(promptFile)=>string`, `render(canonical)=>string`, `note`.
  - [x] `AGENTS` registry with the `claude` entry: `commandDir: '.claude/commands/ls'`, `installedName: f => f.replace(/^ls-/, '')`, `render: c => c` (identity), `note: 'Invoke as /ls:<name> in Claude Code.'`.
  - [x] `getAgent(id)` → returns entry, else throws `Unknown agent "<id>". Supported: <knownAgentIds().join(', ')>`.
  - [x] `knownAgentIds()` → `Object.keys(AGENTS)`.
- [x] Refactor `src/commands/install.ts`:
  - [x] Remove the local `Target` interface + `TARGETS` map; import `getAgent`, `knownAgentIds` from `../core/agents.js`.
  - [x] Keep `packagePromptsDir()`.
  - [x] Resolve `const agent = getAgent(opts.agent)` (still single `--agent`, default `claude`).
  - [x] For each `ls-*.md` prompt: read content, write `agent.render(content)` to `path.join(project, agent.commandDir, agent.installedName(file))` (mkdir recursive + writeFile; drop `copyFileSync`).
  - [x] `--agent` help text uses `knownAgentIds().join(', ')`; emit still uses `agent.note`.
- [x] Add `test/core/agents.test.ts` (`vitest`): `getAgent('claude')` returns entry; `getAgent('nope')` throws `/Unknown agent/`; `knownAgentIds()` includes `claude`; `installedName('ls-work.md') === 'work.md'`; `render(x) === x`.
- [x] Add `test/cli/install.test.ts` (mirror `test/cli/new-covers.test.ts` harness): `install` writes `.claude/commands/ls/<name>.md` whose content equals canonical `prompts/ls-<name>.md`; `install --agent nope` throws `/Unknown agent/` and writes nothing.
- [x] Run `litespec guardrails`; make `unit` pass. Confirm Claude install output is unchanged vs before the refactor.

## Human tasks
- [x] None. (Unit-testable refactor; Claude behaviour asserted identical by tests.)
