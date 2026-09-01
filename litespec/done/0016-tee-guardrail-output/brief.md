---
id: 0016-tee-guardrail-output
title: 'Tee guardrail output: stream live + capture tail'
type: change
status: implemented
apps: []
desc: >-
  Tee guardrail output — stream it live to the terminal while still capturing
  the tail for the debrief
---
## Why
<!-- the problem / motivation -->
`runOne` in `core/guardrails.ts` runs each guardrail with a fully-buffered
`spawnSync` and only echoes stdout/stderr *after* the process exits. For a
long-running guardrail (a big test suite, an e2e run) the human sees nothing for the
whole duration, then a wall of text at the end — it looks hung. The capture was
introduced so the debrief could record a per-guardrail tail, but it came at the cost
of live feedback (the earlier `stdio: 'inherit'` streamed live but captured nothing).
We want both.

## What
<!-- the result to achieve, in outcome terms -->
Guardrail output streams to the terminal **live**, line by line as the command runs
(restoring the pre-capture experience), **and** is still captured so the debrief's
per-guardrail tail is unchanged. The observable result: running `litespec done` /
`litespec guardrails` shows test output progressively (not all-at-once at the end),
while `done/<id>/debrief.md` continues to embed the same trimmed tail. No change to
what counts as pass/fail, to the debrief format, or to the guardrail config surface.
