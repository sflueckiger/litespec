## How

### New file — `litespec/doc/batch-execution.md`

Sections (in order):

**What it does** — one paragraph. Problem: N×3 manual steps per package.
Solution: two entry points (`ls:next --auto <pkg>` and `ls:go --auto <pkg>`) that
drive the full lifecycle automatically with a review gate between phases.

**The deps: model** — explain the `deps:` frontmatter field on works, the
`--deps <ids>` flag on `litespec new work`, and how wave enumeration works:
wave 0 = no deps, wave N = all deps in prior waves. Include a small ASCII diagram
for a 3-child example (A, B→A, C→A → waves: [A], [B,C]).

**Running a batch — design phase** — `ls:next --auto <pkg>`: what it does
(iterate waves, brief→check each child), what the review gate looks like (all
impact/todo inline), what the user does (read and approve), then `/ls:go --auto`.

**Running a batch — implementation phase** — `ls:go --auto <pkg>`: single-child
waves run inline; multi-child waves dispatch parallel workers via worktrees.
Explain the `[<id>] ` prefix on worker output.

**Coordinator merge** — explain optimistic merge: what auto-resolves (non-
overlapping hunks, `-X ours`), what causes a halt (overlapping logic, guardrail
regression), what the user sees on halt (branch, reason, next steps: "resolve
manually and re-run `litespec coordinator-merge`" or "abort").

**Worked example** — a concrete 3-child package (`A`, `B` depends on `A`,
`C` independent of both): show the `new work --deps` commands, the wave output
(`Wave 0: [A]`, `Wave 1: [B, C]`), and the coordinator merge step.

### `litespec/doc/architecture.md` — two additions

1. Under "Service layout" → `src/commands/*` list: add `wave-groups`,
   `wave-run`, `coordinator-merge`, `package-status`, `run-headless` to the
   command list description.
2. Add a new "Batch execution subsystem" paragraph after "Service layout":
   brief description of the wave engine, coordinator, and headless registry;
   refer to `doc/batch-execution.md` for the full user guide.

## How not

- **Don't put the guide in `README.md`** — project-level docs live in
  `litespec/doc/`; README is for the npm package user, not the project workflow.
- **Don't repeat the API** — the guide describes the user-facing commands and
  concepts; it doesn't duplicate the CLI `--help` text or the prompt steps
  verbatim. Refer to the prompts for the full decision logic.

## Conventions followed

- **Terse, direct writing** (shared conventions) — state the load-bearing thing
  and stop; explain *why* where it changes behaviour.
- **Progressive disclosure** (shared conventions) — the guide starts with the
  overview, drills into mechanics only as needed; the worked example is at the end.
- **Durable truth lives in `doc/`** (shared conventions, architecture.md) — new
  doc goes in `litespec/doc/`; `architecture.md` updated to reference it.

## Files to touch

1. `litespec/doc/batch-execution.md` — new file: user guide
2. `litespec/doc/architecture.md` — add 2 additions described above

## Test coverage exemption
`apps: shared`. No `src/` or `prompts/` changes. Exempt from `guardrails.unit`
per `doc/testing.md`. Validated by review.
