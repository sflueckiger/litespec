---
id: 0027-add-an-agent-docs
title: How to add an agent (extension-point docs)
type: feature
status: done
apps:
  - shared
package: 0020-provider-agnostic
order: 7
desc: >-
  Document the "how to add an agent" extension point, using Codex as the worked
  example, so new providers land without reverse-engineering the code.
---
## Summary
Added `litespec/doc/adding-an-agent.md` — the developer guide for the agent
extension point. It documents each `AgentTarget` field, uses the real Codex entry as
a worked example, lists what install/detection/onboarding give for free, how to make
an agent selectable, how to verify, and the current caveats (project-relative
`commandDir`, render-is-a-transform, `scaffold --agents` sets agents at creation
only). Linked from `architecture.md`'s "adding a new agent is adding a registry
entry" line. Docs-only; no code, coverage-exempt.

## Notes
- Keep this guide in sync if `AgentTarget` gains fields (e.g. home-dir `commandDir`
  support) — it's the canonical "how to add an agent" reference now.
