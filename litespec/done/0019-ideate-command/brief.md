---
id: 0019-ideate-command
title: '/ls:ideate command'
type: feature
status: implemented
apps:
  - prompts
desc: >-
  A conversational /ls:ideate skill that brainstorms a half-formed idea into
  shape — many questions, clarifications, decisions — then hands off to
  /ls:work.
covers:
  - 4
---
## Why
There is a gap before `/ls:work`: `/ls:work` assumes you already know what you
want to build. But ideas often start unfinished — a rough intent that needs to be
talked through, questioned, and decided on before it's crisp enough to become a
work. Today there's no place for that thinking to happen inside litespec; the
user has to arrive at `/ls:work` already clear.

## What
A new `/ls:ideate` skill (a prompt in `prompts/` + its `.claude/commands/ls/`
copy, matching how existing ls skills ship) that runs a highly conversational
brainstorm — in the spirit of `opsx:explore`:

- Takes a rough, unfinished idea and develops it through back-and-forth: asks many
  clarifying questions, offers ideas and alternatives, and drives concrete
  decisions — one focused exchange at a time, not a wall of questions.
- Keeps refining until the intent is clear enough to act on — the outcome ("why &
  what") is well understood, not the implementation.
- At that point the LLM recognises it understands the goal and proposes the
  handoff — e.g. "I think I fully understand what you're trying to achieve —
  should we move to `/ls:work` to get going?" — carrying the discussed result
  forward so `/ls:work` starts from the shaped idea rather than a blank brief.

Explicitly NOT a backlog consumer: `/ls:ideate` does not read or depend on
`litespec/notes.md`; it's a free-form thinking space that ends by pointing at
`/ls:work`.

Outcome: unfinished ideas have a deliberate, conversational place to mature
before they become work, closing the gap upstream of `/ls:work`.
