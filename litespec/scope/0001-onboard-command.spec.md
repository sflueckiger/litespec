---
id: 0001-onboard-command
title: onboard command & prompt
type: feature
status: done
apps:
  - cli
  - prompts
desc: >-
  One-time setup that scaffolds litespec into a repo and interactively
  bootstraps docs, frameworks, and config.
---
## Summary
Added `prompts/ls-onboard.md`, a prompt-only directive that stands litespec up in
a repo. It auto-detects **Mode A** (existing codebase — study once, scaffold,
opt-in topic-scoped `doc/` bootstrap, optional `scope/` seeding, infer guardrails)
vs **Mode B** (fresh — scaffold, ask how they want to work, stub `doc/`). Both
modes walk `litespec.yaml` + testing frameworks into `doc/testing.md`, keep
unfilled sections marked `> _not documented yet_`, and end ready for `/ls:work`.

No CLI code was added: onboard orchestrates existing commands (`ls scaffold`,
`ls new`, `ls index`) and leaves judgement to the agent.

## Notes
- Established the prompts house style; recorded in `doc/conventions/prompts`.
- Finding: guardrail coverage should be "where applicable" — a prompt-only work
  has no unit-testable code, so `:check`'s coverage requirement shouldn't fire for
  it. Worth encoding (e.g. per-app guardrails, or skip when a work touches no
  code app).
- Still pending: an installer that copies `prompts/ls-*.md` into an agent's skill
  dir (`.claude/skills/`, etc.) so these directives are actually invocable.
