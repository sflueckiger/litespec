## How
Two CLI mechanics + the onboard prompt wiring. The prompt only shells out (never
hand-edits YAML): it *proposes* via `litespec agents detect`, and *persists* via
`litespec scaffold --agents`.

**1. Persist the choice — `scaffold --agents` (config template + command):**
- `src/core/templates.ts`: replace the `CONFIG_YAML` **constant** with a function
  `configYaml(agents: string[]): string` — same template, plus an `agents:` block
  at the end:
  ```
  # Target agent(s) litespec is optimised for (see `litespec agents detect`).
  agents:
    - claude
  ```
  rendered from the passed list (`agents.map(a => `  - ${a}`).join('\n')`).
- `src/commands/scaffold.ts`: add `--agents <agents>` (comma-separated, default
  `''`); compute `const agentList = opts.agents.split(',').map(s=>s.trim()).filter(Boolean)`
  then `agentList.length ? agentList : ['claude']`; write config via
  `configYaml(agentList)` (swap the `CONFIG_YAML` import for `configYaml`).
  `writeIfMissing` semantics are unchanged — agents are written when the config is
  first created.

**2. Propose — new `litespec agents detect` command:**
- `src/commands/agents.ts` (**new**): `registerAgentsCommand(program)` adds an
  `agents` parent command with a `detect [dir]` subcommand:
  ```ts
  const projectDir = path.resolve(dir ?? process.cwd());
  const detected = detectAgents(projectDir);          // core/agents (0025)
  emit(ctxOf(cmd),
    detected.length ? `Detected agent(s): ${detected.join(', ')}` : 'No agent signals detected.',
    { detected });
  ```
- `src/cli/index.ts`: import `registerAgentsCommand` and call it in `buildProgram`
  (before `addJsonEverywhere`, which already recurses into subcommands so `--json`
  works on `agents detect`).

**3. Wire the onboard prompt — `prompts/ls-onboard.md`:**
- Add an **agent-selection step** (both Mode A and Mode B, before Scaffold):
  run `litespec agents detect` to propose the detected agent(s); ask the user to
  confirm or override (choose from the supported list; multiple allowed; if none
  detected, ask outright); carry the confirmed comma-separated list forward.
- Change the Scaffold step in both modes to
  `litespec scaffold --apps <apps> --agents <confirmed-agents>`.
- In **Close**, add `litespec install` (installs the rendered skills for the
  configured agent(s)) so the repo is ready — onboard doesn't call install today.

**Tests:**
- `test/cli/scaffold.test.ts` (**new**, mirror `test/cli/new-covers.test.ts`
  harness): `scaffold --agents claude,codex` → `readConfig(root).agents` equals
  `['claude','codex']`; `scaffold` with no flag → `['claude']`.
- `test/cli/agents-detect.test.ts` (**new**): in a temp dir containing `.claude/`,
  `agents detect --json` emits `{ detected: ['claude'] }`; an empty dir emits
  `{ detected: [] }` (capture stdout, `JSON.parse`).

## How not
- **Prompt never hand-edits `litespec.yaml`.** Persisting the agent set is a CLI
  mechanic (`scaffold --agents`); the prompt only calls it (prompts/Patterns).
- **Don't duplicate detection in prompt prose.** The prompt calls
  `litespec agents detect` — detection logic stays the single core mechanic (0025),
  not re-described in markdown.
- **`scaffold` doesn't overwrite an existing config's agents.** `writeIfMissing` is
  preserved; agents are set at creation. Updating the agents of an already-scaffolded
  repo is out of scope → captured as a follow-up in `:done` (re-onboarding is rare;
  onboard creates the config fresh).
- **`scaffold` doesn't auto-detect/auto-persist silently.** It persists what
  `--agents` says (default `['claude']`); the *propose→confirm* judgement lives in
  the prompt, not the mechanic.
- **Don't fold install into scaffold.** `install` stays its own command; onboard
  calls both in sequence.
- **Don't reshape the onboard prompt's mode structure.** Add steps into the existing
  Mode A / Mode B / Close shape; don't invent new sections.

## Conventions followed
- **cli/Patterns** — new `agents detect` uses the `registerXCommand` pattern + dual
  output (`emit(ctx, human, { detected })`); detection reads the registry (0025), no
  parallel list; config flows through the templates + `readConfig` path (zod source
  of truth); paths resolved via `path.resolve`/`process.cwd`, not hard-coded.
- **cli/Structure** — `agents.ts` is a thin command calling `core/agents`;
  `scaffold` stays orchestration; logic/types remain in `core/*`.
- **prompts/Patterns & Structure** — onboard shells out to the CLI for every
  mechanic (`agents detect`, `scaffold --agents`, `install`); keeps the frontmatter
  + Context budget + numbered Mode/Close shape; terse imperative voice.
- **cli/Testing + testing.md** — `vitest` command-behaviour tests against temp dirs
  for both new CLI paths; the prompt half is validated by review/dogfooding (not
  unit-tested), but the work is **not** coverage-exempt because it touches `src/`
  (the CLI parts carry tests).
- **architecture.md — Service layout / Interactions** — adds one `commands/*`
  (`agents`) and extends `scaffold`; onboard's install/agent step reflected in the
  Interactions prose in this work's `:done`.

## Files to touch
- `src/core/templates.ts` — **modify**. `CONFIG_YAML` const → `configYaml(agents: string[])`
  function (adds the `agents:` block).
- `src/commands/scaffold.ts` — **modify**. `--agents` option; compute agent list
  (default `['claude']`); write `configYaml(agentList)`.
- `src/commands/agents.ts` — **new**. `registerAgentsCommand` with `detect [dir]`.
- `src/cli/index.ts` — **modify**. Import + register `registerAgentsCommand`.
- `prompts/ls-onboard.md` — **modify**. Agent-selection step (both modes) +
  `scaffold --agents` + `install` in Close.
- `test/cli/scaffold.test.ts` — **new**. `--agents` persists to config; default is
  `['claude']`.
- `test/cli/agents-detect.test.ts` — **new**. `agents detect --json` emits the
  detected set.
