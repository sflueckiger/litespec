## Agent tasks

- [ ] `prompts/ls-go.md` — locate the single-paragraph sequential wave dispatch
      step in the `--auto <pkg>` section (added by 0031); replace it with the
      parallel wave dispatch block:
      single child → inline sequential; multi-child → `litespec wave-run --works
      <ids> --agent <agentId> --json`; on `failed` → stop+ask; then `litespec
      coordinator-merge <branches> --json`; on `halted` → display halt report,
      wait for user; on clean → log and continue to next wave
- [ ] `prompts/ls-next.md` — add one-line cross-reference in `--auto <pkg>`
      section: "For parallel implementation, run `/ls:go --auto <pkg>` — it
      dispatches independent children as concurrent worktree workers."

## Human tasks

- [ ] Review both prompt files to ensure the new steps read clearly and follow
      the house style of the rest of each prompt

## Test coverage exemption
`apps: prompts` only. No `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review and dogfooding.
