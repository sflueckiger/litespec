# Debrief — 0018-auto-resolve-covered-notes

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T14:34:37.802Z

## Work
- **id:** 0018-auto-resolve-covered-notes
- **title:** Auto-resolve covered notes at brief conclusion
- **type:** feature
- **apps:** cli, prompts

## Guardrails
### unit — PASS (1007ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/notes.test.ts (6 tests) 11ms
 ✓ test/core/frontmatter.test.ts (5 tests) 19ms
 ✓ test/core/scopefile.test.ts (4 tests) 34ms
 ✓ test/cli/json-output.test.ts (3 tests) 9ms
 ✓ test/cli/new-covers.test.ts (3 tests) 15ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 15ms
 ✓ test/core/guardrails.test.ts (4 tests) 115ms

 Test Files  10 passed (10)
      Tests  37 passed (37)
   Start at  16:34:37
   Duration  477ms (transform 215ms, setup 0ms, collect 1.01s, tests 230ms, environment 1ms, prepare 842ms)
```

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->
New file `test/cli/new-covers.test.ts` (+3 vitest cases), command-level via `runCli`
against a temp root:
- **resolves the covered notes and records them on the work frontmatter** — seeds two
  notes, `new work sample --covers <id>`; the covered note is gone from `readNotes`,
  the other remains, and the work's `brief.md` has `covers: [id]`.
- **leaves notes untouched and adds no covers key when --covers is absent** — the
  default path is unchanged (no `covers` frontmatter, notes intact).
- **rejects a missing note id and creates no work** — `--covers 999` throws
  "No note(s) found: #999" and no work dir is written (up-front validation).

The `prompts/ls-work.md` change is prompt-only (validated by review, not unit-tested).

## Transition
- **promoted spec:** litespec/scope/0018-auto-resolve-covered-notes.spec.md
- **archived to:** litespec/done/0018-auto-resolve-covered-notes

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
This whole session repeated a manual dance: promote a backlog note into a work, build
it, then hand-resolve the note (at `:done` or via `/ls:pulse --resolve`). Note #7
captured the friction; this work removes it. The linkage between a note and the work
that addresses it is known exactly once — when `/ls:work` writes the brief — so that's
where it's now captured: `litespec new work --covers <ids>` records the ids on the
work and resolves the notes in the same breath.

The design holds litespec's core split: the CLI does the deterministic mechanic
(validate → record → resolve) and refuses to guess, while the *judgement* of which
notes a work covers stays in `prompts/ls-work.md`. Validation runs before any
filesystem write, so a bad id fails cleanly instead of half-creating a work. The one
product decision — resolve at brief conclusion vs at `:done` — went to the user, who
chose immediate resolution (accepting that an abandoned work leaves its notes cleared;
the `covers:` frontmatter preserves the provenance regardless).

Surfaced along the way and recorded in the spec `## Notes`: because `litespec` runs
from `dist/`, a `src` CLI change isn't live until `npm run build` — 0017's template
scaffold, for instance, only took effect once this work rebuilt. Worth keeping in mind
(a possible future follow-up: fold a build into the guardrail or install path).
