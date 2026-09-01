## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

Add a `## Conventions followed` section to the `IMPACT_BODY` template constant in
`src/core/templates.ts`, placed **after `## How not` and before `## Files to touch`**
(design → rejected → justification → the actionable list). The section carries a
guiding HTML comment so the author knows what to write:

```
## Conventions followed
<!-- cite which doc/conventions/<app> + architecture.md rules each design choice
     honours (":check" #2 verifies this is present and accurate) -->
```

`litespec draft <id> impact` already writes `IMPACT_BODY` verbatim into new
`wip/<id>/impact.md` files (via `core/templates.ts` → the `draft` command), so no
command code changes — updating the constant is the whole behaviour change.

Lock the shape with a new `test/core/templates.test.ts` that imports `IMPACT_BODY`
from `../../src/core/templates.js` and asserts it contains all four headings —
`## How`, `## How not`, `## Conventions followed`, `## Files to touch` — so the
template can't silently drift from what `:next` asks for and `:check` enforces.

### Conventions followed
- **cli/conventions.md → Structure**: templates live in `core/` (`templates.ts`);
  this touches only that constant — no command/orchestration change.
- **cli/conventions.md → Language & style**: ESM NodeNext; the test imports with an
  explicit `.js` extension (`../../src/core/templates.js`).
- **testing.md → What to test where**: `src/core/*` is the priority for unit tests;
  a template constant is pure data, tested directly. Satisfies the `guardrails.unit`
  coverage expectation for this core change.

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **Don't make it a `### Conventions followed` sub-heading under `## How`.** A
  top-level section is more discoverable in the scaffold and matches how `:check`
  refers to it ("impact's Conventions followed note").
- **Don't change the `draft` command or `BRIEF_BODY`/`TODO_BODY`.** Only the impact
  scaffold is missing the section; the write path already emits `IMPACT_BODY` as-is.
- **Don't retrofit existing archived impacts** in `done/` — those are process
  artifacts; only the template for future works changes.
- **Don't over-assert exact whitespace/comment text in the test** — assert the four
  headings are present (drift guard), not the full string (brittle).

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- **EDIT** `src/core/templates.ts` — insert the `## Conventions followed` section
  into `IMPACT_BODY` between `## How not` and `## Files to touch`.
- **ADD** `test/core/templates.test.ts` — assert `IMPACT_BODY` contains the four
  headings (incl. `## Conventions followed`).
