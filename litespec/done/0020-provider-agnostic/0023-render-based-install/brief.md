---
id: 0023-render-based-install
title: install renders per configured agent
type: feature
status: implemented
apps:
  - cli
package: 0020-provider-agnostic
order: 3
desc: >-
  Rewire `litespec install` to render each configured agent through the registry
  overlay instead of copying prompt files verbatim.
---
## Why
`litespec install` currently just `copyFileSync`s every `prompts/ls-*.md` into the
Claude command dir. With the registry/overlay in place (0022) and the `agents:`
config (0021), install should produce each configured agent's rendered skills — not
a raw copy — so provider-specific tailoring actually reaches disk.

## What
`litespec install` becomes registry-driven:
- Installs for the agent(s) in `litespec.yaml` `agents:` by default; `--agent`
  overrides/selects a subset. (No config + no flag → today's default agent.)
- For each selected agent, renders the canonical `prompts/ls-*.md` through that
  agent's overlay and writes the result to the agent's command location in its
  expected filename/format (via the registry, not hard-coded paths).
- Reports what was installed per agent; unknown/again-unconfigured agents error
  clearly.
- Claude output is byte-for-byte equivalent to today (guards the refactor).

Outcome: one `install` serves every configured agent, each getting its tailored
skills; the Claude path is unchanged in effect.
