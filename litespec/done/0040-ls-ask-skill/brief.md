---
id: 0040-ls-ask-skill
title: '/ls:ask skill'
type: feature
status: implemented
apps:
  - prompts
desc: >-
  /ls:ask answers codebase questions from scopefile + litespec/doc/ first,
  gating any file reads behind explicit user permission.
---
## Why

Once the scopefile has good coverage (via `/ls:backfill`), users want a
low-friction way to ask questions about the codebase without loading everything.
Loading files speculatively is expensive and often unnecessary — the scopefile
and `litespec/doc/` answer most questions cheaply.

## What

A `/ls:ask <question>` prompt skill that answers from scopefile +
`litespec/doc/` first. If that's not enough, it names exactly which file(s) it
needs to read and asks permission before opening them — the same escalation
ladder already in `ls:check` and `ls:onboard`, surfaced as a standalone
ad-hoc query interface. Never reads files without an explicit go-ahead.
