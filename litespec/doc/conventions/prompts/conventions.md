# prompts conventions

## Language & style
Direct, imperative instructions to the agent ("Read...", "Ask...", "Do NOT...").
Terse. State the *why* only where it changes behaviour (e.g. why `--auto` stops
before `:go`).

## Naming
One file per directive: `prompts/ls-<command>.md` (e.g. `ls-work.md`,
`ls-onboard.md`). The frontmatter `name:` matches the filename stem (`ls-<command>`).

## Structure
Every prompt is agent-agnostic markdown with:
- YAML frontmatter: `name` + `description` (the description says when to use it).
- A `## Context budget` section stating exactly what the command may load.
- Numbered `## Steps` (or mode sections) that shell out to the `litespec` CLI for
  all mechanics (`litespec new`, `litespec draft`, `litespec status`,
  `litespec done`, ...).

## Patterns
- **Judgement in prompts, mechanics in the CLI.** Prompts never do file moves or
  index regeneration by hand — they call the CLI.
- **Permission-gated escalation ladder** for reading below the index: index → the
  named doc → the specific code, one rung at a time, always with the user's OK.
  (HOW NOT: never read the whole tree or read ahead without permission.)
- Mirror existing prompts for house style; do not invent new section shapes.

## Testing
Prompt files are not unit-tested; they're validated by review and by dogfooding
(driving a real work through the loop).
