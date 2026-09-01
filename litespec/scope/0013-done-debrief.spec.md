---
id: 0013-done-debrief
title: 'Write a debrief.md audit record on :done'
type: feature
status: done
apps:
  - cli
  - prompts
desc: >-
  On `litespec done`, write a verbose debrief.md audit record into done/<id>/
  capturing when the work was finalised and a detailed per-guardrail run
  breakdown — a durable audit trail beyond the terse pass count.
---
## Summary
<!-- what was actually implemented (the result) -->

`litespec done <id>` now writes an audit record `done/<id>/debrief.md` as part of the
transition. A new pure `core/debrief.ts` (`renderDebrief(DebriefInput)`) renders the
deterministic sections: finalisation timestamp (ISO 8601), work identity (id/title/
type/apps), a per-guardrail breakdown (name, command, PASS/FAIL/SKIPPED, `durationMs`,
and a ~25-line captured output tail; "skipped" when `--skip-guardrails`), and the
transition record (promoted spec + archive paths). It also emits two agent-fill
placeholder sections — `## Recap` and `## New coverage added by this work` — which
`/ls:done` fills, mirroring how the spec `## Summary` is filled. To supply the
per-guardrail detail, `core/guardrails.ts` gained `output` + `durationMs` on
`GuardrailResult` and now captures + echoes test output instead of `stdio: 'inherit'`.
`commands/done.ts` retains the guardrail run, writes the file after archive+reindex,
and surfaces the `debrief` path via the dual-output `emit`. Shipped with
`test/core/debrief.test.ts` (6 cases).

## Notes
<!-- anything worth knowing for future work touching this area -->

- **Guardrail output is now buffered+echoed, not streamed** (`runOne`), for *all*
  callers (`:check`, `guardrails`, `:done`). Intended trade-off to capture the tail;
  watch it if a guardrail command needs live/interactive streaming.
- Only the last ~25 lines of guardrail output are kept (`tail()` in `guardrails.ts`)
  to bound the file — adjust there if more context is wanted.
- `debrief.md` is the one `done/` file the finalisation flow itself writes and fills;
  `ls-done.md`'s "never read `done/` without asking" note carves out this exception.
- The prose Recap + new-coverage list are agent judgement (filled by `/ls:done`); the
  CLI deliberately can't produce them — keep that seam if extending the debrief.
