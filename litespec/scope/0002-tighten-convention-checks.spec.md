---
id: 0002-tighten-convention-checks
title: Tighten convention checking in impact & todo
type: feature
status: done
apps:
  - prompts
desc: >-
  Make convention/doc alignment enforced at both impact and todo creation and
  rigorously verified at the :check gate.
---
## Summary
Tightened convention/doc alignment across the loop, via two prompt edits:
- `prompts/ls-next.md`: the `briefed → impact` row now requires a **"Conventions
  followed"** note in impact; the `designed → todo` row now loads
  `doc/conventions/<apps>` + `doc/testing.md` so tasks (incl. coverage) match the docs.
- `prompts/ls-check.md`: assertion #2 rewritten from a one-line "respects
  conventions" into an operational, point-by-point check that names mismatches,
  verifies the "Conventions followed" note, and flags undocumented drift.

Also fixed doc drift found during the run: `doc/conventions/prompts` referenced
the old `ls` binary — updated to `litespec`.

## Notes
- Kept prompts-only on purpose: the "Conventions followed" requirement lives in the
  `ls-next` instruction, NOT the `IMPACT_BODY` template (src/core/templates.ts),
  to avoid triggering the cli unit guardrail on a non-testable string — the
  still-open "where applicable" gap.
- Follow-ups still open: (1) formally encode guardrail coverage "where applicable"
  in `ls-check` #4 (currently applied by judgement); (2) stamp "Conventions
  followed" into `IMPACT_BODY` once the cli test suite exists.
- This run itself dogfooded the new rules (impact carried a "Conventions followed"
  note; todo was written against docs).
