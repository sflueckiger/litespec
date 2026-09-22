## How

This is a prompt-only work. No `src/` changes — 0031 added the `--auto <pkg>`
skeleton; 0033 + 0034 added the CLI primitives. This work upgrades the `ls:go
--auto <pkg>` wave dispatch step to use parallel execution for multi-child waves.

### `prompts/ls-go.md` — replace the sequential wave dispatch step

The `--auto <pkg>` mode section added by 0031 has a "wave dispatch" step written
as a single atomic paragraph (as specified in 0031's impact). Replace that
paragraph with:

```
For each wave returned by `litespec wave-groups <pkg> --json`:
- Single child in wave → run `/ls:go` + `/ls:done` on the child inline
  (no worktree overhead).
- Multiple children in wave:
  1. Call `litespec wave-run --works <ids> --agent <agentId> --json` to
     dispatch all children as parallel worktree workers.
  2. On any `failed` ids in the result → stop, report which workers failed,
     ask the user whether to continue with the succeeded ids' branches or abort.
  3. Call `litespec coordinator-merge <branches> --json` with the `branches`
     from the wave result (skipping empty branches = solo fast-path workers).
  4. On `halted: true` → display the coordinator's halt report; wait for user
     guidance ("resolve and re-run coordinator-merge" or "abort"); do NOT
     auto-proceed.
  5. On clean merge → log wave N complete, continue to next wave.
```

The `<agentId>` is the first entry from `litespec agents detect --json` (or
`claude` if detection returns nothing).

### `prompts/ls-next.md` — add cross-reference note

In the `--auto <pkg>` section, add a one-line note after the design-phase
description:
> "For parallel implementation, run `/ls:go --auto <pkg>` — it dispatches
> independent children as concurrent worktree workers."

## How not

- **Don't change the `ls:next --auto <pkg>` design-phase logic** — the design
  phase is always sequential (can't parallelise brief-writing since each child's
  design informs the next). Only the implementation phase parallelises.
- **Don't hard-code `claude` as the agent** — use `litespec agents detect` so
  it respects the configured agent for the repo.
- **Don't merge failed workers' branches** — if `wave-run` returns failed ids,
  stop before calling `coordinator-merge`; the user decides whether to recover.

## Conventions followed

- **Judgement in prompts, mechanics in CLI** (prompts conventions) — all dispatch
  and merge calls go through `litespec wave-run` and `litespec coordinator-merge`.
- **Mirror existing prompts for house style** (prompts conventions) — the updated
  section uses the same numbered-step format as the rest of `ls-go.md`.
- **Permission-gated escalation** (prompts conventions) — halt on failure; always
  ask before continuing or aborting.
- **Context budget documented** (prompts conventions) — the `--auto <pkg>` section
  is self-contained; no additional reads added beyond what 0031 introduced.

## Files to touch

1. `prompts/ls-go.md` — replace the single-paragraph sequential wave dispatch
   step with the parallel wave dispatch block described above
2. `prompts/ls-next.md` — add one-line cross-reference in the `--auto <pkg>`
   section

## Test coverage exemption
`apps: prompts` only, no `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md` ("prompt-only works are exempt"). Validated by review and
dogfooding.
