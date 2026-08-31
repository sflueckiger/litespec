## Agent tasks
- [x] `prompts/ls-next.md`: in the `briefed → impact` row, append a clause requiring impact to record a short **"Conventions followed"** note.
- [x] `prompts/ls-next.md`: in the `designed → todo` row, add "(load `doc/conventions/<apps>` + `doc/testing.md`)" so todo is written against docs.
- [x] `prompts/ls-check.md`: rewrite assertion #2 into an operational, point-by-point convention check (open each relevant convention section + architecture; reject on mismatch; confirm the "Conventions followed" note is present & accurate).
- [x] Verify house style unchanged (frontmatter + Context budget + Steps; terse imperative; no new section shapes).

## Human tasks
- [ ] Review the reworded `ls-next` rows + `ls-check` #2 for tone and that the rigor matches #1/#3.

## Test coverage
Prompt-only work (app: prompts). No unit-testable code, and per `doc/testing.md`
prompt files are validated by review + dogfooding — so no unit coverage task
required (the "where applicable" rule). This very run is the dogfood.
