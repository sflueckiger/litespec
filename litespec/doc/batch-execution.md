# Batch execution

## What it does

Without batch execution, driving a package of N works through the full lifecycle
takes N×3 manual commands (`/ls:next` for design, `/ls:go` for implementation,
`/ls:done` for archival) — plus a review pause between design and implementation.
Two entry points compress this:

- **`/ls:next --auto <pkg>`** — design phase: drive every child in the package
  from `briefed` all the way to `checked`, then surface a single review gate
  (all impact/todo in one pass) so the user can approve before code is written.
- **`/ls:go --auto <pkg>`** — implementation phase: implement every child in
  order, dispatching parallel workers for multi-child waves and merging them back
  to main with the coordinator.

## The deps: model

Each child work can declare the sibling ids it depends on via `deps:` in its
frontmatter:

```yaml
---
id: 0032-headless-registry
deps: [0030-deps-model, 0031-package-batch-sequential]
---
```

Set `deps:` when creating a work with `litespec new work`:

```
litespec new work "my child" --package 0029-my-pkg --deps 0030-sibling-a,0031-sibling-b
```

`wave-groups` then runs Kahn's topological sort on the children:
- **Wave 0** — children with no deps (or only deps outside the package)
- **Wave N** — children whose deps are all satisfied in prior waves

Example — package with three children where B depends on A and C is independent:

```
Children: A (no deps), B (deps: A), C (no deps)

Wave 0: [A, C]
Wave 1: [B]
```

A cycle (A→B→A) is an error: `litespec wave-groups` throws before anything runs.

## Running a batch — design phase

```
/ls:next --auto <pkg>
```

1. Enumerates waves via `litespec wave-groups <pkg> --json`.
2. Iterates children in wave order; for each, advances from `briefed` → `designed`
   → `todo` → `checked` (brief → impact → todo → `:check`). Stops on `:check`
   failure and asks how to proceed.
3. After all children are `checked`, surfaces a **review gate**: all
   impact/todo files displayed inline so the user can read them in one pass.
4. On approval: direct the user to `/ls:go --auto <pkg>` to start implementation.

The review gate is the hard stop between phases — the agent never auto-proceeds
into `:go` from `--auto` mode.

## Running a batch — implementation phase

```
/ls:go --auto <pkg>
```

**Precondition:** all children must be `checked`. If any are not, run the design
phase first.

For each wave:

- **Single child** — runs `/ls:go` + `/ls:done` inline, no worktree overhead.
  On failure, stops and asks the user how to proceed.
- **Multiple children** — dispatches parallel workers via
  `litespec wave-run --works <ids> --agent <agentId>`. Each worker runs in its
  own git worktree on a fresh branch. Output is prefixed with `[<id>] ` so
  streams from concurrent workers stay identifiable. On any worker failure, stops
  and asks whether to continue with the succeeded branches or abort.

After each multi-child wave, calls the coordinator to merge branches back.

## Coordinator merge

After a multi-child wave, the coordinator attempts to merge each worker branch
optimistically:

1. `git merge --no-edit` — fast path for clean non-overlapping changes.
2. Runs `litespec guardrails` after the merge — if tests regress,
   `git reset --hard HEAD~1` reverts the merge and the coordinator halts.
3. On a merge conflict: retries with `-X ours` (accept our branch's version of
   conflicting hunks) then re-runs guardrails. If that also fails or the conflict
   is unresolvable, `git merge --abort` and halt.

On **halt**, the user sees:
- which branch caused the halt and why (conflict / regression),
- the failing guardrail output (on regression),
- recovery options: "resolve manually and re-run `litespec coordinator-merge <branch>`" or "abort".

Auto-resolved conflicts (`-X ours`) can silently drop a worker's change when two
workers touched the same hunk. The guardrail re-run catches regressions but not
semantic disagreements — for those, halt manually and review both branches.

## Worked example

Package `0099-example` with three children: `A` (no deps), `B` (depends on `A`),
`C` (no deps).

**Create the works:**

```
litespec new package "example"
litespec new work "child-a" --package 0099-example --order 1 --apps cli
litespec new work "child-b" --package 0099-example --order 2 --apps cli --deps 0100-child-a
litespec new work "child-c" --package 0099-example --order 3 --apps cli
```

**Check wave grouping:**

```
litespec wave-groups 0099-example --json
# { "waves": [["0100-child-a","0102-child-c"], ["0101-child-b"]] }
```

**Design phase:**

```
/ls:next --auto 0099-example
# → designs A, B, C in wave order → review gate → awaits /ls:go
```

**Implementation phase:**

```
/ls:go --auto 0099-example
# Wave 0: A and C run in parallel worktrees
#   [0100-child-a] Implementing …
#   [0102-child-c] Implementing …
# Coordinator merges litespec-worker/0100-child-a → merged
# Coordinator merges litespec-worker/0102-child-c → merged
# Wave 1: B runs inline (single child, no worktree)
# Package 0099-example complete.
```
