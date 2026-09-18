## Agent tasks
- [x] `src/core/templates.ts`: replace `CONFIG_YAML` const with `configYaml(agents: string[]): string` — same template plus a trailing `agents:` block (`# Target agent(s)...\nagents:\n` + `agents.map(a => `  - ${a}`).join('\n')`).
- [x] `src/commands/scaffold.ts`: add `--agents <agents>` option (default `''`); `const agentList = opts.agents.split(',').map(s=>s.trim()).filter(Boolean)`; use `agentList.length ? agentList : ['claude']`; write config via `configYaml(agentList)` (swap `CONFIG_YAML` import → `configYaml`).
- [x] `src/commands/agents.ts` (new): `registerAgentsCommand(program)` → `agents` parent + `detect [dir]` subcommand; resolve `dir ?? process.cwd()`, call `detectAgents`, `emit(ctx, human, { detected })`.
- [x] `src/cli/index.ts`: import + call `registerAgentsCommand(program)` in `buildProgram` (before `addJsonEverywhere`).
- [x] `prompts/ls-onboard.md`: add an agent-selection step in both Mode A and Mode B (before Scaffold) — `litespec agents detect` → propose → confirm/override (supported list, multiple allowed; ask outright if none); change Scaffold to `litespec scaffold --apps <apps> --agents <confirmed>`; add `litespec install` to Close.
- [x] `test/cli/scaffold.test.ts` (new): `scaffold --agents claude,codex` → `readConfig(root).agents` === `['claude','codex']`; `scaffold` (no flag) → `['claude']`.
- [x] `test/cli/agents-detect.test.ts` (new): temp dir with `.claude/` → `agents detect --json` emits `{ detected: ['claude'] }`; empty dir → `{ detected: [] }` (capture stdout + `JSON.parse`).
- [x] Run `litespec guardrails`; make `unit` pass.

## Human tasks
- [ ] (Optional) Dogfood `/ls:onboard` in a scratch repo to confirm the detect→confirm→scaffold→install flow feels right end to end.
