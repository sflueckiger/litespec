---
id: 0022-agent-registry-overlay
title: Agent registry + overlay abstraction (Claude refactor)
type: feature
status: implemented
apps:
  - cli
package: 0020-provider-agnostic
order: 2
desc: >-
  Introduce an agent registry + per-agent overlay abstraction in core, and
  refactor the existing Claude target onto it as the first entry.
---
## Why
Today the only agent is Claude, hard-coded in the install command's `TARGETS` map
(command location + filename rename). To support more agents without duplicating
logic, the per-agent knowledge needs to live behind one abstraction that install,
detection, and onboarding all consume. This is the spine of the package.

## What
A core agent registry where each entry describes an agent: its id, where its
command/skill files live, the file-format/naming it expects, and an **overlay**
capturing what differs per agent — invocation syntax (how a directive is invoked,
e.g. `/ls:work` vs the agent's equivalent), tool names, and capability caveats —
applied to the one canonical `prompts/ls-*.md` source to produce that agent's
rendered output.
- Registry is the single place agent knowledge lives; lookups are by id.
- The existing **Claude** target is refactored to be the first registry entry
  (behaviour identical to today — the canonical prompt with a Claude overlay that's
  effectively a passthrough, installed to `.claude/commands/ls/<name>.md`).
- Clear, documented shape so a new agent is "add a registry entry" (the extension
  point later works and docs rely on).

Outcome: one abstraction owns per-agent differences; Claude runs through it with no
behaviour change. (This work defines the render capability; wiring `install` to use
it is 0023.)
