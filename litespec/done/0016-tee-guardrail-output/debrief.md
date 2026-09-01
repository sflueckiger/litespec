# Debrief — 0016-tee-guardrail-output

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-01T12:53:06.574Z

## Work
- **id:** 0016-tee-guardrail-output
- **title:** Tee guardrail output: stream live + capture tail
- **type:** change
- **apps:** _none_

## Guardrails
### unit — PASS (1099ms)
- command: `npm test`

```
> litespec@0.0.1 test
> vitest run


 RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/debrief.test.ts (6 tests) 1ms
 ✓ test/core/archive.test.ts (3 tests) 8ms
 ✓ test/core/notes.test.ts (6 tests) 21ms
 ✓ test/core/frontmatter.test.ts (5 tests) 17ms
 ✓ test/core/scopefile.test.ts (4 tests) 34ms
 ✓ test/cli/json-output.test.ts (3 tests) 10ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 20ms
 ✓ test/core/guardrails.test.ts (4 tests) 115ms

 Test Files  8 passed (8)
      Tests  33 passed (33)
   Start at  14:53:05
   Duration  488ms (transform 171ms, setup 0ms, collect 700ms, tests 227ms, environment 1ms, prepare 662ms)
```

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->
New file `test/core/guardrails.test.ts` (+4 vitest cases) — the first coverage of
`runGuardrails`/`runOne`, driven against a temp root whose `litespec.yaml` points at
small `node` scripts:
- **captures a passing command output into the result tail** — `result.ok` and
  `result.output` contains the emitted marker.
- **streams the same output live** — the marker also reaches a captured
  `process.stdout.write` (proves the tee echoes, not just captures).
- **marks a non-zero exit as failed and blocks** — `ok:false`, `run.blocked` honours
  `block_on_fail`.
- **skips an empty command** — `{ skipped:true, output:'' }` without spawning.

## Transition
- **promoted spec:** litespec/scope/0016-tee-guardrail-output.spec.md
- **archived to:** litespec/done/0016-tee-guardrail-output

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
The debrief's per-guardrail tail (0013) was bought at the cost of live feedback: to
capture output, `runOne` switched to buffered `spawnSync`, which only surfaces its
pipes after the child exits — so a long test run showed nothing, then dumped
everything at once, looking hung. This work restores live streaming *without* losing
the capture by teeing: async `spawn` writes each chunk to the terminal as it arrives
while accumulating the same bytes for `tail()`.

The one real consequence is that `runGuardrails` became async, which rippled to its
two command-action callers. That ripple is contained — `runCli` already drives
actions through `parseAsync`, so making the actions `async` was mechanical and the
entrypoint was untouched. The judgement calls worth remembering are recorded in the
spec `## Notes`: keep the guardrails **sequential** (parallel would interleave the
now-live output into noise), and the combined tail is now in true arrival order
rather than stdout-then-stderr. Coverage went from zero to a four-case
`test/core/guardrails.test.ts`, asserting both halves of the tee (echoed *and*
captured) plus the failure/block and skip paths.
