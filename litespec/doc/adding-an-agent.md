# Adding an agent

litespec is provider-agnostic: the `/ls:*` directives are one canonical set of
`prompts/ls-*.md`, rendered per agent at install time. **Adding an agent = adding
one entry to the `AGENTS` registry in `src/core/agents.ts`.** Install, detection,
and onboarding all flow from that entry — no other code changes.

## The registry entry (`AgentTarget`)

| field | what it's for |
|-------|---------------|
| `id` | the agent's short id (e.g. `claude`, `codex`); what users put in `agents:` / `--agent`. |
| `commandDir` | project-relative dir the agent reads its command/skill files from (e.g. `.claude/commands/ls`). |
| `installedName(promptFile)` | maps a canonical `ls-<name>.md` to this agent's installed filename. |
| `render(canonical)` | transforms canonical prompt content into this agent's dialect — invocation syntax, tool names, caveats. Identity for a Claude-native agent. |
| `note` | one-line hint shown after install (how to invoke). |
| `detect` | project-relative signal paths; if any exists, the repo is treated as using this agent. |

## Worked example: Codex

```ts
codex: {
  id: 'codex',
  commandDir: '.codex/prompts',
  installedName: (f) => f,                    // no namespace → keep ls- prefix (/ls-<name>)
  render: (c) => c.replace(/\/ls:/g, '/ls-'), // Claude /ls:work → Codex /ls-work
  note: 'Invoke as /ls-<name> in Codex.',
  detect: ['AGENTS.md', '.codex'],
},
```

Claude, by contrast, strips the prefix (`installedName: f => f.replace(/^ls-/, '')`
→ `/ls:work`) and its `render` is identity, since the prompts are already
Claude-native.

## What you get for free

Once the entry exists:

- **install** — `litespec install` loops the agents configured in `litespec.yaml`
  (`--agent <list>` overrides) and, for each canonical prompt, writes
  `render(content)` into `commandDir` under the project.
- **detection** — `detectAgents(projectDir)` reports every agent whose `detect`
  signals are present (registry order).
- **onboarding** — `/ls:onboard` runs `litespec agents detect` to propose, confirms
  with the user, persists via `litespec scaffold --agents`, then `litespec install`.

## Make it selectable

Add the id to `agents:` in `litespec.yaml` (or pass `--agent <id>`, or let
`/ls:onboard` detect and confirm it).

## Verify

- `litespec install --agent <id>` writes rendered files into the agent's command dir.
- `litespec agents detect` reports the id when a signal file is present.
- Add tests mirroring `test/core/agents.test.ts` (registry lookup, `installedName`,
  `render`) and `test/cli/install.test.ts` (fan-out to the new dir with the rendered
  dialect).

## Caveats

- **`commandDir` is project-relative.** A home-dir target (e.g. a global
  `~/.<agent>/prompts`) would require extending `AgentTarget` to resolve
  absolute/home paths — not supported today.
- **`render` is a content transform, not tokenization.** Keep `prompts/ls-*.md`
  Claude-native and canonical; adapt for other agents in `render`. Don't sprinkle
  per-agent placeholders through the prompts.
- **`scaffold --agents` sets agents at config *creation* only.** Changing a
  scaffolded repo's agents later has no CLI verb yet (see the backlog).
