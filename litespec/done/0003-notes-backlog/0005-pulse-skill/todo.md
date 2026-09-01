## Agent tasks
- [x] Create `prompts/ls-pulse.md` with YAML frontmatter: `name: ls-pulse` (matches stem) + a `description` saying when to use it (recall: where the project stands + backlog at a glance).
- [x] Write `## Context budget`: `wip/**/brief.md` frontmatter + `litespec/notes.md` (via `litespec note list`) ONLY — no full specs, no `scope/` specs, no code.
- [x] Write numbered `## Steps` (terse imperative): (1) read in-flight from `wip/**/brief.md` frontmatter — id/title/status/package/order — NOT the scopefile (post-0008 it's implemented-only; see note #5); read backlog via `litespec note list --json`. (2) Report **In flight** (works/packages + statuses; packages show unfinished child by `order`; empty → "nothing in flight") then **Backlog** (top few per section; empty → "backlog empty"). (3) Nudge one obvious next action (`/ls:work` to promote a note, or `/ls:next`).
- [x] Verify house style matches existing prompts: frontmatter + Context budget + numbered Steps; terse imperative; mechanics via CLI (`litespec note list`), judgement in prompt; no new section shapes; read-only (no mutation).

## Human tasks
- [x] Dogfood: run `litespec install` then invoke `/ls:pulse` in a repo with in-flight work + notes; confirm it reports in-flight (from `wip/`) + backlog + a next-action nudge, and reads nothing beyond the budget.

## Test coverage
Prompt-only work (app: prompts). No unit-testable code; per `doc/testing.md` prompt
files are validated by review + dogfooding, so no unit coverage task is required
(the "where applicable" rule). The human dogfood task above is that validation.
