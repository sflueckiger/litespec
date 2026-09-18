## How
Add a second entry, `codex`, to the `AGENTS` registry in `src/core/agents.ts`. No
new abstraction is needed — the decision to install Codex skills **project-locally**
means `commandDir` stays project-relative, so the 0022 shape fits as-is. This is the
first **non-identity `render`**, which is the point: it proves the overlay works.

**Codex entry** (per the confirmed decisions):
```ts
codex: {
  id: 'codex',
  commandDir: '.codex/prompts',
  installedName: (f) => f,                       // keep ls-<name>.md → invoked /ls-<name>
  render: (c) => c.replace(/\/ls:/g, '/ls-'),    // Codex invocation: /ls:work → /ls-work
  note: 'Invoke as /ls-<name> in Codex.',
},
```
- **commandDir** `.codex/prompts` (project-local; `install` joins it under the
  project dir exactly like Claude's).
- **installedName** identity — Codex has no `/<ns>:<name>` namespace, so the `ls-`
  prefix is kept for collision-safety; the file `ls-work.md` becomes the `/ls-work`
  command (Codex derives the command from the filename stem).
- **render** rewrites the Claude invocation syntax used throughout the canonical
  prompts (`/ls:work`, `# /ls:pulse`, `suggest /ls:next`, …) to Codex's `/ls-…`
  form via a global `\/ls:` → `/ls-` replace. Nothing else differs: prompts shell
  out to the agent-agnostic `litespec` CLI, so there are no Claude-specific tool
  names to translate, and no capability caveats needed for the first cut.

**Tests:**
- `test/core/agents.test.ts` — add: `knownAgentIds()` includes `codex`;
  `getAgent('codex').commandDir === '.codex/prompts'`;
  `installedName('ls-work.md') === 'ls-work.md'` (identity);
  `render('# /ls:work\nsee /ls:next')` === `'# /ls-work\nsee /ls-next'` (rewrites
  every `/ls:`); render leaves non-invocation text untouched.
- `test/cli/install.test.ts` — add the **multi-agent fan-out** case deferred from
  0023: config `agents: [claude, codex]`, run `install` (no flag) → BOTH
  `.claude/commands/ls/work.md` (content equals canonical `ls-work.md`) AND
  `.codex/prompts/ls-work.md` exist; the Codex file equals
  `canonical.replace(/\/ls:/g, '/ls-')`, contains `/ls-work`, and contains no
  `/ls:`. This is the two-distinct-dirs assertion promised in 0023's spec Notes.

## How not
- **No new AgentTarget field / no home-dir path support.** Project-local install
  keeps `commandDir` project-relative; rejected extending the entry to resolve
  absolute/`~` paths (would be needed only for a global `~/.codex/prompts`, which we
  chose against).
- **Don't strip the `ls-` prefix for Codex.** Codex has no command namespace, so
  `installedName` is identity to keep `/ls-…` collision-safe (rejected `→ /work`).
- **Don't tokenise the canonical prompts.** The overlay is a content transform on
  the Claude-native source (regex invocation rewrite); the `prompts` app is not
  touched (still 0022's rule).
- **Don't over-scope the render.** Only invocation syntax changes for now; no
  tool-name map or caveat injection until a real need appears (keeps the diff to one
  registry entry).
- **Don't touch `install.ts`.** 0023 already loops over resolved agents; adding a
  registry entry is sufficient — that's the whole "add an agent = add an entry"
  promise.

## Conventions followed
- **cli/Patterns — registry as data (single source of truth).** Codex is added as a
  pure-data `AGENTS` entry; `install`/`getAgent`/`knownAgentIds` need no change,
  demonstrating the extension point.
- **cli/Structure & Naming** — change confined to the role-named `core/agents`
  module; no command logic changes.
- **cli/Testing + testing.md** — `vitest` unit coverage for the new registry entry
  (core) and the multi-agent install behaviour (command, temp dirs); satisfies the
  `unit` guardrail (not exempt).
- **architecture.md — Service layout / Interactions** — already states "adding a new
  agent is adding a registry entry"; this work is exactly that, so no architecture
  edit is required (the developer-facing "how to add an agent" guide is 0027).

## Files to touch
- `src/core/agents.ts` — **modify**. Add the `codex` entry to `AGENTS` (commandDir
  `.codex/prompts`, identity `installedName`, `/ls:`→`/ls-` `render`, note).
- `test/core/agents.test.ts` — **modify**. Add Codex lookup / commandDir / identity
  filename / render-rewrite cases.
- `test/cli/install.test.ts` — **modify**. Add the `[claude, codex]` multi-agent
  fan-out case (both dirs written; Codex content rewritten).
