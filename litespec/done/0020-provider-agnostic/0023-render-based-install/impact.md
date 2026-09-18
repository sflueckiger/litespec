## How
Generalise `src/commands/install.ts` from one agent to the set configured in
`litespec.yaml`, reusing the registry + `render` from 0022. The per-prompt
render-and-write loop is unchanged; it's now wrapped in a per-agent loop.

**Agent selection — new local helper in `install.ts`:**
```ts
function resolveAgents(flag: string | undefined, project: string): AgentTarget[] {
  let ids: string[];
  if (flag) {
    ids = flag.split(',').map((s) => s.trim()).filter(Boolean);
  } else {
    const root = findRoot(project);              // core/paths
    ids = root ? readConfig(root).agents : ['claude']; // no litespec project → today's default
  }
  if (ids.length === 0) {
    throw new Error(`No agents to install for. Set 'agents:' in litespec.yaml or pass --agent.`);
  }
  return ids.map(getAgent); // validates each; throws "Unknown agent ..." (fail-fast, writes nothing)
}
```
- Imports added: `findRoot` from `../core/paths.js`, `readConfig` from
  `../core/config.js`, and the `AgentTarget` type from `../core/agents.js`
  (alongside the existing `getAgent`/`knownAgentIds`).

**Rewire the action:**
- `--agent` becomes comma-separated with **no default** (so "absent" is
  distinguishable from an explicit value): help text
  `` `comma-separated target agents: ${knownAgentIds().join(', ')} (default: agents in litespec.yaml, else claude)` ``.
- Compute `const agents = resolveAgents(opts.agent, project)` **before** any
  filesystem write (fail-fast on unknown/empty).
- Read `prompts` (the `ls-*.md` list) once; keep the `prompts.length === 0` guard.
- `for (const agent of agents)`: `mkdirSync(path.join(project, agent.commandDir), {recursive:true})`,
  then for each prompt write `agent.render(read(file))` to
  `path.join(destDir, agent.installedName(file))`; collect `{ id: agent.id, note: agent.note, installed: string[] }`.
- **Emit** per-agent: human text lists each agent id + its installed files + note;
  JSON `data` is `{ agents: results.map(({id, installed}) => ({ agent: id, installed })) }`.

Backward compatible: in a Claude repo (config default `agents: ['claude']`, or no
litespec project), `install` with no flag installs exactly Claude as before.

**Tests — extend `test/cli/install.test.ts`:**
- Config-driven default: scaffold a temp litespec project with `agents: [claude]`,
  run `install` (no `--agent`) → renders into `.claude/commands/ls/` (exercises the
  `findRoot`+`readConfig` path).
- No litespec project + no flag: `install --dir <bare-tmp>` still installs claude
  (the `['claude']` fallback) — this is the existing first test's behaviour; keep it.
- Empty config: `agents: []` + no flag → throws `/No agents to install for/`, writes
  nothing.
- Unknown id fail-fast: `--agent claude,nope` throws `/Unknown agent "nope"/` and
  writes no `.claude/` (validation happens before any write).
- (The multi-agent *fan-out to two distinct dirs* assertion is added in 0024, once a
  second real agent exists — noted so it isn't considered missing here.)

## How not
- **Don't read `agents:` in `core/agents.ts`.** Selection policy (flag vs config vs
  fallback) is install orchestration; the registry stays pure agent data. Keep
  `resolveAgents` local to the command.
- **Don't require a litespec project to install.** Missing root falls back to
  `['claude']` so standalone `install` still works (preserves today's behaviour).
- **Don't change `render`/`installedName`/`AGENTS` or add a second agent here.** The
  loop is generic; Codex is 0024. This work only iterates.
- **Don't validate agent ids inside the loop / mid-write.** Resolve+validate all ids
  up front so an unknown id installs nothing (atomic-ish failure).
- **Keep `--agent` a subset selector, not a merge.** An explicit `--agent` fully
  overrides config (doesn't union with it).

## Conventions followed
- **cli/Patterns — dual output** preserved: one `emit(ctx, human, data)` with a
  structured `{ agents: [...] }` payload for `--json`. **Root resolution via
  `paths.ts`** (`findRoot`), never hard-coded. **Config via `readConfig`** (zod
  source of truth) — `agents` consumed as the typed field added in 0021.
- **cli/Structure** — `install` stays a thin command: it orchestrates
  (flag/config → agent set → loop) and calls `core/*` (`paths`, `config`,
  `agents`); no agent knowledge or parsing lives in the command beyond selection
  policy.
- **cli/Language & style** — ESM, explicit `.js` import extensions; small helper.
- **cli/Testing + testing.md** — command behaviour tested against temp dirs with
  `vitest`; new selection paths covered → satisfies the `unit` guardrail (not
  exempt).
- **architecture.md — Interactions** — extends the existing "install renders per
  agent" description to "for every agent configured in `litespec.yaml`"; updated in
  this work's `:done`.

## Files to touch
- `src/commands/install.ts` — **modify**. Add `resolveAgents` (flag/config/fallback
  + fail-fast validation); make `--agent` comma-separated with no default; loop over
  the resolved agents; per-agent emit. Add `findRoot`/`readConfig`/`AgentTarget`
  imports.
- `test/cli/install.test.ts` — **modify**. Add config-driven, empty-config, and
  comma-list-unknown fail-fast cases (keep the existing two).
