/** Markdown/skeleton templates. Kept as strings (no template engine). */

/** The generated litespec.yaml, with the target agent(s) baked in. */
export function configYaml(agents: string[]): string {
  const agentList = agents.map((a) => `  - ${a}`).join('\n');
  return `# litespec configuration
#
# Each guardrail flag means TWO things when true:
#   1. the test command runs during :check / :done
#   2. the work MUST add tests of this kind that cover it (enforced in :go/:check)
# The frameworks behind these commands are project-specific and are documented
# in doc/testing.md (captured during onboarding).
guardrails:
  unit: false          # unit tests: run + require coverage for the work
  api: false           # api/contract tests: run + require coverage
  e2e: false           # end-to-end tests: run + require coverage
  block_on_fail: true  # :done refuses to finalise if enabled checks fail

# Commands litespec runs for each guardrail (edit to match your project).
commands:
  unit: ""
  api: ""
  e2e: ""

# Apps in this project -> drive which doc/conventions/<app> get loaded.
apps: []

# Target agent(s) litespec is optimised for (see \`litespec agents detect\`).
agents:
${agentList}
`;
}

export const NOTES_MD = `# notes — litespec parking lot

> Deferred items captured during work — not urgent, not forgotten.
> Recall with \`/ls:pulse\`. Managed by \`litespec note add/list/resolve\`.

## Follow-ups

## Ideas

## Inputs

## Questions
`;

export const ARCHITECTURE_MD = `# Architecture

## System overview
> _not documented yet_

## Service layout
> _not documented yet_

## Interactions
> _not documented yet_

## Auth
> _not documented yet_

## Persistence
> _not documented yet_

## External integrations
> _not documented yet_

## Testing strategy
> _not documented yet_
`;

export const TESTING_MD = `# Testing strategy

## Frameworks
<!-- The frameworks behind each guardrail in litespec.yaml. Set during onboarding.
     :go writes tests using these; :check verifies coverage exists. -->
| Kind | Framework | How to run | Where tests live |
|------|-----------|-----------|------------------|
| unit | _not documented yet_ | | |
| api  | _not documented yet_ | | |
| e2e  | _not documented yet_ | | |

## What to test where
> _not documented yet_

## Coverage expectations
> _not documented yet_
`;

export function conventionsMd(app: string): string {
  return `# ${app} conventions

## Language & style
> _not documented yet_

## Naming
> _not documented yet_

## Structure
> _not documented yet_

## Patterns
> _not documented yet_

## Testing
> _not documented yet_
`;
}

export const BRIEF_BODY = `## Why
<!-- the problem / motivation -->

## What
<!-- the result to achieve, in outcome terms -->
`;

export const IMPACT_BODY = `## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

## How not
<!-- rejected approaches, so they aren't re-litigated -->

## Conventions followed
<!-- cite which doc/conventions/<app> + architecture.md rules each design choice
     honours (":check" #2 verifies this is present and accurate) -->

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->
`;

export const TODO_BODY = `## Agent tasks
- [ ]

## Human tasks
- [ ]
`;

export function packageBody(): string {
  return `## Goal
<!-- what this package delivers overall -->

## Child works
<!-- GENERATED index appears in scopefile; list order/intent here -->
`;
}
