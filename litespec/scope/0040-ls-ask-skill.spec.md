---
id: 0040-ls-ask-skill
title: '/ls:ask skill'
type: feature
status: done
apps:
  - prompts
desc: >-
  /ls:ask answers codebase questions from scopefile + litespec/doc/ first,
  gating any file reads behind explicit user permission.
---
## Summary
Created `prompts/ls-ask.md` — a 3-step skill with an explicit free tier
(scopefile + `litespec/doc/`, no gate) and a gated tier (everything else: name
the exact file, ask once, wait). Steps: answer from free tier first; if
insufficient, escalate one file at a time with permission; answer and stop.
Includes a `## How not` section covering the main misuse patterns (speculative
full-tree load, reciting the scopefile, gating the always-free sources).

## Notes
- The free tier is deliberately broad (`litespec/doc/` in full) because doc files
  are small and the whole point is answering structural questions cheaply.
- `/ls:ask` pairs with `/ls:backfill`: the better the scopefile coverage, the
  more questions `/ls:ask` can answer without ever touching source files.
