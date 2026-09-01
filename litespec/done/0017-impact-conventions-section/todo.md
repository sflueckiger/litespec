## Agent tasks
- [x] `src/core/templates.ts`: in the `IMPACT_BODY` constant, insert a
      `## Conventions followed` section (with a guiding HTML comment referencing
      `doc/conventions/<app>` + `architecture.md` and `:check` #2) between the
      `## How not` and `## Files to touch` sections.
- [x] Add `test/core/templates.test.ts` (vitest) importing `IMPACT_BODY` from
      `../../src/core/templates.js`; assert it contains `## How`, `## How not`,
      `## Conventions followed`, and `## Files to touch`.
- [x] Run `npm test` and confirm the suite (incl. the new test) passes. (The
      `draft` command emits `IMPACT_BODY` verbatim, so the constant test fully covers
      the scaffold — no scratch work needed.)

## Human tasks
- [ ] _none — template change is asserted by the vitest suite; no manual
      verification required._
