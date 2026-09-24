---
id: 0038-backfill-spec-cli
title: '`litespec backfill` CLI command'
type: feature
status: implemented
apps:
  - cli
package: 0037-brownfield-backfill
order: 1
desc: >-
  `litespec backfill <id>` creates a spec directly as status:done, bypassing the
  wip/ lifecycle and guardrails — the primitive the backfill skill needs.
---
## Why

The `/ls:backfill` skill needs to record already-built features as `done` specs
without going through the full wip/ lifecycle (brief → impact → todo → go →
done). There is no current CLI path to create a spec directly in `scope/` as
`status: done` — `litespec new work` always starts in `wip/` as `briefed`.

## What

A `litespec backfill <id> --title <title> --apps <apps> --desc <desc>` command
that creates `litespec/scope/<id>.spec.md` with `status: done` and skeleton
`## Summary` + `## Key files` sections, then regenerates the index. No wip/
directory is created, no guardrails are run — the code already exists.
