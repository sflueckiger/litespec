---
id: 0022-agent-registry-overlay
title: Agent registry + overlay abstraction (Claude refactor)
type: feature
status: done
apps:
  - cli
package: 0020-provider-agnostic
order: 2
desc: >-
  Introduce an agent registry + per-agent overlay abstraction in core, and
  refactor the existing Claude target onto it as the first entry.
---
## Summary
Introduced the agent registry in `src/core/agents.ts`: an `AgentTarget` interface
(`id`, `commandDir`, `installedName(promptFile)`, `render(canonical)`, `note`), an
`AGENTS` map (currently just `claude`, whose `render` is identity), and
`getAgent(id)` / `knownAgentIds()`. Refactored `src/commands/install.ts` off its
inline `TARGETS` map: it now resolves the agent via `getAgent`, and for each
canonical `prompts/ls-*.md` writes `agent.render(content)` into
`<project>/<agent.commandDir>/<agent.installedName(file)>`. Claude behaviour is
byte-for-byte unchanged (identity render, same paths/filenames) — asserted by the
new `test/cli/install.test.ts`. `render` is the overlay seam later agents fill.
`architecture.md` updated (core module list + Interactions: install "renders"
rather than "copies").

## Notes
- **`render` is the overlay abstraction.** It's a `(canonical: string) => string`
  transform per agent — deliberately a function, not a structured substitution DSL,
  for the first cut. Codex (0024) supplies the first non-identity render; that will
  reveal whether a richer overlay representation is ever warranted.
- **Still single-agent.** `install` honours one `--agent` (default `claude`); it
  does not yet read `agents:` from config or loop. The multi-agent iteration is
  0023 — it consumes this registry + `render`.
- **Detection not here.** 0025 adds repo-signal detection and may extend
  `AgentTarget` with a `detect` field; the entry intentionally carries only what
  render/install need today.
- `packagePromptsDir()` stays in `install.ts` (locating shipped prompts is an
  install concern, not agent knowledge).
