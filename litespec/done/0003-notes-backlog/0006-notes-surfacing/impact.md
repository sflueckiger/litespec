## How
Two existing prompt files edited in place, mirroring house style. No code, no CLI
changes — mechanics go through `litespec note` (from 0004); judgement stays in the
prompts.

1. **`prompts/ls-done.md` — add a "capture deferred follow-ups" step.** Insert a new
   numbered step **after** step 3 ("Fill the spec summary") and **before** the final
   confirm step (which becomes the last step): after finalising, if the work
   surfaced items that are *actionable later* (follow-ups, findings, ideas) rather
   than durable area-knowledge, add each to the parking lot via
   `litespec note add "<text>" [--kind followup|idea|input|question] --from <id>` —
   instead of burying them in the spec's `## Notes` (reserve `## Notes` for durable
   knowledge about the area). Skip if none. Add a short parenthetical marking the
   future `/ls:ideate` feed ("(future: `/ls:ideate` will consume captured ideas)").

2. **`prompts/ls-next.md` — surface the backlog when the frontier is empty.** In
   step 2 (**Disambiguate**), add a leading branch: if **nothing** is in flight,
   surface the backlog with `litespec note list` and offer to promote an item into a
   work via `/ls:work` (point to `/ls:pulse` for the full picture), then stop. Same
   `/ls:ideate` parenthetical marker. This only adds the empty-frontier branch; it
   does NOT change how the frontier itself is detected (that source fix belongs to
   0009).

3. **`/ls:ideate` hook — record, don't build.** `/ls:ideate` doesn't exist yet; it's
   already tracked as backlog idea **#4**. Capture the intended in/out feed only as
   the two inline parentheticals above (1 & 2) so the hook isn't forgotten — no new
   command, no new section.

## How not
- Do NOT change how `ls-next` **detects** the frontier (currently reads the
  scopefile). That source is stale post-0008 and is **0009**'s job to fix — keep
  0006 to the backlog wiring only, or the two works collide.
- Do NOT build `/ls:ideate` here — only leave the marker; idea #4 owns it.
- Do NOT add or change any CLI — `litespec note add/list` already exist (0004); this
  is prompts-only.
- Do NOT invent new section shapes — insert/renumber steps in place; terse
  imperative; mirror the existing prompts.
- Do NOT redirect the spec's `## Notes` wholesale to notes.md — `## Notes` stays for
  durable area-knowledge; only *actionable, deferred* items go to the backlog.

## Files to touch
- `prompts/ls-done.md` — insert the "capture deferred follow-ups" step (renumber the
  final confirm step); add the `/ls:ideate` marker.
- `prompts/ls-next.md` — add the empty-frontier backlog-surfacing branch to step 2;
  add the `/ls:ideate` marker.

Bounded surface: two existing prompt files, no code, no CLI. Validated by review +
dogfooding (prompts aren't unit-tested), per doc/testing.md.

## Conventions followed
- prompts/Structure: keeps frontmatter + Context budget + numbered Steps; edits
  steps in place, renumbering as needed — no new section shapes.
- prompts/Language & style: terse imperative; state *why* only where it changes
  behaviour (why frontier detection is left to 0009).
- prompts/Patterns: mechanics via the CLI (`litespec note add/list`), judgement in
  the prompt; mirrors existing prompts. Escalation ladder respected — backlog read
  is index-level (`note list`), no full specs/code.
- prompts/Testing + doc/testing.md: prompt-only work, validated by review +
  dogfooding; no unit-testable code (the "where applicable" exemption).
- architecture/Interactions: prompts never do file moves/index work by hand — they
  call the CLI; no new deps.
