---
name: ls-go
description: Implement a work piece. Requires :check to have passed. Executes the plan mechanically, adds required tests, cross-checks conventions.
---

# /ls:go — implement the work

By design, all thinking already happened in `impact`. `:go` **executes**, it does
not design. If you find yourself making design decisions, stop — the work failed
the small-model test; send it back to `impact` or split it.

## Precondition

The work's status must be `checked` (i.e. `/ls:check` passed). If it isn't, run
`/ls:check` first and do not proceed until it passes.

## Context budget

The one work (`brief` + `impact` + `todo`) + `doc/` for its tagged apps + **only**
the specs linked from `impact`. Never the full tree, never sibling works.

## Steps

1. Read the work's `impact.md` (the exact targets + file list) and `todo.md`.
2. Work through the **agent** todo items in order, editing only the files
   `impact` names. Cross-check `doc/conventions/<apps>` + `doc/architecture.md` as
   you go — match the surrounding code's idioms.
3. **Add the required tests.** For every guardrail enabled in `litespec.yaml`,
   write tests of that kind covering this change, using the framework in
   `doc/testing.md`. (This is half the meaning of an enabled guardrail.)
4. Run `litespec guardrails` and make the enabled checks pass.
5. Leave **human** todo items (e.g. verification) for the user — mark them, don't
   fake them.
6. When the agent tasks are done and guardrails pass: `litespec status <id> implemented`,
   then suggest `/ls:done`.
