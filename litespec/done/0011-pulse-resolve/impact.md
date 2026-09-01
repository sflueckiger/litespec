## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

Prompt-only change. Edit `prompts/ls-pulse.md` to add a **`--resolve` mode**; the
plain read-only pulse stays exactly as-is. No CLI change — reconciliation shells
out to the existing `litespec note` commands (`list`, `resolve`, `add`).

Restructure `ls-pulse.md` into two modes under the existing frontmatter:
- **Default (read-only pulse)** — the current Steps, unchanged in behaviour.
- **`## Mode: --resolve`** — a new section that reconciles the backlog:

  1. **Read the cheap sources.** `litespec note list --json` (the open items) +
     `scope/scopefile.md` (the index of every work by lifecycle:
     Backlog/Ready/In progress/Done). This is the whole default budget.
  2. **Match each open follow-up / idea against the index.** For each note, judge
     whether an in-flight or delivered work already covers it. Three verdicts:
     *covered* (name the id/package + one-line reason), *stale* (premise no longer
     true — covered but the note text is now misleading), or *no match* (leave
     untouched, never guess).
  3. **Escalate only on a hunch, one rung at a time, with permission** — reuse the
     `/ls:work` ladder verbatim: scopefile → ask before opening the named
     `scope/<id>.spec.md` → ask again before reading code. Never read ahead.
  4. **Present candidates and decide per item.** List only the notes it believes
     are covered/stale, each with its covering id + reason. For each, the user
     chooses: **resolve** (`litespec note resolve <id>`), **rewrite/narrow** (there
     is no edit command → `litespec note resolve <id>` then `litespec note add
     <text> --kind <k>` for the replacement), or **keep**. Mutate nothing without
     an explicit choice; support "resolve all shown" / "none" as shortcuts.
  5. **Re-report.** After the user's choices, run the default pulse report so the
     cleaned state is visible, and nudge one next action.

Also **correct the stale claim** in the default mode's step 1 ("In flight comes
from `wip/`, NOT the scopefile … it can't show the frontier") — since 0009 the
scopefile has an `In progress` section, so the pulse should read in flight from
the index, consistent with the `--resolve` budget. (This is the fix note #5 asks
for, and makes both modes read the same source.)

The prompt is the source of truth; it reaches agents via `litespec install`
(copies to `.claude/commands/ls/pulse.md`) — a separate, existing step, not part
of this work.

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **No new CLI command** (`litespec note reconcile` etc.). Judgement — "is this
  note covered?" — belongs in the prompt; the CLI only does deterministic
  mechanics (convention: judgement in prompts, mechanics in the CLI). `resolve`
  already exists.
- **No auto-resolve / bulk-prune without confirmation.** Coverage is a judgement
  call and can be wrong; every mutation is user-chosen. Read-only-by-default is
  the pulse's contract.
- **No new note "edit" verb.** Rewrite = resolve + add, reusing existing commands;
  not worth a CLI change for this work.
- **Don't fold `--resolve` into plain `/ls:pulse`.** Plain pulse must stay
  read-only (never mutates) — the mode is explicit and opt-in.
- **Don't read the whole tree or every spec** to check coverage — scopefile first,
  escalate one rung at a time with permission.

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- `prompts/ls-pulse.md` — add the `## Mode: --resolve` section; extend the
  `## Context budget` to allow `scope/scopefile.md` + `litespec note` calls (and,
  under the ladder, a named spec); fix the stale wip-vs-index claim in default
  step 1. Update the frontmatter `description` to mention the `--resolve` mode.

_(No source/tests touched — prompt-only work; see Conventions followed.)_

## Conventions followed

- **prompts/structure & style** — keeps YAML frontmatter + `## Context budget` +
  numbered steps; adds a mode section mirroring existing prompt shape; terse
  imperative voice; states *why* only where it changes behaviour (why plain pulse
  stays read-only).
- **Judgement in prompts, mechanics in the CLI** (prompts + architecture) — all
  file/backlog mutation shells out to `litespec note resolve/add`; the prompt only
  decides.
- **Permission-gated escalation ladder** (shared + prompts) — reused verbatim from
  `/ls:work`: index → named doc/spec → code, one rung at a time with the user's OK.
- **Progressive disclosure / small context budget** (shared) — reconciliation
  reads only the notes JSON + scopefile by default.
- **Generated, never hand-maintained** (shared) — reads `scope/scopefile.md` as the
  derived index rather than crawling `wip/`; this is also why default-mode step 1's
  wip-only claim is corrected.
- **Testing** (testing.md) — prompt-only work is exempt from unit coverage ("where
  applicable" rule); validated by review + dogfooding.
