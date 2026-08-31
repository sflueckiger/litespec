## How
Three edits, all in existing prompt files (prompts app), mirroring current house style.

1. **`prompts/ls-next.md` — `designed → todo` row.** Change the "do" cell so the
   todo step loads docs before writing: append "(load `doc/conventions/<apps>` +
   `doc/testing.md`)" — matching how the `briefed → impact` row already loads docs.
   This makes coverage tasks match the documented frameworks.

2. **`prompts/ls-next.md` — `briefed → impact` row.** Append a clause requiring
   impact to record a short **"Conventions followed"** note. (We put this in the
   instruction, NOT the `IMPACT_BODY` template constant — see How not.)

3. **`prompts/ls-check.md` — assertion #2.** Rewrite from the one-line "respects
   conventions" into an operational check, at the rigor of #1/#3: open each
   relevant `doc/conventions/<app>` section + `doc/architecture.md`, compare the
   design point-by-point, and reject on any mismatch; confirm impact's
   "Conventions followed" note is present and accurate.

## How not
- **Do NOT edit `IMPACT_BODY` in `src/core/templates.ts`.** That's `cli` app code;
  touching it would trigger the newly-enabled unit guardrail on a non-testable
  string change (the still-open "where applicable" gap). Keep this work
  prompts-only; deliver "Conventions followed" as a prompt instruction instead.
- Do NOT invent new section shapes — edit existing rows/assertions in place.
- Do NOT weaken the existing `briefed → impact` doc-loading; only add to it.

## Files to touch
- `prompts/ls-next.md` — edit the `briefed → impact` and `designed → todo` rows.
- `prompts/ls-check.md` — rewrite assertion #2.

Bounded surface: two existing prompt files, no code. (Separately, `:done` will fix
stale `ls`→`litespec` refs in `doc/conventions/prompts` — doc upkeep, not code.)

## Conventions followed
- prompts/Structure: keeps frontmatter + Context budget + Steps shape; edits rows
  in place. prompts/Language & style: terse imperative. prompts/Patterns: mirrors
  existing prompts, no new shapes; judgement stays in prompts.
