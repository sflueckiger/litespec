## Agent tasks

- [ ] Create `prompts/ls-backfill.md` with frontmatter (`name: ls-backfill`,
      description), `## Context budget`, and `## Steps` (5 steps as in impact):
      survey once, check existing coverage, propose list + wait for approval,
      fill each spec (litespec backfill + Summary + Key files), report coverage

## Human tasks

- [ ] Drive `/ls:backfill` against a real brownfield project and verify the
      proposed list is at the right granularity and the filled specs are useful

## Test coverage exemption

`apps: prompts` only. No `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
