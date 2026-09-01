---
id: 0015-done-debrief-write-test
title: 'Command-level test: done writes debrief.md'
type: change
status: done
apps: []
desc: Command-level test asserting `litespec done` writes debrief.md into done/<id>/
---
## Summary
<!-- what was actually implemented (the result) -->
Added `test/cli/done-debrief.test.ts` (2 cases) covering the debrief file-write
wiring in the `done` command (`src/commands/done.ts` step 6), which `renderDebrief`'s
unit tests don't reach. The test seeds an implemented wip work in a temp litespec
root, drives the real `litespec done <id> --skip-guardrails` via `runCli`, and
asserts:
- `done/<id>/debrief.md` exists with the audit markers (`# Debrief — <id>`,
  `**Finalised:**`, the `## Guardrails` / `## Transition` / `## Recap` sections, and
  the "Guardrails were **skipped**" line — proving the command passed the real
  `run === null` through to the renderer);
- the transition itself ran — `wip/<id>/` is gone and `scope/<id>.spec.md` was
  promoted.

No `src/` changes (follow-up from 0013). Suite: 29/29 pass; `guardrails.unit` green.

## Notes
<!-- anything worth knowing for future work touching this area -->
- `--skip-guardrails` is **required** in any test that drives `litespec done`:
  without it, `done` calls `runGuardrails`, which spawns `npm test` and recurses into
  the suite. The skip also exercises the renderer's `run === null` branch, which the
  test asserts.
- Fixtures are seeded with `writeFrontmatter` (WorkFrontmatter, `status:'implemented'`)
  rather than driving `litespec new`/`draft` — cheaper and matches
  `test/core/scopefile.test.ts`. The `done` path is what's under test, not the setup.
