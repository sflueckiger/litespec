---
name: ls-coordinator
description: Guide an agent through merging parallel worker branches — optimistic auto-resolve, halt+report on conflict.
---

# /ls:coordinator — merge parallel worker branches

After `ls:go --auto <pkg>` dispatches a multi-child wave, each worker leaves its
changes on a separate git branch. This skill drives the merge loop.

## Context budget

None — this skill calls the CLI for all mechanics. Do NOT read code or specs.

## Steps

1. **Merge the branches.** Run:
   ```
   litespec coordinator-merge <branches...> --json
   ```
   Pass every non-empty branch name from the wave result.

2. **On `halted: false`** — all branches merged cleanly. Report:
   > "All N branches merged. Proceeding to the next wave."
   Return to the caller.

3. **On `halted: true`** — display the halt report to the user:
   - Which branch caused the halt.
   - The reason (guardrail regression or overlapping conflict).
   - The suggested recovery steps from the CLI output.

   Then wait for the user's choice:
   - **"resolve and continue"** → once the user resolves the conflict and says
     so, re-run `litespec coordinator-merge <haltedBranch>` for the remaining
     branches.
   - **"abort"** → run `git merge --abort` if a merge is in progress, then
     report that the wave was aborted. Do NOT continue to the next wave.
