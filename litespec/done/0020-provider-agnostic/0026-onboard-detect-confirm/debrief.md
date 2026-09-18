# Debrief — 0026-onboard-detect-confirm

> Audit record written by `litespec done`. Rarely read; kept for the trail.

**Finalised:** 2026-09-17T14:19:35.654Z

## Work
- **id:** 0026-onboard-detect-confirm
- **title:** onboard: detect + confirm target agents
- **type:** feature
- **apps:** cli, prompts

## Guardrails
### unit — PASS (899ms)
- command: `npm test`

```
RUN  v3.2.7 /Users/sebastian/src/private/litespec

 ✓ test/core/agents.test.ts (12 tests) 4ms
 ✓ test/core/config.test.ts (4 tests) 12ms
 ✓ test/core/archive.test.ts (3 tests) 10ms
 ✓ test/core/notes.test.ts (6 tests) 21ms
 ✓ test/core/frontmatter.test.ts (5 tests) 24ms
 ✓ test/core/scopefile.test.ts (4 tests) 44ms
 ✓ test/core/debrief.test.ts (6 tests) 2ms
 ✓ test/core/guardrails.test.ts (4 tests) 127ms
 ✓ test/cli/agents-detect.test.ts (2 tests) 6ms
 ✓ test/core/templates.test.ts (1 test) 1ms
 ✓ test/cli/json-output.test.ts (3 tests) 11ms
 ✓ test/cli/done-debrief.test.ts (2 tests) 25ms
 ✓ test/cli/scaffold.test.ts (2 tests) 25ms
 ✓ test/cli/new-covers.test.ts (3 tests) 26ms
 ✓ test/cli/install.test.ts (6 tests) 53ms

 Test Files  15 passed (15)
      Tests  63 passed (63)
   Start at  16:19:35
   Duration  461ms (transform 251ms, setup 0ms, collect 1.55s, tests 391ms, environment 2ms, prepare 993ms)
```

## New coverage added by this work
- `test/cli/scaffold.test.ts` (new, 2): `scaffold --agents claude,codex` persists
  `agents: [claude, codex]` (via `readConfig`); no flag → `['claude']`. First
  coverage of the scaffold command.
- `test/cli/agents-detect.test.ts` (new, 2): `agents detect <dir> --json` emits
  `{ detected: ['claude'] }` when `.claude/` is present, `{ detected: [] }` for an
  empty dir (stdout captured + parsed).
- The prompt half (`ls-onboard.md`) is review/dogfood-validated (prompts aren't
  unit-tested); the optional end-to-end dogfood is left as a human task.

## Transition
- **promoted spec:** litespec/scope/0026-onboard-detect-confirm.spec.md
- **archived to:** litespec/done/0020-provider-agnostic/0026-onboard-detect-confirm

## Recap
The keystone of the package: the first four works built the machinery (config,
registry, install, Codex, detection); this one makes it reachable by a human at
setup time. Started tagged prompts-only, but `:next` exposed that persisting the
choice and surfacing detection both need CLI mechanics — the prompts convention
forbids hand-editing YAML — so it was re-scoped to cli+prompts (one coherent unit,
per the user's call). The result splits cleanly: two thin CLI verbs (`agents detect`
to propose, `scaffold --agents` to persist) plus prompt judgement (detect → confirm
→ scaffold → install). A nice side-effect fix: `/ls:onboard` now actually runs
`litespec install`, which it never did before. The one deliberate limitation —
`scaffold` only sets agents at creation — is recorded as a follow-up. Guardrails
green (63 tests).
