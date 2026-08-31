# Testing strategy

## Frameworks
<!-- The frameworks behind each guardrail in litespec.yaml. Set during onboarding.
     :go writes tests using these; :check verifies coverage exists. -->
| Kind | Framework | How to run | Where tests live |
|------|-----------|-----------|------------------|
| unit | vitest | `npm test` (`vitest run`) | `test/**/*.test.ts` (mirroring `src/`) |
| api  | _n/a_ (no HTTP surface) | | |
| e2e  | _n/a_ (covered by CLI-level unit tests against temp dirs) | | |

## What to test where
- **`src/core/*`** — the priority: pure logic. `schemas` (parse/validate),
  `frontmatter` (round-trip, undefined-pruning), `discover` (layer scanning,
  packages), `scopefile` (rendered output), `paths` (root resolution), `config`.
- **`src/commands/*`** — behaviour against a temp `litespec/` dir: `scaffold`,
  `new` (id sequencing, package validation), `status`, `draft`, `done` (spec
  promote + archive + reindex), `install`.
- **`prompts/ls-*.md`** — not unit-tested; validated by review and by dogfooding
  (driving a real work through the loop).

## Coverage expectations
`guardrails.unit` is **on**: new CLI/core work must ship vitest coverage for its
change (enforced by `:check`/`:done`). Prompt-only works are exempt — they touch
no unit-testable code (the "where applicable" rule; see the onboard spec finding).
NOTE: no `test/` suite exists yet — the first CLI work under this guardrail should
establish it.
