---
id: 0025-agent-detection
title: Agent detection heuristic
type: feature
status: done
apps:
  - cli
package: 0020-provider-agnostic
order: 5
desc: >-
  A core heuristic that sniffs a repo for agent signals and reports which agents
  are likely in use, for onboarding to consume.
---
## Summary
Added repo-signal detection to the agent registry. `AgentTarget` gained a
`detect: string[]` field (project-relative signal paths): `claude → ['.claude',
'CLAUDE.md']`, `codex → ['AGENTS.md', '.codex']`. A pure `detectAgents(projectDir)`
in `src/core/agents.ts` returns the ids of agents whose signals are present, in
registry order (deduped, read-only). Detection derives entirely from the registry —
no separate list — so adding an agent's detection is part of adding its entry.
`architecture.md` updated. Covered by 4 new `test/core/agents.test.ts` cases.

## Notes
- **Heuristic, not proof.** Signals are "this repo looks like it uses agent X",
  not a guarantee. `detectAgents` never resolves ambiguity — multiple matches are
  all returned; choosing/confirming is onboarding's job (0026).
- **Takes a bare `projectDir`, not a `Root`** — so onboarding can run it on a repo
  before litespec is initialised.
- **Post-install caveat:** once litespec installs, `.claude/` and `.codex/` exist,
  so detection would report both. That's fine for onboarding (which runs before/at
  setup); just be aware the signal isn't "pre-litespec only".
