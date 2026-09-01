---
id: 0012-ls-check-coverage-where-applicable
title: 'ls-check #4: exempt prompt-only works from coverage gate'
type: change
status: done
apps:
  - prompts
desc: >-
  Encode the prompt-only coverage exemption ("where applicable") into ls-check
  assertion #4, so prompt-only works stop nominally failing the coverage gate
  that doc/testing.md already exempts them from.
---
## Summary
<!-- what was actually implemented (the result) -->

Rewrote assertion #4 of `prompts/ls-check.md` ("Test coverage is planned") to encode
the "where applicable" exemption that `doc/testing.md` already documented. The
coverage-task requirement now applies only to enabled guardrails **whose kind of
code the work actually touches**; a work touching no guardrail-testable code (e.g. a
prompt-only work — `apps: prompts`, no `src/` changes) is exempt and passes #4 on
that basis, with `todo.md` required to *state* the exemption rather than silently
skip. The assertion cites `doc/testing.md` as the source of truth so prompt and doc
can't drift. Teeth are retained for works that do touch testable code. Prompt-only
change, one assertion edited; no CLI, config, or other assertion touched.

## Notes
<!-- anything worth knowing for future work touching this area -->

- Closes the gap where prompt-only works (0005, 0011, this work) passed `:check`
  only because the agent silently applied `testing.md`'s exemption over the prompt's
  literal "a guardrail with no coverage task fails the gate". The rule is now written
  where the gate reads it.
- The exemption is a gate *judgement* ("does this work touch testable code?"), kept
  in the prompt — deliberately not a CLI check on `apps`/diff.
- `doc/testing.md` and `ls-check` #4 must stay in sync; #4 references the doc rather
  than restating the rule to keep one source of truth.
