# Debrief — 0019-ideate-command

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T08:04:01.183Z

## Work
- **id:** 0019-ideate-command
- **title:** /ls:ideate command
- **type:** feature
- **apps:** prompts

## Guardrails
### unit — PASS (891ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/archive.test.ts (3 tests) 7ms
 ✓ test/core/notes.test.ts (6 tests) 23ms
 ✓ test/core/frontmatter.test.ts (5 tests) 20ms
 ✓ test/core/scopefile.test.ts (4 tests) 26ms
 ✓ test/cli/json-output.test.ts (3 tests) 8ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 14ms
 ✓ test/cli/new-covers.test.ts (3 tests) 15ms
 ✓ test/core/guardrails.test.ts (4 tests) 98ms

 Test Files  10 passed (10)
      Tests  37 passed (37)
   Start at  10:04:00
   Duration  419ms (transform 267ms, setup 0ms, collect 1.02s, tests 215ms, environment 1ms, prepare 716ms)
```

## New coverage added by this work
None — prompt-only work (`apps: prompts`, no `src/` change). Exempt from the unit
guardrail per doc/testing.md and ls-check #4 (0012); validated by review and
dogfooding.

## Transition
- **promoted spec:** litespec/scope/0019-ideate-command.spec.md
- **archived to:** litespec/done/0019-ideate-command

## Recap
Shipped `/ls:ideate`, closing the gap upstream of `/ls:work`: previously the loop
assumed you arrived already knowing what to build, with no place to talk a
half-formed idea into shape. The command is a single new prompt directive
(`prompts/ls-ideate.md`) in the spirit of `opsx:explore` — a genuinely
conversational brainstorm (one focused move per turn, not a questionnaire) that
develops intent to the outcome level and then proposes the `/ls:work` handoff.

The design pivoted mid-flight: note #4 and the first brief framed `/ls:ideate` as
"the natural consumer of the backlog," but the user redirected — it's a free-form
thinking space that must NOT read `litespec/notes.md`. The final brief/impact/spec
reflect that, and the impact's HOW-NOT records the rejected framing so it isn't
re-litigated.

No CLI/`src` surface was touched — install's `ls-*.md` glob makes the prompt live
as `/ls:ideate`, keeping the deterministic-core-vs-judgement split clean. Two
stale "(Future: `/ls:ideate` ...)" parentheticals in `ls-next.md`/`ls-done.md`
were also corrected. Guardrails: unit PASS (37 tests). Remaining human validation
(run `litespec install`, then dogfood) is captured in `todo.md`.
