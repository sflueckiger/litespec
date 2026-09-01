---
id: 0011-pulse-resolve
title: '/ls:pulse --resolve: reconcile notes against scope'
type: feature
status: done
apps:
  - prompts
desc: >-
  A --resolve mode for /ls:pulse that reconciles notes.md against the scopefile
  (with interactive escalation into specs) and interactively clears items
  already covered by in-flight or delivered work.
---
## Summary
<!-- what was actually implemented (the result) -->

Added an opt-in `--resolve` mode to `prompts/ls-pulse.md`. Default `/ls:pulse`
stays read-only; `--resolve` runs an interactive reconciliation pass: it reads the
notes backlog (`litespec note list --json`) + the scopefile, classifies each open
follow-up/idea as *covered* / *stale* / *no match* against in-flight and delivered
work, and lets the user decide per item — resolve (`litespec note resolve`),
rewrite (resolve + `note add`), or keep — with "resolve all shown" / "none"
shortcuts. Nothing is mutated without an explicit choice. Coverage checks escalate
one rung at a time (scopefile → named spec → code) under the `/ls:work` permission
ladder. Same pass also corrected the default mode: *in flight* is now read from the
scopefile's non-Done sections (Backlog/Ready/In progress) instead of crawling
`wip/` — the frontier has been index-visible since 0009. No CLI change (reuses
`litespec note`); prompt-only, so unit-test exempt. `doc/architecture.md`'s notes
lifecycle paragraph now lists the `--resolve` reconcile step.

## Notes
<!-- anything worth knowing for future work touching this area -->

- Dogfooded on its own first run: correctly flagged stale note #5 (fully covered by
  0009 + this work) and left the four genuinely-open notes (#1/#2/#3/#4) untouched.
- There is no note-edit verb; "rewrite/narrow" is deliberately resolve + add. If an
  edit command is ever added to `core/notes.ts`, simplify the mode's step 4.
- Coverage classification is agent judgement over the index, not a CLI check — kept
  in the prompt on purpose (judgement in prompts, mechanics in the CLI).
