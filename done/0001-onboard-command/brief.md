---
id: 0001-onboard-command
title: onboard command & prompt
type: feature
status: implemented
apps:
  - cli
  - prompts
desc: >-
  One-time setup that scaffolds litespec into a repo and interactively
  bootstraps docs, frameworks, and config.
---
## Why
Starting litespec in a repo today means running `ls scaffold` and then filling
`doc/`, `litespec.yaml`, and `doc/testing.md` by hand. There's no guided path that
studies an existing codebase (or a fresh one) and stands the project up properly.
This is the first thing any user does, so it must be smooth and produce accurate,
non-drifting docs from the start.

## What
A `/ls:onboard` directive (agent prompt) that, in one guided pass, leaves the repo
ready for `/ls:work`:

- **Existing codebase (Mode A):** studies the repo once, scaffolds the structure,
  and — topic-scoped and opt-in — bootstraps `doc/` (architecture + per-app
  conventions) and optionally seeds `scope/`. Infers guardrail defaults.
- **Fresh repo (Mode B):** scaffolds, then *asks* how the user wants to work.
- **Both:** walk `config.yaml` + testing frameworks step by step, recording each
  enabled guardrail's framework / how-to-run / where into `doc/testing.md`.

Outcome, in result terms: after `/ls:onboard`, a repo has a filled (for chosen
topics) `doc/`, a correct `litespec.yaml`, a `doc/testing.md` frameworks table,
and a generated scopefile — with every unfilled section explicitly marked.
