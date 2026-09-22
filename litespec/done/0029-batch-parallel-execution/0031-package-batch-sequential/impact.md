## How

This work is prompt-driven — the two entry points are slash commands, not CLI
verbs. The CLI gains one helper command that makes the prompts practical.

### CLI — `src/commands/package-status.ts` (new)
`litespec package-status <pkg>` — discovers the named package, iterates children
in `order` sort, emits each child's `id`, `title`, `status`, and `order` as JSON
(and a human-readable table). Used by the prompt's review gate to present a
summary without the agent having to iterate N `litespec status` calls manually.

Registers as `registerPackageStatusCommand(program)`.

### Prompt — `prompts/ls-next.md`
Add a **`--auto <pkg>` mode** section after the existing "One step vs `--auto`"
section:

```
## --auto <pkg> — package design phase

1. Run `litespec wave-groups <pkg> --json` → get ordered waves.
2. For each wave (wave 0 first), for each child id in the wave:
   a. Check child status via `litespec status <id> --json`.
   b. If status is `checked` or beyond — skip.
   c. Otherwise run brief → impact → todo → :check for this child (one at a time,
      sequentially within the wave). Stop on any :check failure; report which
      child failed and why; do NOT continue to the next child.
3. After all children reach `checked` — present the **review gate**:
   - Run `litespec package-status <pkg>` for the summary table.
   - Print each child's impact.md and todo.md inline (the full content, not a
     summary) so the user can read the full design.
   - Say: "All N children are checked. Review the designs above, then run
     `/ls:go --auto <pkg>` to proceed to implementation."
   - STOP — do not proceed to :go without explicit user action.
```

### Prompt — `prompts/ls-go.md`
Add a **`--auto <pkg>` mode** section:

```
## --auto <pkg> — package implementation phase

Precondition: all package children must be `checked`. If any are not, direct the
user to run `/ls:next --auto <pkg>` first.

1. Run `litespec wave-groups <pkg> --json` → get ordered waves.
2. For each wave, for each child id in the wave:
   a. Check status — skip if `done`.
   b. Run `/ls:go` on the child (sequential, one at a time within the wave for
      this work; 0035 upgrades multi-child waves to parallel).
   c. On success → run `/ls:done` on the child.
   d. On failure (guardrails fail or :go can't complete) — stop, report the
      child id and error, and ask the user how to proceed before continuing.
3. After the last child is `done` → report package complete.
```

Note: 0035 will replace step 2b with parallel dispatch for multi-child waves.
The prompt should be written so 0035 can swap in the wave dispatch call cleanly
(a single paragraph/step, not spread across multiple bullet points).

## How not

- **No CLI-level `litespec next --auto`** — `ls:next` is a prompt, not a CLI
  verb. Adding it to the CLI would duplicate the loop logic in a non-agent context
  where it can't run (`:go` needs an agent). Keep the automation at the prompt
  layer where agents live.
- **Don't run :go inside `--auto <pkg>` from ls:next** — `--auto` on ls:next
  is design-phase only. This mirrors the existing single-work `--auto` rule (stop
  before `:go`). The user always opts into implementation explicitly.
- **Don't parse all impact.md files in the review gate summary** — just print them
  raw inline. The user reads them; the agent doesn't need to summarise them.

## Conventions followed

- **Judgement in prompts, mechanics in CLI** (prompts conventions) — `ls-next.md`
  and `ls-go.md` call `litespec wave-groups` and `litespec package-status` for
  data; no file moves or index manipulation in the prompt itself.
- **`registerXCommand(program)` per command** (cli conventions) — new command
  follows `registerPackageStatusCommand(program)` pattern.
- **Dual output** (cli conventions) — `package-status` uses `emit(ctx, ...)`.
- **Mirror existing prompts for house style** (prompts conventions) — new `--auto
  <pkg>` sections use the same numbered steps + code-block format as existing
  prompt sections.
- **Context budget documented** (prompts conventions) — the `--auto <pkg>` mode
  section states exactly what it reads (wave-groups output, individual status).

## Files to touch

1. `src/commands/package-status.ts` — new file: `registerPackageStatusCommand`
2. `src/cli/index.ts` — import and register `registerPackageStatusCommand`
3. `prompts/ls-next.md` — add `--auto <pkg>` mode section
4. `prompts/ls-go.md` — add `--auto <pkg>` mode section
5. `test/cli/package-status.test.ts` — new file: vitest for `package-status` command
