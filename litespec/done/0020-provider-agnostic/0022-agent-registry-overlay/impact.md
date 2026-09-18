## How
Extract the per-agent knowledge currently inlined in `src/commands/install.ts`
(`TARGETS`) into a new core module, and make install source it from there — with
Claude behaviour byte-for-byte unchanged.

**New `src/core/agents.ts`** — the registry:
```ts
export interface AgentTarget {
  id: string;
  /** Dir (relative to project root) this agent reads its command/skill files from. */
  commandDir: string;
  /** Map a canonical prompt filename (`ls-work.md`) to this agent's installed name. */
  installedName: (promptFile: string) => string;
  /** Transform canonical prompt content into this agent's dialect — invocation
   *  syntax, tool names, capability caveats. Identity for Claude. */
  render: (canonical: string) => string;
  /** Human hint shown after install (as today's TARGETS.note). */
  note: string;
}

export const AGENTS: Record<string, AgentTarget> = {
  claude: {
    id: 'claude',
    commandDir: '.claude/commands/ls',
    installedName: (f) => f.replace(/^ls-/, ''),
    render: (c) => c, // Claude prompts are already Claude-native → passthrough
    note: 'Invoke as /ls:<name> in Claude Code.',
  },
};

export function getAgent(id: string): AgentTarget; // throws "Unknown agent ..." if absent
export function knownAgentIds(): string[];         // Object.keys(AGENTS)
```
- `getAgent` throws the clear error install throws today:
  `Unknown agent "<id>". Supported: <knownAgentIds().join(', ')>`.
- The `render` function IS the overlay abstraction — the seam Codex (0024) fills
  with a real transform. Claude's is identity, so this work introduces no behaviour
  change.

**Modify `src/commands/install.ts`** — consume the registry:
- Delete the local `Target` interface and `TARGETS` map; import `getAgent`,
  `knownAgentIds` from `../core/agents.js`.
- Keep `packagePromptsDir()` (locating the shipped `prompts/`) here — it's an
  install concern, not agent knowledge.
- Resolve the agent via `getAgent(opts.agent)` (still single `--agent`, default
  `claude` — the multi-agent loop over `agents:` config is 0023).
- For each `ls-*.md` prompt: read its content, write `agent.render(content)` to
  `path.join(project, agent.commandDir, agent.installedName(file))` (via
  `fs.mkdirSync(destDir,{recursive:true})` + `fs.writeFileSync`, replacing the raw
  `copyFileSync`). Because Claude's render is identity, output is identical to
  today. Emit uses the same `agent.note`.
- The `--agent` option help text uses `knownAgentIds().join(', ')`.

**Tests:**
- New `test/core/agents.test.ts` (`vitest`): `getAgent('claude')` returns the entry;
  `getAgent('nope')` throws `/Unknown agent/`; `knownAgentIds()` includes `claude`;
  `installedName('ls-work.md') === 'work.md'`; claude `render(x) === x` (identity).
- New `test/cli/install.test.ts` (mirror `test/cli/new-covers.test.ts` harness —
  temp project, `runCli`): running `install` writes `.claude/commands/ls/<name>.md`
  whose content equals the canonical `prompts/ls-<name>.md` (render identity);
  `install --agent nope` errors with `/Unknown agent/` and writes nothing.

## How not
- **No placeholder/token DSL in canonical prompts.** Rejected `{{invoke:work}}`
  style tokens: that would rewrite every `prompts/ls-*.md` (a `prompts`-app change)
  and make them non-native. Keep prompts Claude-native; `render` transforms content
  for *other* agents, identity for Claude.
- **No multi-agent loop / no reading `agents:` config here.** That's 0023. This work
  keeps single `--agent` (default claude) behaviour, only registry-sourced.
- **No detection signal / logic here.** That's 0025 (which may extend `AgentTarget`
  with a `detect` field). Keep the entry to what render/install need now.
- **Don't over-model the overlay.** A `(canonical: string) => string` transform is
  enough for the first cut; no rule-engine/structured-substitution abstraction.
- **Don't move `packagePromptsDir` or hard-code agent paths in install** — paths
  live on the registry entry; install composes them under the project dir.

## Conventions followed
- **cli/Structure & Naming** — new logic goes in `core/` as a role-named module
  (`agents`), joining `schemas`/`discover`/`config`; `commands/install.ts` stays a
  thin wrapper (parses args, calls core, emits) with no agent knowledge of its own.
- **cli/Patterns — registry as data + parse/throw at the boundary** — `AGENTS` is
  the single source of agent truth; `getAgent` throws a clear error on unknown ids,
  mirroring how the CLI validates at boundaries. Dual output unchanged (install
  still emits via `emit`/`ctxOf`). Paths composed under the project dir, not
  hard-coded absolute.
- **cli/Language & style** — ESM with explicit `.js` import extensions; small pure
  module in `core/`.
- **cli/Testing + testing.md** — adds `vitest` unit coverage for the new core
  module and command behaviour against a temp dir (install had none); satisfies the
  `unit` guardrail (this work touches unit-testable code → not exempt).
- **architecture.md — Service layout / Interactions** — preserves "deterministic
  core vs judgement": agent mechanics move into `core/*`; `install` still copies/
  renders prompts into the agent's command dir. (The Interactions line that says
  install "copies" prompts becomes "renders" — updated in this work's `:done`.)

## Files to touch
- `src/core/agents.ts` — **new**. `AgentTarget` interface, `AGENTS` registry with
  the `claude` entry (render = identity), `getAgent`, `knownAgentIds`.
- `src/commands/install.ts` — **modify**. Drop inline `TARGETS`/`Target`; use
  `getAgent`/`knownAgentIds`; render-and-write each prompt (identity for claude).
- `test/core/agents.test.ts` — **new**. Registry lookups, identity render,
  filename mapping, unknown-id throw.
- `test/cli/install.test.ts` — **new**. Claude install writes rendered files equal
  to canonical prompts; unknown `--agent` errors and writes nothing.
