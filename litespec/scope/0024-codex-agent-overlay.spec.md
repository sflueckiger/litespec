---
id: 0024-codex-agent-overlay
title: Codex agent overlay (2nd reference)
type: feature
status: done
apps:
  - cli
package: 0020-provider-agnostic
order: 4
desc: >-
  Add Codex as the second registry entry — the reference implementation proving
  the agent abstraction is genuinely pluggable.
---
## Summary
Added Codex as the second agent in the registry, using project-local
`.codex/prompts`, identity filenames, and a render transform that converts the
canonical `/ls:<name>` syntax to Codex-native `/ls-<name>` commands. The existing
multi-agent installer now emits both Claude and Codex prompt trees from the same
canonical sources without agent-specific install logic.

## Notes
Codex support is intentionally an agent-registry entry rather than a special case
in `install`. Adding another provider should follow the same extension point.
Project-local command discovery was verified end to end in a real Codex session
with `/ls-pulse` and `/ls-next`.
