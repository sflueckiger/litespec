---
id: 0025-agent-detection
title: Agent detection heuristic
type: feature
status: implemented
apps:
  - cli
package: 0020-provider-agnostic
order: 5
desc: >-
  A core heuristic that sniffs a repo for agent signals and reports which agents
  are likely in use, for onboarding to consume.
---
## Why
Onboarding wants to *propose* a target rather than make the user pick blind. That
needs a deterministic way to guess which agent(s) a repo already uses, from
filesystem signals. Keeping this as a core mechanic (not prose in the prompt) keeps
detection testable and reusable.

## What
A detection function in core that inspects the project for per-agent signals and
returns the likely agent id(s):
- Signals come from the registry (0022) where possible (e.g. Claude ⇢ `.claude/`,
  Codex ⇢ `.codex/` / `AGENTS.md`), so adding an agent's detection is part of adding
  its registry entry — no separate hard-coded list.
- Returns an ordered/deduped set (possibly empty) — never guesses beyond the
  signals; ambiguity is surfaced, not resolved silently.
- Pure/read-only: inspects the tree, changes nothing.

Outcome: a reliable, tested "which agents does this repo look like?" primitive that
0026 turns into the detect-and-confirm onboarding step.
