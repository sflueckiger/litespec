## How

### `prompts/ls-work.md` — two additions

**Step 3 (single work):** after "Set the `desc:` frontmatter to a one-line
summary (this is what the index shows)." add:

> Then run `litespec index` to refresh the scopefile with the correct description
> (the CLI reindexes on `litespec new` before the desc is filled, so this second
> call is what makes the description visible).

**Step 4 (package):** after "Batch-write the brief for every child up front
(briefs are short & cheap)." add:

> After writing all child briefs and their `desc:` fields, run `litespec index`
> once to refresh the scopefile.

Both additions are short inline sentences appended to the existing step text —
no structural changes to the prompt.

## How not

- **Don't fix this in `src/commands/new.ts`** — the CLI can't wait for the agent
  to fill in the desc; the reindex has to happen after the agent writes the brief.
  A CLI-side "delay reindex" approach would require the agent to explicitly trigger
  indexing anyway, which is the same outcome.
- **Don't add a separate step** — appending to the existing steps keeps the prompt
  compact and co-locates the reminder with the action it follows.

## Conventions followed

- Imperative instructions appended inline (prompts conventions: Language & style —
  direct, terse, state the why only where it changes behaviour).
- Mechanics via CLI (`litespec index`); no new prompt structure invented
  (prompts conventions: Patterns — mechanics in CLI, mirror existing prompt style).

## Files to touch

1. `prompts/ls-work.md` — two inline additions (end of step 3, end of step 4)

## Test coverage exemption

`apps: prompts` only. No `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
