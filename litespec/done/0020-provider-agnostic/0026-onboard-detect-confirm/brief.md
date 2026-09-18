---
id: 0026-onboard-detect-confirm
title: 'onboard: detect + confirm target agents'
type: feature
status: implemented
apps:
  - cli
  - prompts
package: 0020-provider-agnostic
order: 6
desc: >-
  Wire detect → propose → confirm/override into /ls:onboard, persisting the
  chosen agent set to litespec.yaml.
---
## Why
Provider-agnosticism "starts at onboarding": the user should be told which agent(s)
litespec detected and get to confirm or change it, so the repo is optimised for the
right target from the first run. This is the human-facing entry point that ties the
package together.

## What
The `/ls:onboard` flow gains an agent-selection step:
- Runs detection (0025), shows the proposed agent(s), and asks the user to confirm
  or override (choose from the supported list; multiple allowed).
- Persists the chosen set to `litespec.yaml` `agents:` (0021), then installs the
  rendered skills for those agents (0023) so the repo is ready to use.
- Works for both onboarding paths (fresh repo / existing codebase) and degrades
  sensibly when detection finds nothing (ask outright) or finds several (let the
  user pick the subset).

Outcome: onboarding makes the target-agent choice explicit and durable, and leaves
the repo installed for exactly the agent(s) the user confirmed.
