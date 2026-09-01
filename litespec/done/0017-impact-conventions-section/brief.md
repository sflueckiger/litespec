---
id: 0017-impact-conventions-section
title: Stamp 'Conventions followed' into the impact template
type: change
status: implemented
apps: []
desc: >-
  Bake a 'Conventions followed' section into the impact template so it's
  prompted, not remembered
---
## Why
<!-- the problem / motivation -->
The `:next` step tells the author to "record a short **Conventions followed** note",
and `:check` assertion #2 verifies that note is present and accurate — yet the impact
template (`IMPACT_BODY`) scaffolds only `## How` / `## How not` / `## Files to touch`.
So the required section is a matter of memory: every impact so far has hand-added a
`### Conventions followed` heading, and any author who forgets produces an impact
that nominally fails `:check`. The 0002 follow-up deferred stamping it into the
template until the vitest suite existed (it now does), so tests can lock the shape.

## What
<!-- the result to achieve, in outcome terms -->
A freshly-drafted `impact.md` already contains a "Conventions followed" section with
a guiding comment, so authors fill it in rather than remembering to add it — bringing
the scaffold in line with what `:next` asks for and `:check` enforces. The section is
covered by a test so the template and the workflow can't silently drift apart.
