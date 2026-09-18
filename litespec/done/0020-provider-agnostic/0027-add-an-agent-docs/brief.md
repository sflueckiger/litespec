---
id: 0027-add-an-agent-docs
title: How to add an agent (extension-point docs)
type: feature
status: implemented
apps:
  - shared
package: 0020-provider-agnostic
order: 7
desc: >-
  Document the "how to add an agent" extension point, using Codex as the worked
  example, so new providers land without reverse-engineering the code.
---
## Why
The whole point of the abstraction is "you name it" — new agents added cheaply.
That only holds if the seam is documented. Without a guide, antigravity/pi/etc. mean
reverse-engineering the registry each time. Capturing it also pins the architecture
so the docs don't drift.

## What
A developer-facing guide (in `doc/`) covering the end-to-end recipe for adding an
agent:
- The registry entry shape (id, command location, filename/format, overlay:
  invocation syntax, tool names, capability caveats) and detection signal.
- The steps, walked through with **Codex** (0024) as the concrete worked example.
- Where each piece plugs in (registry, detection, config) and how to verify
  (install renders correctly; detection/onboarding pick it up).
- Reflect the abstraction in `doc/architecture.md` / the relevant
  `doc/conventions/*` so the guidance is discoverable and authoritative.

Outcome: adding antigravity, pi, or anything next is a documented, bounded task —
"add a registry entry (+ detection signal), follow the guide" — not archaeology.
