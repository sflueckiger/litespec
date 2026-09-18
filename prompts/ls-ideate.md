---
name: ls-ideate
description: Brainstorm a rough, unfinished idea into shape — a conversational back-and-forth (questions, alternatives, decisions) that develops the intent until it's clear enough to hand off to /ls:work. Use when you have a half-formed idea, not yet a work.
---

# /ls:ideate — think an idea into shape

`/ls:work` assumes you already know what you want to build. Ideas rarely start
there. This is the thinking space upstream of `/ls:work`: talk a rough intent
through — question it, weigh alternatives, make decisions — until it's crisp
enough to become a work. Then hand off.

## Context budget

Almost none — this is a conversation, not a read. Do **NOT** read
`litespec/notes.md`, any spec, or code. You MAY optionally glance at
`scope/scopefile.md` **only** to relate the idea to existing work (so you don't
develop an obvious duplicate). Nothing else.

## Steps

1. **Get the seed.** Take the rough idea from the arguments. If none was given, or
   it's too thin to work with, ask the user to state what they're chewing on.

2. **Develop it conversationally — one focused move at a time.** Not a
   questionnaire. Each turn, make a single move: ask one clarifying question,
   propose an idea or alternative, or drive a concrete decision. Iterate. Over the
   exchange, get clear on:
   - **Why** — the problem / motivation behind the idea.
   - **What** — the outcome wanted, in result terms.
   - **Scope & boundaries** — what's in, what's explicitly out.
   - **Constraints** — anything that limits the solution space.
   - **Done** — what success looks like.

   Stay at the **outcome** level. Do NOT design the implementation — that's for
   `impact` later.

3. **Reflect back.** Periodically play back your current understanding in a
   sentence or two so the user can correct course before it hardens.

4. **Propose the handoff — don't force it.** When the intent is clear enough to
   act on, say so and offer to move on, e.g. *"I think I fully understand what
   you're trying to achieve — should we move to `/ls:work` to get going?"* If the
   user isn't ready, keep developing; don't push premature closure.

5. **Hand off.** On agreement, summarise the shaped idea as **Why** + **What**
   (outcome terms), then invoke `/ls:work` starting from that summary so the work
   begins from a shaped brief rather than a blank one.

`/ls:ideate` mutates nothing itself — the only state change is the downstream
`/ls:work` the user opts into.
