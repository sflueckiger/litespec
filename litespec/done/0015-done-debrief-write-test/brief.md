---
id: 0015-done-debrief-write-test
title: 'Command-level test: done writes debrief.md'
type: change
status: implemented
apps: []
desc: Command-level test asserting `litespec done` writes debrief.md into done/<id>/
---
## Why
<!-- the problem / motivation -->
On `:done`, a `debrief.md` audit record is written into `done/<id>/` (delivered by
0013). The *rendering* of that record (`renderDebrief`) is unit-tested in
`test/core/debrief.test.ts`, but the **file-write wiring in the done command** — that
`litespec done` actually creates `done/<id>/debrief.md` with the rendered content —
has no coverage. A regression that stopped writing the file, wrote it to the wrong
path, or archived without it would ship undetected. This is the deferred follow-up
from 0013.

## What
<!-- the result to achieve, in outcome terms -->
A command-level test that drives the real `litespec done` transition against a temp
litespec root and asserts `done/<id>/debrief.md` exists with the expected audit
content (finalisation record / per-guardrail breakdown / transition). A regression
in the done-command file-write should make this test fail.
