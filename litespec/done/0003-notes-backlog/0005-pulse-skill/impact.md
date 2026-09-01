## How
One new prompt file, mirroring house style — no code, no CLI changes.

**`prompts/ls-pulse.md` (NEW)** — installs as `/ls:pulse` (install auto-discovers
`ls-*.md`; no registration). Same shape as the other prompts: YAML frontmatter
(`name: ls-pulse` matching the stem + `description` saying when to use it), a
`## Context budget` section, and numbered `## Steps`. Terse imperative voice.

The skill is read-only recall — it reports, it never mutates. Structure the steps:

1. **Read the two cheap sources.**
   - *In-flight* comes from `wip/`, NOT the scopefile. Since 0008 the scopefile is
     implemented-only, so it can't show in-flight work (see backlog note #5). Read
     the frontmatter (`id`, `title`, `status`, `package`, `order`) of the `brief.md`
     files under `litespec/wip/**` to list what's in flight + each status. This is
     an index-level read, exactly like `ls-next` step 1 reads `scope/scopefile.md`
     directly — no CLI command exists for this and none is added here.
   - *Backlog* comes from `litespec/notes.md` via `litespec note list --json`
     (mechanics through the CLI, per prompts/Patterns) — its four sections
     (Follow-ups / Ideas / Inputs / Questions) with `#id` and `_(from:)_`.
2. **Report at a glance**, in this order:
   - **In flight** — works/packages + statuses (packages show their unfinished
     child by `order`); empty state: "nothing in flight."
   - **Backlog** — the top handful per section (don't dump everything); empty
     state: "backlog empty."
3. **Nudge one obvious next action** — promote a note via `/ls:work`, or run
   `/ls:next` to advance the frontier. One line, not a menu.

`## Context budget`: the `wip/**/brief.md` frontmatter + `notes.md` (via
`litespec note list`) ONLY. No full specs, no `scope/` full specs, no code — matches
the brief's "scopefile + notes.md only" intent, corrected to `wip/` for in-flight.

## How not
- Do NOT read `scope/scopefile.md` for in-flight status — post-0008 it lists only
  *implemented* work, so it would report nothing in flight (the exact trap note #5
  flags). In-flight authority is `wip/`.
- Do NOT add a `litespec wip`/`litespec list` CLI command here — this work is
  prompts-only; pulse reads `wip/` frontmatter directly, the same index-level read
  `ls-next` already does. (A future CLI helper is a possible follow-up, not this.)
- Do NOT open full briefs/specs or any code — frontmatter + `note list` only; keep
  it cheap so recall stays a habit.
- Do NOT invent new section shapes or mutate anything — mirror existing prompts;
  pulse is pure recall.

## Files to touch
- `prompts/ls-pulse.md` — NEW (the `/ls:pulse` recall skill).

Bounded surface: one new prompt file, no code, no CLI. Validated by review +
dogfooding (prompts aren't unit-tested), per doc/testing.md.

## Conventions followed
- prompts/Naming: `prompts/ls-pulse.md`, `name: ls-pulse` matches the stem.
- prompts/Structure: frontmatter (`name` + `description`) + `## Context budget` +
  numbered `## Steps`; agent-agnostic markdown.
- prompts/Language & style: terse imperative; state *why* only where it changes
  behaviour (why in-flight comes from `wip/`, not the scopefile).
- prompts/Patterns: mechanics via the CLI (`litespec note list`), judgement in the
  prompt; the progressive-disclosure escalation ladder honoured — index-level reads
  only, never the whole tree. Mirrors existing prompts; no new section shapes.
- architecture/Persistence + testing.md: no code, no new deps; prompt validated by
  review/dogfooding, not unit tests.
