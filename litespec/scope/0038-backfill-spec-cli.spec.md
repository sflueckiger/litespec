---
id: 0038-backfill-spec-cli
title: '`litespec backfill` CLI command'
type: feature
status: done
apps:
  - cli
package: 0037-brownfield-backfill
order: 1
desc: >-
  `litespec backfill <id>` creates a spec directly as status:done, bypassing the
  wip/ lifecycle and guardrails — the primitive the backfill skill needs.
---
## Summary
Added `src/commands/backfill.ts` (`registerBackfillCommand`) — `litespec backfill
<id> --title --apps [--desc] [--type]`. Validates id format (`NNNN-slug`), errors
on duplicate, writes `litespec/scope/<id>.spec.md` directly with `status: done`
and skeleton `## Summary` / `## Key files` sections via `writeFrontmatter`, then
calls `writeScopefile` to regenerate the index. Dual output via `emit`. Registered
in `src/cli/index.ts`. 4 tests in `test/cli/backfill.test.ts`.

## Notes
- The spec is written directly to `scope/` with no corresponding `done/<id>/`
  directory — backfilled specs have no wip/ lifecycle artifacts. The scopefile
  generator handles this correctly since it reads all `scope/*.spec.md` by status.
- `--type` defaults to `feature`; passing `--type change` or `--type bug` is valid
  for projects that want to categorise backfilled work differently.
