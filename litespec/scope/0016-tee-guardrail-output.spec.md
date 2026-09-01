---
id: 0016-tee-guardrail-output
title: 'Tee guardrail output: stream live + capture tail'
type: change
status: done
apps: []
desc: >-
  Tee guardrail output — stream it live to the terminal while still capturing
  the tail for the debrief
---
## Summary
<!-- what was actually implemented (the result) -->
`runOne` in `src/core/guardrails.ts` moved from buffered `spawnSync` to async
streaming `spawn`, so guardrail output is now **teed**: each stdout/stderr chunk is
written to the terminal live *as the command runs*, while also accumulating into a
buffer that feeds the unchanged `tail()` capture for the debrief. `runOne` and
`runGuardrails` became `async` (the latter `await`s each guardrail sequentially so
unit/api/e2e streams don't interleave); the two callers — the `done` and `guardrails`
command actions — became `async` and `await runGuardrails(root)`. `GuardrailResult`/
`GuardrailRun` shapes, `block_on_fail` semantics, and the debrief format are
unchanged. Added `test/core/guardrails.test.ts` (4 cases). `tsc` clean; suite 33/33.

## Notes
<!-- anything worth knowing for future work touching this area -->
- **`runGuardrails` is now async** — any future caller must `await` it. The only
  callers are the `done` and `guardrails` command actions (both `async`, invoked via
  `runCli`→`parseAsync`, which already awaits actions).
- The combined tail is now interleaved in true stdout/stderr arrival order (rather
  than all-stdout-then-all-stderr as `spawnSync` produced). This is more faithful to
  what actually ran; the "captured stdout+stderr tail" contract still holds.
- Guardrails run **sequentially** by design; don't switch to `Promise.all` — parallel
  runs would interleave live output into an unreadable stream and reorder results.
