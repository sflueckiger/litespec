## Agent tasks

- [ ] `prompts/ls-work.md` step 3 — append after "Set the `desc:` frontmatter
      to a one-line summary (this is what the index shows).": a sentence
      instructing to run `litespec index` to refresh the scopefile, with a brief
      parenthetical explaining why (CLI reindexes before the desc is filled)
- [ ] `prompts/ls-work.md` step 4 — append after the "Batch-write the brief for
      every child up front" bullet: a sentence instructing to run `litespec index`
      once after all child descs are filled

## Human tasks

- [ ] Create a work via `/ls:work` and verify the scopefile shows the correct
      description immediately after the brief is written (without a manual index run)

## Test coverage exemption

`apps: prompts` only. No `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
