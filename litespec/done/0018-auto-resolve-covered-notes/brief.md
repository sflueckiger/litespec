---
id: 0018-auto-resolve-covered-notes
title: Auto-resolve covered notes at brief conclusion
type: feature
status: implemented
apps:
  - cli
  - prompts
desc: >-
  litespec new work --covers <ids> resolves those backlog notes as the work is
  created
---
## Why
<!-- the problem / motivation -->
When a new work is created to address a backlog note, the note lingers until someone
runs the manual `/ls:pulse --resolve` pass (or remembers to `note resolve` at
`:done`). This session shows the pattern repeatedly: promote note → build → hand-
resolve. The backlog drifts out of sync with reality between those steps, and the
reconciliation is busywork a machine should do. The linkage is known exactly once —
at the moment `/ls:work` writes the brief, because that's when we decide what the
work is for.

## What
<!-- the result to achieve, in outcome terms -->
Creating a work can declare the backlog notes it covers, and those notes are resolved
**immediately, as the work is created** (brief conclusion) — no manual pass, no
deferred remembering. The covering work carries a durable record of which notes it
was born to address, so the provenance survives even though the notes are gone.
`/ls:work` performs the judgement (which open notes this new work covers) and drives
this automatically, so promoting a note from the backlog and clearing it become a
single act.

Scope note (decided with the user): resolution happens at brief conclusion, not at
`:done` — accepted trade-off is that a later-abandoned work leaves its covered notes
already resolved (re-add them if needed).
