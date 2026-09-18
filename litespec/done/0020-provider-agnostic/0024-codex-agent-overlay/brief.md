---
id: 0024-codex-agent-overlay
title: Codex agent overlay (2nd reference)
type: feature
status: implemented
apps:
  - cli
package: 0020-provider-agnostic
order: 4
desc: >-
  Add Codex as the second registry entry — the reference implementation proving
  the agent abstraction is genuinely pluggable.
---
## Why
An abstraction with one implementation (Claude) is unproven — it's easy to bake in
Claude-isms. Adding a real second agent forces the registry/overlay (0022) to be
honestly general, and gives users a second supported target. Codex is the chosen
reference because its command/skill conventions are settled enough to encode.

## What
A Codex registry entry: its command/skill location and filename/format, plus the
overlay values that differ from Claude — invocation syntax, tool names, and any
capability caveats — so `install` (0023) renders correct, Codex-native skills from
the same canonical `prompts/ls-*.md`.
- Codex becomes selectable via `agents:` / `--agent`.
- Encoding Codex surfaces (and fixes) any Claude-specific assumption left in the
  registry — that hardening is part of this work's value.

Outcome: two real agents ship on one abstraction; the "add an agent" seam is
demonstrated in practice (and documented in 0027).
