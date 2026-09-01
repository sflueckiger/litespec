## Agent tasks
- [ ] In `prompts/ls-pulse.md`, update the frontmatter `description` to mention the opt-in `--resolve` reconciliation mode.
- [ ] Extend the `## Context budget` to permit `scope/scopefile.md` and `litespec note list/resolve/add` calls (plus a named `scope/<id>.spec.md` only under the escalation ladder).
- [ ] Fix the stale claim in default-mode step 1: read *in flight* from the scopefile's `In progress` section, not by crawling `wip/` (scopefile has had sections since 0009). Keep default mode read-only.
- [ ] Add a `## Mode: --resolve` section with the 5 steps from impact: read notes JSON + scopefile → classify each note (covered / stale / no match) → escalate one rung at a time with permission → present candidates and let the user choose per item (resolve / rewrite = resolve+add / keep; support "all shown" / "none") → re-report the pulse and nudge one next action. Mutate nothing without an explicit choice.
- [ ] Self-check against `doc/conventions/prompts` + `shared`: terse imperative voice, mode section mirrors existing prompt shape, all mutation shells out to the CLI, ladder reused verbatim.

## Human tasks
- [ ] Dogfood: run `/ls:pulse --resolve` against the live backlog (notes #1/#2/#3/#5) and confirm it flags #5 as stale and reconciles interactively — the prompt-app validation path (prompts are checked by review + dogfooding, not unit tests).
- [ ] (Optional) After merge, run `litespec install` to propagate the updated prompt to `.claude/commands/ls/pulse.md`.

<!-- Coverage: prompt-only work — exempt from the unit-test guardrail ("where
     applicable" rule; see doc/testing.md). No src/ or test/ files touched. -->
