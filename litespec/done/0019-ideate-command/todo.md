## Agent tasks
- [x] Author `prompts/ls-ideate.md`, mirroring the house style of
  `prompts/ls-pulse.md` / `prompts/ls-work.md`:
  - [x] Frontmatter: `name: ls-ideate` (matches file stem) + a `description:`
    saying when to use it (brainstorm/develop a rough, unfinished idea until it's
    ready for `/ls:work`).
  - [x] Intro (1–2 lines): the gap it fills — a thinking space upstream of
    `/ls:work` where intent is talked into shape before it becomes work.
  - [x] `## Context budget`: minimal — a conversation, not a read. Does NOT read
    `litespec/notes.md`, specs, or code; MAY optionally glance at
    `scope/scopefile.md` only to relate the idea to existing work.
  - [x] `## Steps` (numbered, imperative): (1) take the rough idea from args, else
    ask for it; (2) develop it conversationally one focused move at a time
    (clarifying question / proposed alternative / decision), covering why, wanted
    outcome, scope, constraints, and what "done" looks like — outcome level, never
    implementation; (3) periodically reflect understanding back; (4) when intent is
    clear enough, propose the handoff (e.g. "I think I fully understand what you're
    trying to achieve — should we move to `/ls:work` to get going?"), without
    forcing premature closure; (5) on agreement, summarise the shaped idea (why &
    what) and hand off to `/ls:work` starting from that summary.
  - [x] State it mutates nothing itself — the only state change is the downstream
    `/ls:work` the user opts into.
- [x] Sanity-check convention alignment: file at `prompts/ls-ideate.md`, frontmatter
  `name` matches stem, uses only the existing section shapes (frontmatter +
  `## Context budget` + numbered `## Steps`), terse imperative voice.

## Human tasks
- [ ] Run `litespec install` so `prompts/ls-ideate.md` is copied to
  `.claude/commands/ls/ideate.md` and invocable as `/ls:ideate`.
- [ ] Dogfood: invoke `/ls:ideate` on a rough idea and confirm it (a) never reads
  the notes backlog, (b) stays genuinely conversational, and (c) proposes the
  `/ls:work` handoff once the intent is clear. (Prompt-only work → no vitest;
  validation is review + dogfooding per doc/testing.md.)
