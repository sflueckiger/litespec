## How

### Core — `src/core/coordinator.ts` (new file)

**Types:**
```typescript
export type MergeOutcome = 'merged' | 'halted';
export interface BranchMergeResult {
  branch: string;
  outcome: MergeOutcome;
  reason?: string; // populated on 'halted'
}
export interface CoordinatorResult {
  results: BranchMergeResult[];
  halted: boolean;
  haltedOn?: string; // branch name that caused the halt
}
```

**Function: `coordinatorMerge(branches: string[], repoRoot: string): CoordinatorResult`**

For each branch in order:
1. Attempt `git merge --no-edit <branch>` in `repoRoot`.
2. **If merge succeeds (exit 0):**
   - Run `litespec guardrails` (via `spawnSync`) on the merged state.
   - If guardrails pass → `outcome: 'merged'`, continue.
   - If guardrails fail → `git merge --abort` then `git reset --hard HEAD~1` to
     revert; `outcome: 'halted'`, `reason: 'guardrail regression: <output>'`; stop
     and return `{ results, halted: true, haltedOn: branch }`.
3. **If merge fails (exit non-0, conflicts):**
   - Check git conflict markers: if the conflicting hunks are in non-overlapping
     regions (no adjacent markers in the same hunk) → run `git merge -s recursive
     -X ours` for a safe auto-resolve fallback; if that also fails → halt.
   - If truly overlapping (same region) → `git merge --abort`;
     `outcome: 'halted'`, `reason: 'overlapping conflict in <file>:<lines>'`;
     stop and return `{ results, halted: true, haltedOn: branch }`.
4. Any worker branch with an empty name (single-child fast-path from 0033) → skip.

### Command — `src/commands/coordinator-merge.ts` (new file)
`litespec coordinator-merge <branches...>` — calls `coordinatorMerge`, emits the
result via `emit(ctx, ...)`. On `halted: true`, emits a human-readable halt report:
which branch, the reason, and instructions to resolve and re-run or abort.

Registers as `registerCoordinatorMergeCommand(program)`.

### Prompt — `prompts/ls-coordinator.md` (new file)
A new skill `ls:coordinator` that an agent coordinator uses to drive the merge loop
when operating in agent mode (as opposed to the CLI being called programmatically).
Frontmatter: `name: ls-coordinator`, `description: Guide an agent through merging
parallel worker branches — optimistic auto-resolve, halt+report on conflict.`
Steps: (1) call `litespec coordinator-merge <branches> --json`, (2) on halted →
display the halt report and wait for user guidance (continue/abort), (3) on success
→ report all branches merged and return.

### CLI — `src/cli/index.ts`
Import and register `registerCoordinatorMergeCommand`.

## How not

- **Don't implement conflict resolution by parsing diff output** — use git's own
  `-X ours` strategy for simple non-overlapping conflicts; only halt when that
  fails. This keeps the implementation small and avoids reimplementing git's merge
  logic in TypeScript.
- **Don't halt on every merge conflict** — the user asked for optimistic merging:
  auto-resolve simple conflicts, halt only on ambiguous/overlapping/regression.
- **Don't use `git rebase`** — rebase rewrites history; `git merge` preserves the
  worker branch's commits and makes the merge history auditable.
- **Don't install `ls-coordinator.md` as a separate install step** — it's a
  `prompts/ls-*.md` file; `litespec install` picks it up automatically.

## Conventions followed

- **Pure function in `core/`** (cli conventions) — `coordinatorMerge` holds the
  logic; the command is a thin wrapper.
- **`registerXCommand(program)` per command** (cli conventions) — `registerCoordinatorMergeCommand`.
- **Dual output** (cli conventions) — `coordinator-merge` uses `emit(ctx, ...)`.
- **Judgement in prompts, mechanics in CLI** (prompts conventions) — `ls-coordinator.md`
  calls `litespec coordinator-merge` for all merge mechanics; the prompt only decides
  what to tell the user on halt.
- **One file per directive: `prompts/ls-<command>.md`** (prompts conventions) —
  new file `prompts/ls-coordinator.md` with `name: ls-coordinator`.

## Files to touch

1. `src/core/coordinator.ts` — new file: types + `coordinatorMerge` function
2. `src/commands/coordinator-merge.ts` — new file: `registerCoordinatorMergeCommand`
3. `src/cli/index.ts` — register `registerCoordinatorMergeCommand`
4. `prompts/ls-coordinator.md` — new file: agent-driven coordinator skill
5. `test/core/coordinator.test.ts` — new file: vitest (mock git/spawnSync):
   - successful sequential merge → all `merged`
   - guardrail regression → halted, previous merged commits intact but halted branch reverted
   - overlapping conflict → halted with reason
   - empty branch name (fast-path) → skipped
