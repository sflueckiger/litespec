## Agent tasks

- [ ] `src/core/coordinator.ts` — new file:
      - Export `MergeOutcome`, `BranchMergeResult`, `CoordinatorResult` types
      - Export `coordinatorMerge(branches: string[], repoRoot: string): CoordinatorResult`
      - Skip empty branch names (single-child fast-path)
      - For each branch: `git merge --no-edit <branch>` → on success run
        `litespec guardrails` → on regression `git reset --hard HEAD~1` + halt
      - On merge conflict: try `git merge -s recursive -X ours` → on failure
        `git merge --abort` + halt with overlapping conflict message
      - Populate `results` array throughout; return `{ results, halted, haltedOn }`
- [ ] `src/commands/coordinator-merge.ts` — new file: `registerCoordinatorMergeCommand(program)`:
      `litespec coordinator-merge <branches...>` → calls `coordinatorMerge`,
      emits result; on halt emits human-readable report: branch, reason, next steps
- [ ] `src/cli/index.ts` — import and register `registerCoordinatorMergeCommand`
- [ ] `prompts/ls-coordinator.md` — new file:
      frontmatter: `name: ls-coordinator`, `description: Guide an agent through
      merging parallel worker branches — optimistic auto-resolve, halt+report on conflict.`
      Steps: (1) call `litespec coordinator-merge <branches> --json`, (2) on
      `halted: true` → display halt report, ask user to resolve and re-run or
      abort, (3) on success → report all branches merged
- [ ] `test/core/coordinator.test.ts` — new file, vitest (mock `spawnSync`):
      - all branches merge cleanly → `halted: false`, all `merged`
      - guardrail regression on 2nd branch → `halted: true`, `haltedOn` = 2nd branch,
        1st branch result is `merged`
      - overlapping conflict → `halted: true` with reason string
      - empty branch name in list → skipped (not in results)
- [ ] Run `npm test` — all pass

## Human tasks

- [ ] On a test repo with two branches, run `litespec coordinator-merge <b1> <b2>`
      and verify it merges both cleanly (or halts with a readable report on conflict)

## Test coverage note
`guardrails.unit` is on; apps: cli + prompts. Tests in `test/core/coordinator.test.ts`
cover the CLI logic. `prompts/ls-coordinator.md` is prompt-only and exempt from
unit tests per `doc/testing.md`; validated by review and dogfooding.
