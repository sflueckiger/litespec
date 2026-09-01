## Agent tasks
- [x] `prompts/ls-done.md`: insert a new numbered step after step 3 ("Fill the spec summary") and before the final confirm step (renumber confirm to last): capture *actionable, deferred* items (follow-ups/findings/ideas) to the backlog via `litespec note add "<text>" [--kind followup|idea|input|question] --from <id>` instead of the spec's `## Notes` (which stays for durable area-knowledge); skip if none. Add the parenthetical "(future: `/ls:ideate` will consume captured ideas)".
- [x] `prompts/ls-next.md`: in step 2 (Disambiguate), add a leading branch — if **nothing** is in flight, surface the backlog with `litespec note list` and offer to promote an item into a work via `/ls:work` (point to `/ls:pulse` for the full picture), then stop. Add the same `/ls:ideate` parenthetical. Do NOT change how the frontier is detected (that's 0009).
- [x] Verify house style: frontmatter + Context budget + numbered Steps preserved; steps renumbered cleanly; terse imperative; mechanics via CLI (`litespec note add/list`), judgement in prompt; no new section shapes.

## Human tasks
- [ ] Dogfood: run `litespec install`, then (a) finalise a work with `/ls:done` and confirm it offers to record a follow-up into `notes.md` (not the spec Notes); (b) with nothing in flight, run `/ls:next` and confirm it surfaces the backlog + offers `/ls:work` promotion.

## Test coverage
Prompt-only work (app: prompts). No unit-testable code; per `doc/testing.md` prompt
files are validated by review + dogfooding, so no unit coverage task is required
(the "where applicable" exemption). The human dogfood task above is that validation.
