---
name: ls-backfill
description: Backfill scope for a brownfield project — surveys the codebase once,
  proposes a feature list for user approval, then creates minimal done specs
  (summary prose + key files) for each approved feature via litespec backfill.
---

# /ls:backfill — backfill scope from reality

Run against a brownfield repo that has implemented features not yet recorded in
the scopefile. The goal: leave every significant feature visible in
`scope/scopefile.md` as a `done` spec so the AI doesn't re-propose existing
work and has a reference point for future deep dives.

## Context budget

One broad codebase survey (step 1 — the deliberate exception). After that, stay
lean: only the specific files needed to fill each individual spec. If you need
to read more to describe a feature, ask — do NOT read ahead speculatively.

## Steps

1. **Survey the codebase once.** Read the project structure broadly — directory
   layout, key source files, entry points, config, README. Identify discrete
   user-facing features and modules. Right granularity: a "feature" is something
   the AI might propose as a new work (collision target), not a single function.
   Too fine = noise; too coarse = useless.

2. **Check existing coverage.** Read `scope/scopefile.md`. Any feature already
   recorded (any status) does not go on the proposal list — skip it entirely.

3. **Propose the feature list.** Present a numbered table:

   | # | proposed id | title | apps | one-line desc |
   |---|-------------|-------|------|---------------|

   Propose ids as the next available `NNNN-slug` values continuing from the
   highest existing id in the scopefile (or `0001-slug` if scope is empty).
   Wait for the user to approve, trim, or rename. **Do not proceed until
   confirmed** — this is the hard gate.

4. **For each approved feature in order:**
   a. `litespec backfill <id> --title "<title>" --apps <apps> --desc "<desc>"`
   b. Open `litespec/scope/<id>.spec.md` and replace the placeholders:
      - `## Summary` — 2–4 sentences: what this feature does, why it exists,
        its key design decisions (the "why" that isn't obvious from the files)
      - `## Key files` — a short bullet list of the load-bearing source files;
        the ones a developer would read first for a deep dive into this feature

5. **Report.** Tell the user how many specs were added and suggest
   `/ls:pulse` to see the updated scopefile coverage.

## Note

Backfilled specs have no wip/ lifecycle, no guardrail history, and no brief or
debrief. They are reference records, not delivery records. Keep the Summary
honest about what was built — not aspirational.
