---
id: 0017-impact-conventions-section
title: Stamp 'Conventions followed' into the impact template
type: change
status: done
apps: []
desc: >-
  Bake a 'Conventions followed' section into the impact template so it's
  prompted, not remembered
---
## Summary
<!-- what was actually implemented (the result) -->
Added a `## Conventions followed` section to the `IMPACT_BODY` template constant in
`src/core/templates.ts`, placed between `## How not` and `## Files to touch`, with a
guiding comment pointing at `doc/conventions/<app>` + `architecture.md` and noting
`:check` #2 verifies it. Since `litespec draft <id> impact` writes `IMPACT_BODY`
verbatim, every freshly-drafted `impact.md` now scaffolds the section instead of
authors adding it from memory. Locked with a new `test/core/templates.test.ts` that
asserts all four headings are present. Suite 34/34.

## Notes
<!-- anything worth knowing for future work touching this area -->
- The impact scaffold and the workflow prompts (`ls-next` asks for the note,
  `ls-check` #2 enforces it) are now in sync. If the section is ever renamed, update
  all three together — `IMPACT_BODY`, the two prompts, and the `templates.test.ts`
  drift guard.
- Placement is intentional: How (design) → How not (rejected) → Conventions followed
  (justification) → Files to touch (the actionable list).
