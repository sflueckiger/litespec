---
id: 0012-ls-check-coverage-where-applicable
title: 'ls-check #4: exempt prompt-only works from coverage gate'
type: change
status: implemented
apps:
  - prompts
desc: >-
  Encode the prompt-only coverage exemption ("where applicable") into ls-check
  assertion #4, so prompt-only works stop nominally failing the coverage gate
  that doc/testing.md already exempts them from.
---
## Why
<!-- the problem / motivation -->

`ls-check` assertion #4 reads: *"For every guardrail enabled in `litespec.yaml`,
`todo.md` must include a task to add tests of that kind... A guardrail with no
coverage task fails the gate."* It has no exemption. But `doc/testing.md` already
states the opposite for prompt-only work: *"Prompt-only works are exempt — they
touch no unit-testable code (the 'where applicable' rule)."* So the gate's wording
and the testing doc disagree. In practice every prompt-only work (0005, 0011, and
now 0012 itself) passes :check only because the agent silently applies the doc's
exemption over the prompt's literal text — the rule works by luck, not by writing.
This is the exact gap hit twice in one session while checking 0011 and 0012.

## What
<!-- the result to achieve, in outcome terms -->

`ls-check` assertion #4 explicitly encodes the "where applicable" rule: a work that
touches **no** guardrail-testable code (e.g. a prompt-only work — `apps: prompts`
with no `src/` changes) is **exempt** from the coverage-task requirement and passes
#4 on that basis, rather than nominally failing. Works that do touch testable code
still require the coverage task exactly as today. The prompt states the exemption
in its own terms and stays consistent with `doc/testing.md` (single source of truth
for coverage expectations) — no daylight between the two.

Out of scope: no change to guardrail config, to which guardrails are enabled, or to
any other `ls-check` assertion; no CLI change.
