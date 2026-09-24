## Agent tasks

- [ ] Create `prompts/ls-ask.md` with frontmatter (`name: ls-ask`, description),
      `## Context budget` (free tier: scopefile + litespec/doc/; everything else
      gated), and `## Steps` (3 steps: answer cheap first, escalate one file at a
      time with permission, answer and stop) including explicit HOW-NOTs

## Human tasks

- [ ] Ask `/ls:ask` a question about the codebase and verify it answers from the
      scopefile without opening source files; then ask a deeper question and verify
      it names exactly which file it needs before reading

## Test coverage exemption

`apps: prompts` only. No `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
