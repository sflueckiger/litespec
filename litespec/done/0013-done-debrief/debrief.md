# Debrief — 0013-done-debrief

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T11:30:58.409Z

## Work
- **id:** 0013-done-debrief
- **title:** Write a debrief.md audit record on :done
- **type:** feature
- **apps:** cli, prompts

## Guardrails
### unit — PASS (825ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/archive.test.ts (3 tests) 7ms
 ✓ test/core/notes.test.ts (6 tests) 20ms
 ✓ test/core/frontmatter.test.ts (5 tests) 18ms
 ✓ test/core/scopefile.test.ts (4 tests) 38ms

 Test Files  5 passed (5)
      Tests  24 passed (24)
   Start at  13:30:57
   Duration  332ms (transform 115ms, setup 0ms, collect 269ms, tests 84ms, environment 0ms, prepare 387ms)
```

## New coverage added by this work
- `test/core/debrief.test.ts` (new) — 6 vitest cases for `renderDebrief`: heading +
  ISO timestamp + identity; per-guardrail rows (PASS with duration + output tail);
  a SKIPPED row; a FAIL row; the transition paths; both agent-fill placeholder
  sections present; and the `guardrails: null` "skipped" wording.
- Suite went 18 → 24 tests. First work to satisfy (not be exempt from) the `unit`
  coverage gate restored by 0012.

## Transition
- **promoted spec:** litespec/scope/0013-done-debrief.spec.md
- **archived to:** litespec/done/0013-done-debrief

## Recap
`litespec done` now writes this very file. A new pure `core/debrief.ts`
(`renderDebrief`) produces the deterministic audit facts — finalisation timestamp,
work identity, a per-guardrail breakdown (name, command, PASS/FAIL/SKIPPED,
duration, and a ~25-line output tail), and the transition record — which
`commands/done.ts` writes into the archived `done/<id>/` dir after promote+archive+
reindex. To get that per-guardrail detail, `core/guardrails.ts` now captures test
output (with `durationMs`) and echoes it instead of streaming via `stdio: 'inherit'`
— a behaviour change that affects every guardrail caller (`:check`, `guardrails`,
`:done`), the one notable ripple beyond `:done`. The judgement sections (this Recap
and New-coverage) are left as placeholders for `/ls:done` to fill, mirroring how the
spec `## Summary` already works — mechanics in the CLI, judgement in the prompt.
This debrief is itself the proof: finalising 0013 ran the new path and emitted it.
