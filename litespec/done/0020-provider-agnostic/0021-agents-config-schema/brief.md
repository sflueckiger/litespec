---
id: 0021-agents-config-schema
title: 'agents:[] config schema'
type: feature
status: implemented
apps:
  - cli
package: 0020-provider-agnostic
order: 1
desc: >-
  Add an `agents:` set to litespec.yaml (schema + loader) so the target agent(s)
  are first-class config the rest of the package reads.
---
## Why
litespec has no notion of "which agent(s) is this repo optimised for." Making it
provider-agnostic starts with recording that choice somewhere durable. Every later
work in this package (install-render, detection, onboarding) needs to read it, so
the config surface has to exist first.

## What
`litespec.yaml` gains an `agents:` field — a set/list of agent ids (e.g.
`[claude, codex]`) — validated and loaded like the rest of config:
- The config schema accepts and validates `agents` (unknown ids rejected with a
  clear error; sensible default preserving today's behaviour when absent).
- The config loader exposes the configured agents to the rest of the CLI.
- Backward compatible: an existing project with no `agents:` key still works
  (treated as the default single agent).

Outcome: a durable, validated source of truth for the repo's target agent(s) that
subsequent works build on. No install/onboarding behaviour changes yet.
