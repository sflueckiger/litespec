---
name: ls-pulse
description: Recall skill — reports where the project stands (in-flight work + statuses) and the top of the notes backlog at a glance, with a nudge toward the next action. Use to orient before deciding what to work on. `--resolve` runs an interactive pass that reconciles the backlog against the scopefile, clearing notes already covered by in-flight or delivered work.
---

# /ls:pulse — where things stand

A backlog nobody reads is useless. Make recall a cheap, deliberate glance: what's
in flight, what's parked, and the one obvious next move. Default mode is read-only
— report, never mutate. `--resolve` is the one exception: an opt-in, still
interactive, cleanup pass (see the mode below).

## Context budget

`scope/scopefile.md` (the generated index) + `litespec/notes.md` (via `litespec
note list`) ONLY. Do NOT open full specs or any code. In `--resolve`, you may also
run `litespec note resolve/add`, and — only via the escalation ladder, with the
user's OK — read a single named `scope/<id>.spec.md`.

## Steps

1. **Read the two cheap sources.**
   - *In flight* comes from `scope/scopefile.md` — the non-Done sections
     (`Backlog` / `Ready` / `In progress`) list every work not yet delivered, with
     its `status`. (Since 0009 the index shows the frontier, so there's no need to
     crawl `wip/`.)
   - *Backlog* comes from `litespec note list --json` — its sections (Follow-ups /
     Ideas / Inputs / Questions) with each `#id` and `_(from:)_`.

2. **Report at a glance**, in this order:
   - **In flight** — the works/packages from the non-Done sections + their
     `status`. Empty → "nothing in flight."
   - **Backlog** — the top few per section (don't dump everything). Empty →
     "backlog empty."

3. **Nudge one obvious next action** (one line, not a menu): promote a note via
   `/ls:work`, or run `/ls:next` to advance the frontier.

## Mode: --resolve

The backlog goes stale — items get captured, the work that covers them ships, but
the note lingers (sometimes with text that's now wrong). This mode reconciles the
backlog against what's been built. Still interactive; mutate nothing without an
explicit choice.

1. **Read the cheap sources.** `litespec note list --json` (open items) +
   `scope/scopefile.md` (every work by lifecycle: Backlog / Ready / In progress /
   Done). This is the whole default budget.

2. **Classify each open follow-up / idea** against the index. Three verdicts:
   - *covered* — an in-flight or delivered work already does it; name the id/package
     + a one-line reason.
   - *stale* — covered, but the note's text is now misleading (premise no longer
     true).
   - *no match* — leave it untouched; never guess.

3. **Escalate only on a hunch, one rung at a time, with permission** (the
   `/ls:work` ladder): scopefile → ask *"OK to open `scope/<id>.spec.md`?"* →
   still unclear, ask *"OK to check the code?"*. Never read ahead.

4. **Present candidates and decide per item.** List only the notes you believe are
   covered/stale, each with its covering id + reason. For each, the user chooses:
   - **resolve** → `litespec note resolve <id>`.
   - **rewrite/narrow** → there is no edit verb, so `litespec note resolve <id>`
     then `litespec note add "<new text>" --kind <followup|idea|input|question>`.
   - **keep** → do nothing.
   Offer "resolve all shown" / "none" as shortcuts. Mutate nothing without a choice.

5. **Re-report.** Run the default pulse report (steps 2–3 above) so the cleaned
   state is visible, and nudge one next action.
