## Agent tasks
- [ ] In `prompts/ls-check.md`, rewrite assertion #4 (lines 38–41): scope the coverage-task requirement to guardrails whose kind of code the work actually touches, keeping the "fails the gate" teeth for that case.
- [ ] In the same assertion, add the "where applicable" exemption: a work touching no guardrail-testable code (e.g. prompt-only, `apps: prompts` with no `src/` changes) is exempt and passes #4 on that basis, with `todo.md` noting the exemption rather than silently skipping. Cite `doc/testing.md` as the source of truth.
- [ ] Self-check: terse imperative voice, only assertion #4 changed (Context budget / Outcome / other assertions untouched), consistent with `doc/testing.md`'s existing "where applicable" wording.

## Human tasks
- [ ] Dogfood: confirm the next prompt-only work through `/ls:check` passes assertion #4 by the written rule (not by the agent silently applying the doc) — prompt-app validation path (review + dogfooding, not unit tests).

<!-- Coverage: prompt-only work — exempt from the unit-test guardrail (the very
     "where applicable" rule this work encodes; see doc/testing.md). No src/ or
     test/ files touched. -->
